import { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import clsx from 'clsx';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import PropertyImage from '@/components/PropertyImage';

interface PropertyGalleryProps {
  images: string[];
  title: string;
  children?: React.ReactNode;
}

const arrow =
  'absolute top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/95 text-stone-800 shadow transition-colors hover:bg-white';

export default function PropertyGallery({ images, title, children }: PropertyGalleryProps) {
  const [index, setIndex] = useState(0);
  const [zoomed, setZoomed] = useState(false);
  const closeButton = useRef<HTMLButtonElement>(null);
  const opener = useRef<HTMLButtonElement>(null);
  const count = images.length;
  const move = useCallback((step: number) => setIndex((i) => (i + step + count) % count), [count]);

  useEffect(() => {
    if (!zoomed) return;
    const trigger = opener.current;
    closeButton.current?.focus();
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setZoomed(false);
      // The page reads right to left, so the next image is on the left
      if (count > 1 && e.key === 'ArrowLeft') move(1);
      if (count > 1 && e.key === 'ArrowRight') move(-1);
    };
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = overflow;
      trigger?.focus();
    };
  }, [zoomed, count, move]);

  const controls = count > 1 && (
    <>
      <button type="button" onClick={() => move(-1)} aria-label="الصورة السابقة" className={clsx(arrow, 'right-3')}>
        <ChevronRight className="h-6 w-6" />
      </button>
      <button type="button" onClick={() => move(1)} aria-label="الصورة التالية" className={clsx(arrow, 'left-3')}>
        <ChevronLeft className="h-6 w-6" />
      </button>
      <span className="absolute bottom-3 right-3 rounded-full bg-stone-900/80 px-3 py-1 text-sm text-white" dir="ltr">
        {index + 1} / {count}
      </span>
    </>
  );

  return (
    <div>
      <div className="relative overflow-hidden rounded-2xl bg-stone-200">
        <button
          ref={opener}
          type="button"
          onClick={() => setZoomed(true)}
          disabled={count === 0}
          aria-label="تكبير الصورة"
          className="block w-full cursor-zoom-in disabled:cursor-default"
        >
          <PropertyImage
            key={images[index]}
            path={images[index]}
            alt={title}
            className="aspect-[4/3] w-full object-cover md:aspect-[16/10]"
          />
        </button>
        {controls}
        {children}
      </div>

      {count > 1 && (
        <ul className="mt-3 flex gap-3 overflow-x-auto p-1">
          {images.map((image, i) => (
            <li key={image} className="shrink-0">
              <button
                type="button"
                onClick={() => setIndex(i)}
                aria-label={`الصورة ${i + 1}`}
                aria-current={i === index}
                className={clsx(
                  'block overflow-hidden rounded-lg ring-2 transition-opacity',
                  i === index ? 'ring-gold-600' : 'opacity-70 ring-transparent hover:opacity-100'
                )}
              >
                <PropertyImage path={image} className="h-16 w-24 object-cover md:h-20 md:w-28" />
              </button>
            </li>
          ))}
        </ul>
      )}

      {zoomed &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label={`صور ${title}`}
            dir="rtl"
            className="fixed inset-0 z-[60] flex items-center justify-center bg-stone-950/95 p-4"
            onClick={(e) => {
              if (e.target === e.currentTarget) setZoomed(false);
            }}
          >
            <PropertyImage
              key={images[index]}
              path={images[index]}
              alt={title}
              className="max-h-full max-w-full object-contain"
            />
            {controls}
            <button
              ref={closeButton}
              type="button"
              onClick={() => setZoomed(false)}
              aria-label="إغلاق"
              className="absolute left-3 top-3 flex h-11 w-11 items-center justify-center rounded-full bg-white/95 text-stone-800 hover:bg-white"
            >
              <X className="h-6 w-6" />
            </button>
          </div>,
          document.body
        )}
    </div>
  );
}
