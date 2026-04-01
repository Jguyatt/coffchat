"use client";

import { useState } from "react";
import { firmInitialsAvatarUrl, googleFaviconUrl } from "@/lib/firm-logos";
import { getSchoolLogoDomain } from "@/lib/school-logos";
import { cn } from "@/lib/utils";

export function SchoolLogo({
  school,
  size = 24,
  className,
  objectFit = "cover",
}: {
  school: string;
  size?: number;
  className?: string;
  /** `contain` avoids cropping for wide marks (e.g. landing strip). */
  objectFit?: "cover" | "contain";
}) {
  const [faviconFailed, setFaviconFailed] = useState(false);
  const label = school.trim() || "—";
  const domain = getSchoolLogoDomain(school);
  const showFavicon = Boolean(domain) && !faviconFailed;
  const src = showFavicon
    ? googleFaviconUrl(domain!, 256)
    : firmInitialsAvatarUrl(label);

  return (
    <span
      className={cn(
        "inline-flex shrink-0 overflow-hidden rounded-md ring-1 ring-border/60 bg-muted/40",
        className
      )}
      style={{ width: size, height: size }}
      title={label}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={src}
        alt=""
        width={size}
        height={size}
        className={cn(
          "size-full",
          objectFit === "contain" ? "object-contain p-1" : "object-cover"
        )}
        onError={() => {
          if (domain) setFaviconFailed(true);
        }}
      />
    </span>
  );
}
