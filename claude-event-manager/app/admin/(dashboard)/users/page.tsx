import { Suspense } from "react";

import { DeleteRowButton } from "@/components/admin/delete-row-button";
import { Pagination } from "@/components/admin/pagination";
import { TableToolbar } from "@/components/admin/table-toolbar";
import { PageHeader } from "@/components/layout/page-header";
import { TableSkeleton } from "@/components/skeletons/table-skeleton";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { UserAvatar } from "@/components/user-avatar";
import { getAdminUsers } from "@/lib/data/admin";
import { getViewer } from "@/lib/data/viewer";
import { formatDate } from "@/lib/format";
import { firstParam, parsePage } from "@/lib/search-params";
import type { AdminUserSort, UserRole } from "@/types";

const ROLES: UserRole[] = ["user", "admin"];
const SORTS: AdminUserSort[] = ["createdAt", "eventCount"];

// 관리자 사용자 관리 페이지 (F014)
// cacheComponents 규칙: searchParams는 Suspense 안의 async 컴포넌트에서 읽는다.
export default function AdminUsersPage({
  searchParams,
}: PageProps<"/admin/users">) {
  return (
    <div className="space-y-6">
      <PageHeader title="사용자 관리" description="가입 사용자 조회와 삭제" />
      <Suspense fallback={<TableSkeleton />}>
        <UsersTable searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function UsersTable({
  searchParams,
}: {
  searchParams: PageProps<"/admin/users">["searchParams"];
}) {
  const params = await searchParams;
  const q = firstParam(params.q);
  const role = ROLES.find((r) => r === firstParam(params.role));
  const sort = SORTS.find((s) => s === firstParam(params.sort));
  const values = { q, role, sort };

  const [result, viewer] = await Promise.all([
    getAdminUsers({ query: q, role, sort, page: parsePage(params.page) }),
    getViewer(),
  ]);
  const totalPages = Math.ceil(result.total / result.pageSize);

  return (
    <div className="space-y-4">
      <TableToolbar
        values={values}
        searchPlaceholder="이름 또는 이메일 검색"
        selects={[
          {
            name: "role",
            label: "역할 필터",
            options: [
              { value: "all", label: "전체 역할" },
              { value: "user", label: "일반" },
              { value: "admin", label: "관리자" },
            ],
          },
          {
            name: "sort",
            label: "정렬",
            options: [
              { value: "createdAt", label: "가입일순" },
              { value: "eventCount", label: "이벤트 수순" },
            ],
          },
        ]}
      />

      <p className="text-sm text-muted-foreground">총 {result.total}명</p>

      <div className="overflow-hidden rounded-xl bg-card shadow-xs">
        <Table>
          <TableHeader className="bg-muted/60">
            <TableRow>
              <TableHead>이름</TableHead>
              <TableHead>이메일</TableHead>
              <TableHead>역할</TableHead>
              <TableHead>가입일</TableHead>
              <TableHead className="text-right">주최</TableHead>
              <TableHead className="text-right">참여</TableHead>
              <TableHead className="w-14">
                <span className="sr-only">삭제</span>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {result.items.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={7}
                  className="h-32 text-center text-muted-foreground"
                >
                  조건에 맞는 사용자가 없어요
                </TableCell>
              </TableRow>
            ) : (
              result.items.map((user) => (
                <TableRow key={user.id} className="h-14">
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <UserAvatar user={user} size="sm" />
                      <span className="font-medium">{user.name}</span>
                    </div>
                  </TableCell>
                  <TableCell className="text-muted-foreground">
                    {user.email}
                  </TableCell>
                  <TableCell>
                    {user.role === "admin" ? (
                      <Badge>관리자</Badge>
                    ) : (
                      <Badge variant="secondary">일반</Badge>
                    )}
                  </TableCell>
                  <TableCell className="whitespace-nowrap text-muted-foreground">
                    {formatDate(user.createdAt)}
                  </TableCell>
                  <TableCell className="text-right tabular-nums">
                    {user.hostedCount}
                  </TableCell>
                  <TableCell className="text-right tabular-nums">
                    {user.joinedCount}
                  </TableCell>
                  <TableCell>
                    <DeleteRowButton
                      kind="user"
                      id={user.id}
                      name={user.name}
                      disabled={user.id === viewer?.id}
                    />
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      <Pagination
        basePath="/admin/users"
        values={values}
        page={result.page}
        totalPages={totalPages}
      />
    </div>
  );
}
