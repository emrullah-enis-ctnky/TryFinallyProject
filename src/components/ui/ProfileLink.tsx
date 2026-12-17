"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useSession } from "next-auth/react";
import { useI18n } from "@/i18n/client";

export function ProfileLink() {
  const pathname = usePathname();
  const { m } = useI18n();
  const { data: session, status } = useSession();
  const [failedSrc, setFailedSrc] = useState<string | null>(null);

  const isActive = pathname === "/user/profile";
  const imageSrc = session?.user?.image?.trim() || null;
  const showExternalImage =
    Boolean(imageSrc) &&
    imageSrc !== "/default-avatar.jpg" &&
    failedSrc !== imageSrc;

  return (
    <Link href="/user/profile" className="relative group flex items-center">
      <div
        className={`relative w-9 h-9 rounded-full overflow-hidden border-2 transition-all duration-200 bg-muted/50 ${
          isActive
            ? "border-primary"
            : "border-transparent group-hover:border-primary"
        }`}
      >
        {status === "loading" ? (
          <div className="h-full w-full animate-pulse bg-muted" />
        ) : showExternalImage && imageSrc ? (
          <img
            src={imageSrc}
            alt={m.common.myProfile}
            referrerPolicy="no-referrer"
            onError={() => setFailedSrc(imageSrc)}
            className="h-full w-full object-cover"
          />
        ) : (
          <Image
            src="/default-avatar.jpg"
            alt={m.common.myProfile}
            fill
            className="object-cover"
            sizes="36px"
          />
        )}
      </div>

      <div
        className={`absolute inset-0 rounded-full transition-all duration-200 ${
          isActive
            ? "ring-2 ring-primary/20"
            : "group-hover:ring-2 group-hover:ring-primary/20"
        }`}
      />
    </Link>
  );
}
