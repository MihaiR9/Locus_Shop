"use client";

import { useState } from "react";
import Image from "next/image";
import { BottleInner, BottleSvg } from "@/components/landing/bottle-svg";
import { productPhoto, type Wine } from "@/lib/wines";

// Doar cadrul de studio are fotografie reală. „În vie" (ctx-2), „Pe lemn"
// (ctx-3) și „În pivniță" (ctx-4) erau aceeași sticlă pe alt fundal — le
// adăugăm înapoi aici când avem pozele lor; stilurile au rămas în globals.css.
const CONTEXTS = [{ key: "ctx-1", label: "Studio" }] as const;

export function WineGallery({ wine }: { wine: Wine }) {
  const [active, setActive] = useState<(typeof CONTEXTS)[number]["key"]>("ctx-1");
  const photo = productPhoto(wine.code);

  return (
    <div className="gallery">
      <div className="gallery-thumbs" role="tablist" aria-label="Galerie">
        {CONTEXTS.map((c) => (
          <button
            key={c.key}
            type="button"
            className={`gallery-thumb ${active === c.key ? "is-active" : ""}`}
            aria-label={c.label}
            aria-selected={active === c.key}
            role="tab"
            onClick={() => setActive(c.key)}
          >
            <span className={`ctx ${c.key}`} aria-hidden="true" />
            {photo ? (
              <Image
                className="product-photo"
                src={photo}
                alt={`${wine.name} — ${wine.code}`}
                width={120}
                height={120}
              />
            ) : (
              <BottleSvg color={wine.bottleColor} gama={wine.gama} code={wine.code} />
            )}
          </button>
        ))}
      </div>
      <div className="gallery-main">
        <span className={`bg ${active}`} aria-hidden="true" />
        {photo ? (
          <Image
            className="bottle product-photo"
            src={photo}
            alt={`Sticla ${wine.name} ${wine.code}`}
            width={800}
            height={800}
            priority
            fetchPriority="high"
            sizes="(max-width: 640px) calc(100vw - 40px), (max-width: 1024px) calc(100vw - 140px), 540px"
            style={{ objectFit: "contain" }}
          />
        ) : (
          <svg
            className="bottle"
            viewBox="0 0 80 200"
            aria-label={`Sticla ${wine.name} ${wine.code}`}
            role="img"
          >
            <BottleInner color={wine.bottleColor} gama={wine.gama} code={wine.code} />
          </svg>
        )}
      </div>
    </div>
  );
}
