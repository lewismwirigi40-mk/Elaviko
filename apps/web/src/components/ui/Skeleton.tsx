import type { HTMLAttributes } from "react";

export interface SkeletonProps extends HTMLAttributes<HTMLDivElement> {
  rounded?: string;
}

export function Skeleton({
  className = "",
  rounded = "rounded-xl",
  ...rest
}: SkeletonProps) {
  return (
    <div
      className={`animate-pulse-soft bg-[var(--bg-subtle)] ${rounded} ${className}`}
      {...rest}
    />
  );
}