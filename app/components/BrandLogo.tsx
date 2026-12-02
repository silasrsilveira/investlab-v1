import Image from "next/image";
import Link from "next/link";

export default function BrandLogo({
  size = "small",
}: {
  size?: "small" | "large";
}) {
  const isLarge = size === "large";
  const iconSize = isLarge ? 40 : 36;

  return (
    <Link
      href="/"
      className={`group flex shrink-0 items-center ${isLarge ? "gap-3" : "gap-2.5"}`}
      aria-label="InvestLab, início"
    >
      <Image
        src="/investlab-icon.svg"
        alt=""
        width={iconSize}
        height={iconSize}
        className="shrink-0"
        priority
      />
      <span
        className={`${isLarge ? "text-xl" : "text-lg"} font-semibold tracking-tight text-white`}
      >
        Invest<span className="text-emerald-300">Lab</span>
      </span>
    </Link>
  );
}
