import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import type { UserSummary } from "@/types/domain";

type UserAvatarProps = {
  /** 표시할 사용자 */
  user: Pick<UserSummary, "name" | "avatarUrl">;
  /** 아바타 크기 */
  size?: "sm" | "default" | "lg";
  className?: string;
};

// 프로필 사진이 없으면 이름 첫 글자를 보여 주는 아바타
export function UserAvatar({
  user,
  size = "default",
  className,
}: UserAvatarProps) {
  return (
    <Avatar size={size} className={className}>
      {user.avatarUrl ? <AvatarImage src={user.avatarUrl} alt="" /> : null}
      <AvatarFallback className="bg-primary/15 font-medium text-primary">
        {user.name.slice(0, 1)}
      </AvatarFallback>
    </Avatar>
  );
}
