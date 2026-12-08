/**
 * Product image with Unsplash via next/image; other hosts via <img> fallback.
 * Callers: catalog/page.tsx, catalog/[slug]/page.tsx, cart/page.tsx.
 * No DB schema. User instruction: "Corrige todo para mejorarlo"
 */
'use client';

import Image from 'next/image';
import { useState } from 'react';

type Props = {
  src: string | null | undefined;
  alt: string;
  fill?: boolean;
  sizes?: string;
  priority?: boolean;
  className?: string;
};

function isUnsplash(url: string): boolean {
  try {
    return new URL(url).hostname === 'images.unsplash.com';
  } catch {
    return false;
  }
}

export function ProductImage({ src, alt, fill, sizes, priority, className }: Props) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div className="flex h-full w-full items-center justify-center text-sm text-[color:var(--muted)]">
        Sin foto
      </div>
    );
  }

  if (!isUnsplash(src)) {
    return (
      // eslint-disable-next-line @next/next/no-img-element -- arbitrary import hosts
      <img
        src={src}
        alt={alt}
        className={`h-full w-full object-cover ${className ?? ''}`}
        onError={() => setFailed(true)}
      />
    );
  }

  return (
    <Image
      src={src}
      alt={alt}
      fill={fill ?? true}
      sizes={sizes}
      priority={priority}
      className={className ?? 'object-cover'}
      onError={() => setFailed(true)}
    />
  );
}
