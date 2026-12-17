"use client";

import { useState } from "react";

interface UserAvatarProps {
  src?: string | null;
  name?: string | null;
  sizeClassName?: string;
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
        className={`${sizeClassName} rounded-full border border-border object-cover transition hover:ring-2 hover:ring-primary/50`}
      />
    );
  }

  return (
    <span
      aria-label={name ?? "Profile"}
      className={`${sizeClassName} inline-flex items-center justify-center rounded-full border border-border bg-primary/15 text-xs font-bold text-primary`}
    >
      {getInitials(name)}
    </span>
  );
}
