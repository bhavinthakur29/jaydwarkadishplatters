"use client";

import Image from "next/image";
import { useEffect, useMemo, useRef, useState } from "react";
import { fill } from "@/lib/i18n";
import { ChevronLeftIcon, ChevronRightIcon, CloseIcon, WhatsAppIcon } from "./icons";
import { RevealItem } from "./Motion";

export type GalleryImage = {
  src: string;
  alt: string;
  /** Real pixel size, so the browser can reserve the right space before the photo loads. */
  width: number;
  height: number;
};

export type GalleryItem = {
  id: string;
  name: string;
  description?: string;
  /** Category name, shown on mixed galleries (home page). */
  category?: string;
  /** First image is the cover; the viewer steps through all of them. */
  images: GalleryImage[];
  /** Ready-to-show price lines, e.g. "₹450 · with tray". Empty when prices are switched off. */
  priceLines: string[];
  /** Prebuilt wa.me link with the product name filled in. */
  enquireUrl: string;
};

export type GalleryLabels = {
  enquire: string;
  close: string;
  next: string;
  previous: string;
  open: string;
  /** e.g. "{current} of {total}" */
  counter: string;
};

type Props = {
  items: GalleryItem[];
  labels: GalleryLabels;
  /** Load the first N items eagerly (use for galleries at the top of a page). */
  priorityCount?: number;
};

export function ProductGallery({ items, labels, priorityCount = 0 }: Props) {
  const [active, setActive] = useState<number | null>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const triggerRef = useRef<HTMLElement | null>(null);

  // The viewer walks through every photo of every product, in order.
  const slides = useMemo(
    () => items.flatMap((item) => item.images.map((image) => ({ item, image }))),
    [items],
  );
  // Where each product's first photo sits in the viewer's sequence.
  const firstSlideOf = useMemo(
    () => items.map((item) => slides.findIndex((slide) => slide.item === item)),
    [items, slides],
  );

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (active !== null && !dialog.open) dialog.showModal();
    if (active === null && dialog.open) dialog.close();
  }, [active]);

  const step = (delta: number) =>
    setActive((i) => (i === null ? i : (i + delta + slides.length) % slides.length));

  const close = () => {
    setActive(null);
    triggerRef.current?.focus();
  };

  const current = active !== null ? slides[active] : null;

  return (
    <>
      {/* Masonry: every photo keeps its own proportions (wide trays, tall letters) instead of being cropped. */}
      <ul className="columns-2 gap-x-3 sm:gap-x-5 lg:columns-3 xl:columns-4">
        {items.map((item, index) => {
          const cover = item.images[0];
          return (
            <RevealItem
              key={item.id}
              index={index}
              eager={index < priorityCount}
              className="mb-5 break-inside-avoid sm:mb-6"
            >
              <button
                type="button"
                onClick={(e) => {
                  triggerRef.current = e.currentTarget;
                  setActive(firstSlideOf[index]);
                }}
                aria-label={`${labels.open}: ${item.name}`}
                className="group block w-full text-left"
              >
                <span className="relative block overflow-hidden rounded-2xl border border-gold/40 bg-sand shadow-sm transition-shadow group-hover:shadow-lg">
                  <Image
                    src={cover.src}
                    alt={cover.alt}
                    width={cover.width}
                    height={cover.height}
                    sizes="(min-width: 1280px) 25vw, (min-width: 1024px) 33vw, 50vw"
                    priority={index < priorityCount}
                    className="h-auto w-full transition-transform duration-500 group-hover:scale-105"
                  />
                  {item.images.length > 1 && (
                    <span
                      aria-hidden
                      className="absolute right-2 top-2 rounded-full bg-navy-deep/75 px-2 py-0.5 text-xs font-semibold text-cream"
                    >
                      +{item.images.length - 1}
                    </span>
                  )}
                </span>
                <span className="mt-3 block font-display text-base font-semibold text-navy sm:text-lg">
                  {item.name}
                </span>
                {item.category && <span className="block text-xs text-gold-dark">{item.category}</span>}
                {item.priceLines.map((line) => (
                  <span key={line} className="block text-sm font-semibold text-gold-dark">
                    {line}
                  </span>
                ))}
              </button>
            </RevealItem>
          );
        })}
      </ul>

      <dialog
        ref={dialogRef}
        aria-label={current?.item.name}
        onClose={() => setActive(null)}
        onClick={(e) => {
          if (e.target === dialogRef.current) close();
        }}
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") step(1);
          if (e.key === "ArrowLeft") step(-1);
        }}
        className="m-0 h-dvh max-h-none w-dvw max-w-none bg-transparent p-0 open:flex open:items-center open:justify-center"
      >
        {current && active !== null && (
          <div className="relative flex h-full w-full max-w-5xl flex-col px-3 pb-4 pt-14 sm:px-6">
            <button
              type="button"
              onClick={close}
              aria-label={labels.close}
              className="absolute right-3 top-3 grid size-11 place-items-center rounded-full bg-white/10 text-cream transition-colors hover:bg-white/20 sm:right-6"
            >
              <CloseIcon />
            </button>

            <div className="relative min-h-0 flex-1">
              <Image
                key={current.image.src}
                src={current.image.src}
                alt={current.image.alt}
                fill
                sizes="100vw"
                className="object-contain"
              />
              {slides.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={() => step(-1)}
                    aria-label={labels.previous}
                    className="absolute left-0 top-1/2 grid size-11 -translate-y-1/2 place-items-center rounded-full bg-navy-deep/60 text-cream transition-colors hover:bg-navy-deep sm:left-2"
                  >
                    <ChevronLeftIcon />
                  </button>
                  <button
                    type="button"
                    onClick={() => step(1)}
                    aria-label={labels.next}
                    className="absolute right-0 top-1/2 grid size-11 -translate-y-1/2 place-items-center rounded-full bg-navy-deep/60 text-cream transition-colors hover:bg-navy-deep sm:right-2"
                  >
                    <ChevronRightIcon />
                  </button>
                </>
              )}
            </div>

            <div className="mt-4 flex flex-col items-center gap-3 text-center text-cream sm:flex-row sm:justify-between sm:text-left">
              <div>
                <p className="font-display text-xl font-semibold">{current.item.name}</p>
                {current.item.priceLines.map((line) => (
                  <p key={line} className="text-sm font-semibold text-gold-soft">
                    {line}
                  </p>
                ))}
                {current.item.description && (
                  <p className="mt-1 max-w-xl text-sm text-cream/75">{current.item.description}</p>
                )}
                <p className="mt-1 text-xs text-gold-soft/80">
                  {fill(labels.counter, { current: active + 1, total: slides.length })}
                </p>
              </div>
              <a
                href={current.item.enquireUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex shrink-0 items-center gap-2 rounded-full bg-[#128c4a] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#0f7a40]"
              >
                <WhatsAppIcon />
                {labels.enquire}
              </a>
            </div>
          </div>
        )}
      </dialog>
    </>
  );
}
