#!/usr/bin/env node
// Claude Code 훅 입력(stdin JSON)을 받아 슬랙 Incoming Webhook으로 알림을 보낸다.
// 사용: node slack-notify.mjs <permission|stop>
// 웹훅 URL은 환경 변수 SLACK_WEBHOOK_URL 또는 프로젝트의 .env.local에서 읽는다.
// 알림 실패가 Claude Code 작업을 막지 않도록 어떤 경우에도 종료 코드 0으로 끝낸다.

import { readFileSync } from "node:fs";
import { request as httpsRequest } from "node:https";
import { basename, join } from "node:path";

const MAX_TEXT_LENGTH = 300;
const REQUEST_TIMEOUT_MS = 5000;

const kind = process.argv[2];
const projectDir = process.env.CLAUDE_PROJECT_DIR ?? process.cwd();

function readStdin() {
  try {
    return JSON.parse(readFileSync(0, "utf8") || "{}");
  } catch {
    return {};
  }
}

function readRawWebhookUrl() {
  if (process.env.SLACK_WEBHOOK_URL) return process.env.SLACK_WEBHOOK_URL.trim();
  try {
    const envFile = readFileSync(join(projectDir, ".env.local"), "utf8");
    // 줄바꿈을 넘어가지 않도록 공백은 [ \t]만 허용하고, 값에서 공백과 인라인 주석(#)은 제외한다.
    const match = envFile.match(/^[ \t]*SLACK_WEBHOOK_URL[ \t]*=[ \t]*["']?([^"'\s#]+)["']?/m);
    return match?.[1];
  } catch {
    return undefined;
  }
}

// 대화 내용이 엉뚱한 곳으로 가지 않도록 슬랙 웹훅 주소만 허용한다.
function readWebhookUrl() {
  const raw = readRawWebhookUrl();
  if (!raw) return undefined;
  try {
    const url = new URL(raw);
    if (url.protocol === "https:" && url.hostname === "hooks.slack.com") return url.href;
  } catch {
    // 아래에서 안내 메시지를 출력한다.
  }
  console.error("슬랙 알림 건너뜀: SLACK_WEBHOOK_URL이 https://hooks.slack.com/ 주소가 아닙니다.");
  return undefined;
}

