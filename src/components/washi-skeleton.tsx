import { cn } from "@/lib/utils";

type Props = {
  className?: string;
  variant?: "kasumi" | "sumi";
};

const WashiSkeleton = ({ className, variant = "kasumi" }: Props) => {
  const shimmerClass =
    variant === "sumi" ? "washi-shimmer-sumi" : "washi-shimmer";
  return (
    <div
      aria-hidden
      className={cn(shimmerClass, "block", className)}
    />
  );
};

export default WashiSkeleton;
