"use client";

import { useState } from "react";
import {
  firmInitialsAvatarUrl,
  getFirmLogoDomain,
  googleFaviconUrl,
  resolveFirmLogoDomain,
} from "@/lib/firm-logos";
import { cn } from "@/lib/utils";

type FirmLogoProps = {
  /** Canonical key when known (e.g. firms directory); uses exact map lookup. */
  firmKey?: string;
  displayName: string;
  className?: string;
  size?: number;
};

export function FirmLogo({
  firmKey,
  displayName,
  className,
  size = 40,
}: FirmLogoProps) {
  const domain = firmKey
    ? getFirmLogoDomain(firmKey.trim().toLowerCase())
    : resolveFirmLogoDomain(displayName);
  const primary = domain ? googleFaviconUrl(domain) : null;
  const fallback = firmInitialsAvatarUrl(displayName);
  const [src, setSrc] = useState(primary ?? fallback);

  return (
    <span
      className={cn(
        "relative inline-flex shrink-0 overflow-hidden rounded-lg bg-muted ring-1 ring-border/60",
        className
      )}
      style={{ width: size, height: size }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={src}
        alt=""
        width={size}
        height={size}
        className="size-full object-contain p-0.5"
        loading="lazy"
        referrerPolicy="no-referrer"
        onError={() => setSrc(fallback)}
      />
    </span>
  );
}