// 슬랙 mrkdwn 제어 문자(<!channel>, <url|label> 등)가 해석되지 않도록 이스케이프한다.
function escapeSlack(text) {
  return text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

// 코드 블록과 인라인 코드는 변환하지 않도록 자리표시자로 빼 둔다.
const CODE_PATTERN = /```[\s\S]*?```|`[^`\n]+`/g;
const PLACEHOLDER = (index) => `\u0000${index}\u0000`;

// Claude 답변의 마크다운을 슬랙 mrkdwn으로 바꾼다. 슬랙은 **굵게**, # 제목, [텍스트](링크)를 해석하지 못한다.
function markdownToSlack(text) {
  const codes = [];
  const protectedText = text.replace(CODE_PATTERN, (code) => PLACEHOLDER(codes.push(code) - 1));

  const converted = protectedText
    // 굵게: 단어 중간(**kwargs, a**b)은 건드리지 않는다. 제목 변환보다 먼저 해야 "## **제목**"이 깨지지 않는다.
    .replace(/(?<![\w*])\*\*(?!\s)(.+?)(?<!\s)\*\*(?![\w*])/g, "*$1*")
    // 제목: 앞뒤 별표, 끝 공백, 닫는 #를 걷어 내고 굵게 표시한다.
    .replace(/^#{1,6}[ \t]+\**(.+?)\**[ \t]*#*[ \t]*$/gm, "*$1*")
    // 구분선(---, * * *)은 목록으로 바뀌지 않도록 먼저 선으로 바꾼다.
    .replace(/^[ \t]*([-*_])([ \t]*\1){2,}[ \t]*$/gm, "──────────")
    // 링크: URL 안의 괄호 한 단계까지 허용하고 글자만 남긴다.
    .replace(/\[([^\]]+)\]\((?:[^()]|\([^)]*\))+\)/g, "$1")
    .replace(/^([ \t]*)[-*][ \t]+/gm, "$1• ");

  return converted.replace(/\u0000(\d+)\u0000/g, (_, index) => codes[Number(index)]);
}

function truncate(text) {
  // 이모지 같은 서로게이트 쌍이 중간에서 잘리지 않도록 코드 포인트 단위로 자른다.
  const chars = Array.from(String(text ?? "").trim());
  if (chars.length <= MAX_TEXT_LENGTH) return markdownToSlack(escapeSlack(chars.join("")));

  let shortened = chars.slice(0, MAX_TEXT_LENGTH).join("").trimEnd();
  // 코드 블록이 중간에서 잘렸으면 닫아 준다. 닫지 않으면 슬랙이 ```를 글자 그대로 보여 준다.
  if ((shortened.match(/```/g) ?? []).length % 2 === 1) shortened += "\n…\n```";
  else shortened += "…";
  return markdownToSlack(escapeSlack(shortened));
}

// 상태별 표시: 제목(푸시 알림 미리보기에 보이는 부분), 왼쪽 색 막대, 보내는 사람 아이콘.
const STATUS_STYLES = {
  permission: {
    title: "🔐 권한 요청 · 확인이 필요합니다",
    color: "#E8912D",
    icon: ":lock:",
    fallbackDetail: "권한 확인이 필요합니다.",
  },
  stop: {
    title: "✅ 작업 완료",
    color: "#2EB67D",
    icon: ":white_check_mark:",
    fallbackDetail: "응답이 끝났습니다.",
  },
};

function buildPayload(input) {
  const style = STATUS_STYLES[kind];
  if (!style) return undefined;

  const project = escapeSlack(basename(input.cwd ?? projectDir));
  const source = kind === "permission" ? input.message : input.last_assistant_message;
  const detail = truncate(source) || style.fallbackDetail;

  // 푸시 미리보기에 별표가 그대로 보일 수 있어 맨 위 text는 서식 없이 보낸다.
  const summary = `${style.title} — ${project}`;
  return {
    // username/icon_emoji는 기존(레거시) Incoming WebHooks에서만 적용되고, 앱 웹훅에서는 무시된다.
    username: "Claude Code",
    icon_emoji: style.icon,
    text: summary,
    attachments: [
      {
        fallback: summary,
        color: style.color,
        text: detail,
        footer: "Claude Code",
        ts: Math.floor(Date.now() / 1000),
        mrkdwn_in: ["text"],
      },
    ],
  };
}

async function main() {
  const input = readStdin();
  // Stop 훅이 이어서 다시 실행된 경우에는 중복 알림을 보내지 않는다.
  if (kind === "stop" && input.stop_hook_active) return;

  const webhookUrl = readWebhookUrl();
  const payload = buildPayload(input);
  if (!webhookUrl || !payload) return;

  const { status, body } = await postJson(webhookUrl, payload);
  // 슬랙이 거절한 경우(예: no_service, invalid_payload)를 기록한다.
  if (status < 200 || status >= 300) {
    console.error(`슬랙 응답 오류 ${status}: ${body}`);
  }
}

// fetch 대신 https 모듈을 쓴다. Windows의 Node에서 fetch의 keep-alive 연결이 남은 채
// process.exit()를 호출하면 libuv assertion으로 비정상 종료하기 때문이다.
// agent: false로 연결을 재사용하지 않아, 응답 뒤 이벤트 루프가 바로 비고 프로세스가 스스로 끝난다.
function postJson(url, payload) {
  const data = JSON.stringify(payload);
  return new Promise((resolve, reject) => {
    const request = httpsRequest(
      url,
      {
        method: "POST",
        agent: false,
        timeout: REQUEST_TIMEOUT_MS,
        headers: {
          "Content-Type": "application/json",
          "Content-Length": Buffer.byteLength(data),
        },
      },
      (response) => {
        let body = "";
        // 응답 도중 연결이 끊기면 end가 오지 않으므로 실패로 처리해 로그를 남긴다.
        response.on("error", reject);
        response.on("aborted", () => reject(new Error("응답 수신 중 연결 끊김")));
        response.setEncoding("utf8");
        response.on("data", (chunk) => (body += chunk));
        response.on("end", () => resolve({ status: response.statusCode ?? 0, body }));
      },
    );
    request.on("timeout", () => request.destroy(new Error(`${REQUEST_TIMEOUT_MS}ms 시간 초과`)));
    request.on("error", reject);
    request.end(data);
  });
}

// process.exit()로 강제 종료하지 않고 exitCode만 0으로 둔다(실패해도 작업을 막지 않도록).
main()
  .catch((error) => console.error(`슬랙 알림 실패: ${error.code ?? ""} ${error.message}`.trim()))
  .finally(() => {
    process.exitCode = 0;
  });
