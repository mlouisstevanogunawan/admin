import { cn } from "@/lib/utils";

type UmrahQuMarkProps = {
  className?: string;
  inverted?: boolean;
};

/**
 * Logo huruf "Q" UmrahQu dengan siluet Ka'bah dan ekor gelombang.
 * Latar transparan sehingga tajam di mode terang maupun gelap.
 */
export function UmrahQuMark({ className, inverted = false }: UmrahQuMarkProps) {
  return (
    <svg
      viewBox="0 0 100 100"
      fill="none"
      aria-hidden="true"
      className={cn("inline-block shrink-0", className)}
    >
      <g fill={inverted ? "#ffffff" : "currentColor"}>
        {/* Cincin Q dan ekor gelombang */}
        <path
          fillRule="evenodd"
          clipRule="evenodd"
          d="M47 10C26.565 10 10 26.565 10 47C10 66.2 24.62 81.98 43.34 83.82C51.2 84.59 58.65 82.85 65.1 78.95C69.25 76.44 74.15 76.38 78.3 78.82C83.1 81.65 86.72 86.1 89.25 91.2C89.55 91.8 90.45 91.52 90.35 90.85C89.45 84.65 86.45 78.5 81.55 74.15C76.7 69.85 70.1 67.65 63.4 69.2C59.9 70.01 56.5 71.6 53.05 72.18C51.05 72.52 49.05 72.7 47 72.7C32.806 72.7 21.3 61.194 21.3 47C21.3 32.806 32.806 21.3 47 21.3C61.194 21.3 72.7 32.806 72.7 47C72.7 54.65 69.36 61.52 64.06 66.23C66.95 65.82 69.92 65.88 72.85 66.48C79.77 61.12 84 52.8 84 47C84 26.565 67.435 10 47 10Z"
        />
        {/* Atap chevron Ka'bah */}
        <path d="M27.5 41.2L49 30.8L70.5 41.2V50.2L49 40.4L27.5 50.2V41.2Z" />
        {/* Dinding kanan Ka'bah */}
        <path d="M49 45.2L70.5 53.4V69.8C67.4 68.1 64.1 67.6 60.5 68.4C56.7 69.3 52.9 70.8 49 71.2V45.2Z" />
      </g>
    </svg>
  );
}

type BrandLogoProps = {
  collapsed?: boolean;
  suffix?: string;
  size?: "sm" | "lg";
  className?: string;
};

export function BrandLogo({
  collapsed = false,
  suffix,
  size = "sm",
  className,
}: BrandLogoProps) {
  const isLarge = size === "lg";

  return (
    <div
      className={cn(
        "flex items-center font-heading font-bold leading-none select-none",
        isLarge ? "text-[26px] tracking-[0.06em]" : "text-[18px] tracking-[0.06em]",
        collapsed && "justify-center tracking-normal",
        className,
      )}
    >
      {collapsed ? (
        <span className="grid size-8 place-items-center rounded-full bg-[#15795d] text-white">
          <UmrahQuMark inverted className="size-6" />
        </span>
      ) : (
        <>
          <span className="text-foreground">UMRAH</span>
          <UmrahQuMark
            className={cn(
              "text-[#15795d] dark:text-[#10b981]",
              isLarge ? "mx-0.5 -mt-0.5 size-[28px]" : "mx-[1px] -mt-[1px] size-[20px]",
            )}
          />
          <strong className="font-bold tracking-normal text-[#15795d] dark:text-[#10b981]">
            U
          </strong>
          {suffix && (
            <em className="ml-1.5 self-end pb-0.5 font-heading text-xs font-medium italic text-[#15795d] dark:text-[#10b981]">
              {suffix}
            </em>
          )}
        </>
      )}
    </div>
  );
}
