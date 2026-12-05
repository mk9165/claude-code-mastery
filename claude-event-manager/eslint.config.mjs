import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";
import prettier from "eslint-config-prettier/flat";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    rules: {
      // 사용하지 않는 변수는 경고, `_` 접두어는 의도적인 미사용으로 허용
      "@typescript-eslint/no-unused-vars": [
        "warn",
        { argsIgnorePattern: "^_", varsIgnorePattern: "^_" },
      ],
      // 타입만 쓰는 import는 `import type`으로 분리
      "@typescript-eslint/consistent-type-imports": "warn",
    },
  },
  // 포맷팅 규칙은 Prettier에 맡기므로 충돌하는 ESLint 규칙을 끔 (항상 마지막)
  prettier,
  globalIgnores([
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    "shrimp_data/**",
  ]),
]);

export default eslintConfig;
