"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";

interface UserAvatarProps {
  src?: string | null;
  name?: string | null;
  sizeClassName?: string;
  className?: string;
  interactive?: boolean;
}

function getInitials(name?: string | null): string {
  if (!name?.trim()) return "?";
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

export function UserAvatar({
  src,
  name,
  sizeClassName = "h-9 w-9",
  className,
  interactive = true,
}: UserAvatarProps) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const showImage = Boolean(src) && failedSrc !== src;

  if (showImage && src) {
    return (
      <img
        src={src}
        alt={name ? `${name} avatar` : "Profile"}
        referrerPolicy="no-referrer"
        onError={() => setFailedSrc(src)}
        className={cn(
          sizeClassName,
          "shrink-0 rounded-full border border-border object-cover",
          interactive && "transition hover:ring-2 hover:ring-primary/50",
          className,
        )}
      />
    );
  }

  return (
    <span
      aria-label={name ?? "Profile"}
      className={cn(
        sizeClassName,
        "inline-flex shrink-0 items-center justify-center rounded-full border border-border bg-primary/15 text-xs font-bold text-primary",
        className,
      )}
    >
      {getInitials(name)}
    </span>
  );
}
