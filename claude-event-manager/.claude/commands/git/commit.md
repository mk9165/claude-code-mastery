---
description: '이모지와 컨벤셔널 커밋 메시지로 잘 포맷된 커밋을 생성합니다'
allowed-tools:
  [
    'Bash(git add:*)',
    'Bash(git status:*)',
    'Bash(git commit:*)',
    'Bash(git diff:*)',
    'Bash(git log:*)',
  ]
---

# Claude 명령어: Commit

이모지와 컨벤셔널 커밋 메시지로 잘 포맷된 커밋을 생성합니다.

## 사용법

```
/commit
```

## 프로세스

1. 스테이지된 파일 확인, 스테이지된 파일이 있으면 해당 파일만 커밋
2. 변경 파일 경로로 프로젝트(scope) 판별, 프로젝트가 다르면 커밋 분할
3. 여러 논리적 변경사항에 대한 diff 분석
4. 필요시 분할 제안
5. 이모지 컨벤셔널 포맷으로 커밋 생성

## 커밋 포맷

`<이모지> <타입>(<프로젝트>): <설명>`

예시:

```
✨ feat(event-manager): Supabase 세션 프록시 추가
🔧 chore(event-manager): 커밋 명령어 추가
🎉 init(starterkit): 프로젝트 초기 구성
📝 docs(root): 레포 README 작성
```

**프로젝트(scope):**

이 레포는 여러 프로젝트를 담은 학습 기록 레포이므로, 모든 커밋에 프로젝트 scope를 붙인다.

- 변경 파일 경로의 최상위 폴더로 정한다
- 폴더명에서 `claude-` 접두어를 뺀 이름을 쓴다 (`claude-event-manager` → `event-manager`, `claude-nextjs-starterkit` → `starterkit`)
- 레포 루트 파일만 바뀌었으면 `root`를 쓴다
- 한 커밋에는 한 프로젝트만 담는다. 여러 프로젝트에 걸친 변경은 프로젝트별로 나눈다

**타입:**

- `feat`: 새로운 기능
- `fix`: 버그 수정
- `docs`: 문서화
- `style`: 포맷팅
- `refactor`: 코드 리팩토링
- `perf`: 성능 개선
- `test`: 테스트
- `chore`: 빌드/도구

**규칙:**

- 명령형 어조 ("추가" not "추가됨")
- 첫 줄 72자 미만
- 원자적 커밋 (단일 목적)
- 관련 없는 변경사항 분할

## 이모지 맵

✨ feat | 🐛 fix | 📝 docs | 💄 style | ♻️ refactor | ⚡ perf | ✅ test | 🔧 chore | 🚀 ci | 🚨 warnings | 🔒️ security | 🚚 move | 🏗️ architecture | ➕ add-dep | ➖ remove-dep | 🌱 seed | 🧑‍💻 dx | 🏷️ types | 👔 business | 🚸 ux | 🩹 minor-fix | 🥅 errors | 🔥 remove | 🎨 structure | 🚑️ hotfix | 🎉 init | 🔖 release | 🚧 wip | 💚 ci-fix | 📌 pin-deps | 👷 ci-build | 📈 analytics | ✏️ typos | ⏪️ revert | 📄 license | 💥 breaking | 🍱 assets | ♿️ accessibility | 💡 comments | 🗃️ db | 🔊 logs | 🔇 remove-logs | 🙈 gitignore | 📸 snapshots | ⚗️ experiment | 🚩 flags | 💫 animations | ⚰️ dead-code | 🦺 validation | ✈️ offline

## 분할 기준

다른 프로젝트 | 다른 관심사 | 혼합된 타입 | 파일 패턴 | 큰 변경사항

## 참고사항

- 스테이지된 파일이 있으면 해당 파일만 커밋
- 분할 제안을 위한 diff 분석
- **커밋에 Claude 서명 절대 추가하지 않음**