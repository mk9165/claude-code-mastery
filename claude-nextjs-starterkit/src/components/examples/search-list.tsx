"use client";

import { useState } from "react";

import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const items = [
  { name: "Next.js", category: "프레임워크" },
  { name: "TypeScript", category: "언어" },
  { name: "Tailwind CSS", category: "스타일" },
  { name: "shadcn/ui", category: "컴포넌트" },
  { name: "lucide-react", category: "아이콘" },
  { name: "next-themes", category: "테마" },
];

export function SearchList() {
  const [query, setQuery] = useState("");
  const keyword = query.trim().toLowerCase();
  const results = items.filter(({ name, category }) =>
    `${name} ${category}`.toLowerCase().includes(keyword),
  );

  return (
    <div className="max-w-sm">
      <div className="grid gap-2">
        <Label htmlFor="search-list">기술 검색</Label>
        <Input
          id="search-list"
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="이름 또는 분류"
        />
      </div>
      <p role="status" className="mt-4 text-sm text-muted-foreground">
        {results.length > 0
          ? `${results.length}개 항목`
          : "검색 결과가 없습니다."}
      </p>
      <ul className="mt-2 divide-y">
        {results.map(({ name, category }) => (
          <li
            key={name}
            className="flex items-center justify-between py-2 text-sm"
          >
            {name}
            <Badge variant="secondary">{category}</Badge>
          </li>
        ))}
      </ul>
    </div>
  );
}
