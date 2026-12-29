import { cn } from "@/lib/utils";

type UserAvatarProps = {
  name?: string;
  email?: string;
  src?: string;
  size?: "sm" | "md" | "lg";
  className?: string;
};

const SIZE_CLASSES = {
  sm: "size-7 text-[11px]",
  md: "size-8 text-xs",
  lg: "size-14 text-lg",
};

export function UserAvatar({
  name,
  email,
  src,
  size = "md",
  className,
}: UserAvatarProps) {
  const initial = (name || email || "A").charAt(0).toUpperCase();

  return (
    <div
      className={cn(
        "grid shrink-0 place-items-center overflow-hidden rounded-full border border-amber-200/80 bg-gradient-to-br from-amber-200 via-amber-400 to-orange-500 font-bold text-white shadow-xs",
        src && "border-border bg-secondary",
        SIZE_CLASSES[size],
        className,
      )}
    >
      {src ? (
        <img
          src={src}
          alt={name || "Avatar admin"}
          className="h-full w-full object-cover"
        />
      ) : (
        initial
      )}
    </div>
  );
}
