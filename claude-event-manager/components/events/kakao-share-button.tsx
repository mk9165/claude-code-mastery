"use client";

import { MessageCircle } from "lucide-react";
import Script from "next/script";
import { useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";

// Kakao JavaScript SDK 중 사용하는 부분만 타입으로 선언한다
type KakaoSdk = {
  init(appKey: string): void;
  isInitialized(): boolean;
  Share: {
    sendDefault(settings: {
      objectType: "text";
      text: string;
      link: { mobileWebUrl: string; webUrl: string };
      buttonTitle?: string;
    }): void;
  };
};

declare global {
  interface Window {
    Kakao?: KakaoSdk;
  }
}

// Kakao Developers 앱의 JavaScript 키 (공개 키, 사이트 도메인 등록 필요)
const KAKAO_JS_KEY = process.env.NEXT_PUBLIC_KAKAO_JS_KEY;

// SDK 버전과 SRI 해시 (developers.kakao.com/docs/ko/javascript/download)
const KAKAO_SDK_SRC = "https://t1.kakaocdn.net/kakao_js_sdk/2.8.5/kakao.min.js";
const KAKAO_SDK_INTEGRITY =
  "sha384-v6JKY3z4FUkWq21oZDHZe74YvuPk/WUrVLrDHTBojHXClOSa3iXy7sCXPY1jkFbj";

type KakaoShareButtonProps = {
  /** 초대 링크 경로 (/join/{code}) */
  path: string;
  eventTitle: string;
};

// 카카오톡 공유 버튼 (F003). 키가 없으면 비활성으로 둔다.
export function KakaoShareButton({ path, eventTitle }: KakaoShareButtonProps) {
  // onReady는 스크립트 로드 후와 매 마운트마다 호출되므로 처음에는 항상 false로 둔다
  const [isReady, setIsReady] = useState(false);

  function handleLoad() {
    const kakao = window.Kakao;
    if (!kakao || !KAKAO_JS_KEY) return;
    if (!kakao.isInitialized()) kakao.init(KAKAO_JS_KEY);
    setIsReady(true);
  }

  function handleShare() {
    const url = `${window.location.origin}${path}`;
    try {
      window.Kakao?.Share.sendDefault({
        objectType: "text",
        text: `${eventTitle}에 초대합니다!`,
        link: { mobileWebUrl: url, webUrl: url },
        buttonTitle: "초대 확인하기",
      });
    } catch {
      toast.error("카카오톡 공유를 열지 못했어요");
    }
  }

  return (
    <>
      {KAKAO_JS_KEY ? (
        <Script
          src={KAKAO_SDK_SRC}
          integrity={KAKAO_SDK_INTEGRITY}
          crossOrigin="anonymous"
          strategy="lazyOnload"
          onReady={handleLoad}
        />
      ) : null}
      <Button
        size="lg"
        variant="outline"
        onClick={handleShare}
        disabled={!isReady}
        className="px-2"
        title={
          KAKAO_JS_KEY ? undefined : "카카오 앱 키를 설정하면 사용할 수 있어요"
        }
      >
        <MessageCircle />
        카카오톡
      </Button>
    </>
  );
}
