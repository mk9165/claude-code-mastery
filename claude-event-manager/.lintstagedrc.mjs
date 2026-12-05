// 커밋 전 스테이지된 파일만 검사 (이 폴더 밖 파일은 대상이 아님)
const config = {
  "*.{js,mjs,cjs,jsx,ts,tsx}": [
    "eslint --fix --max-warnings=0",
    "prettier --write",
  ],
  "*.{json,md,css,yml,yaml}": "prettier --write",
  // 타입 검사는 파일 단위가 안 되므로 TS 파일이 바뀌면 프로젝트 전체를 검사
  "*.{ts,tsx}": () => "npm run typecheck",
};

export default config;
