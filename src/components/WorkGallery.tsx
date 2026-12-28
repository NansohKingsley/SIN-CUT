import { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, Pause, Play, X } from 'lucide-react';
import { WORK_PHOTOS, type WorkPhoto } from '../data/shop';

export function WorkGallery() {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const [failedIds, setFailedIds] = useState<Record<string, boolean>>({});
  const [isPaused, setIsPaused] = useState(false);

  const activePhoto: WorkPhoto | null = activeIndex !== null ? WORK_PHOTOS[activeIndex] : null;

  useEffect(() => {
    if (activeIndex === null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActiveIndex(null);
      if (e.key === 'ArrowRight') {
        setActiveIndex((prev) => (prev === null ? null : (prev + 1) % WORK_PHOTOS.length));
      }
      if (e.key === 'ArrowLeft') {
        setActiveIndex((prev) =>
          prev === null ? null : (prev - 1 + WORK_PHOTOS.length) % WORK_PHOTOS.length,
        );
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeIndex]);

  const markFailed = (id: string) => {
    setFailedIds((prev) => ({ ...prev, [id]: true }));
  };

  const renderCard = (photo: WorkPhoto, photoIndex: number, duplicateKey: string) => (
    <figure key={`${photo.id}-${duplicateKey}`} className="m-0 shrink-0">
      <button
        type="button"
        tabIndex={duplicateKey === 'b' ? -1 : undefined}
        onClick={() => setActiveIndex(photoIndex)}
        className="group relative block h-[310px] w-[245px] overflow-hidden border border-[#D8D0C0] bg-[#ECE6D9] text-left sm:h-[360px] sm:w-[280px]"
        aria-label={`View larger photo: ${photo.title}`}
      >
        {failedIds[photo.id] ? (
          <div className="flex h-full w-full items-center justify-center p-6 text-center text-sm text-[#585247]">
            {photo.title}
          </div>
        ) : (
          <img
            src={photo.src}
            alt={photo.alt}
            referrerPolicy="no-referrer"
            onError={() => markFailed(photo.id)}
            style={{ objectPosition: photo.objectPosition }}
            className="h-full w-full object-cover contrast-[1.04] saturate-[0.96] transition-transform duration-500 ease-out group-hover:scale-[1.05]"
          />
        )}
        <figcaption className="absolute inset-x-0 bottom-0 flex items-end justify-between bg-gradient-to-t from-black/82 via-black/35 to-transparent px-4 pb-3.5 pt-14 text-[#FFFFFF]">
          <div className="min-w-0 pr-2">
            <span className="block truncate font-display text-lg font-medium leading-tight tracking-tight">
              {photo.title}
            </span>
            <span className="block text-[11px] text-[#E4DEC9]">{photo.angle}</span>
          </div>
          <span className="font-mono text-[10px] text-[#E4DEC9] tabular-nums shrink-0">
            {String(photoIndex + 1).padStart(2, '0')}
          </span>
        </figcaption>
      </button>
    </figure>
  );

  return (
    <section id="work" className="border-t border-[#D8D0C0] bg-[#FBF9F4] py-14 lg:py-20">
      <div className="mx-auto max-w-[1200px] px-6 sm:px-8">
        <div className="flex flex-col gap-4 border-b border-[#D8D0C0] pb-7 md:flex-row md:items-end md:justify-between">
          <div className="max-w-xl">
            <p className="font-mono text-xs tracking-[0.12em] text-[#8E6614]">
              Recent Work
            </p>
            <h2
              className="mt-2 font-display text-4xl font-semibold tracking-tight text-[#11100E] sm:text-[2.75rem]"
              style={{ textWrap: 'balance' }}
            >
              Real Cuts. Unfiltered Finish.
            </h2>
          </div>

          <div className="flex flex-col items-start gap-3 md:items-end">
            <p className="max-w-sm text-sm leading-relaxed text-[#585247] md:text-right">
              Every photo is an actual home-service cut done in natural daylight. Hover to pause or tap any shot to zoom in.
            </p>
            <div className="flex items-center gap-4">
              <span className="font-mono text-[11px] text-[#6E675A] tabular-nums">
                {WORK_PHOTOS.length} PHOTOS
              </span>
              <button
                type="button"
                onClick={() => setIsPaused((prev) => !prev)}
                aria-pressed={isPaused}
                className="inline-flex min-h-[36px] items-center gap-1.5 whitespace-nowrap border border-[#11100E] px-3 py-1.5 text-xs font-medium text-[#11100E] transition-colors hover:bg-[#11100E] hover:text-white"
              >
                {isPaused ? (
                  <>
                    <Play className="h-3.5 w-3.5" aria-hidden="true" />
                    Play Reel
                  </>
                ) : (
                  <>
                    <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                    Pause Reel
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Full-width smoothly moving photo reel */}
      <div className="gallery-marquee-viewport relative mt-9 overflow-hidden">
        {/* Soft left & right fade masks into cream surface */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-0 z-10 w-10 bg-gradient-to-r from-[#FBF9F4] to-transparent sm:w-20"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 right-0 z-10 w-10 bg-gradient-to-l from-[#FBF9F4] to-transparent sm:w-20"
        />

        <div
          className={`gallery-marquee-track ${isPaused ? 'gallery-marquee-paused' : ''}`}
          aria-label="Moving gallery of Selbol Nanbol haircuts"
        >
          <div className="flex gap-5 pr-5">
            {WORK_PHOTOS.map((photo, idx) => renderCard(photo, idx, 'a'))}
          </div>
          <div className="flex gap-5 pr-5" aria-hidden="true">
            {WORK_PHOTOS.map((photo, idx) => renderCard(photo, idx, 'b'))}
          </div>
        </div>
      </div>

      {/* Lightbox inspection modal */}
      {activePhoto && activeIndex !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={activePhoto.title}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4 sm:p-8"
          onClick={() => setActiveIndex(null)}
        >
          <button
            type="button"
            onClick={() => setActiveIndex(null)}
            aria-label="Close photo preview"
            className="absolute right-4 top-4 inline-flex h-11 w-11 items-center justify-center border border-white/25 text-white hover:border-[#B5841F] hover:text-[#B5841F]"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setActiveIndex((activeIndex - 1 + WORK_PHOTOS.length) % WORK_PHOTOS.length);
            }}
            aria-label="Previous photo"
            className="absolute left-3 top-1/2 -translate-y-1/2 inline-flex h-11 w-11 items-center justify-center border border-white/25 bg-black/40 text-white hover:border-[#B5841F] sm:left-6"
          >
            <ChevronLeft className="h-5 w-5" aria-hidden="true" />
          </button>

          <div
            className="flex max-h-[88vh] max-w-3xl flex-col items-center gap-4"
            onClick={(e) => e.stopPropagation()}
          >
            <img
              src={activePhoto.src}
              alt={activePhoto.alt}
              referrerPolicy="no-referrer"
              className="max-h-[76vh] w-auto border border-white/15 object-contain"
            />
            <div className="flex w-full items-center justify-between text-xs text-[#E4DEC9]">
              <span className="font-display text-lg font-medium text-white">
                {activePhoto.title}
              </span>
              <span className="font-mono tabular-nums">
                {activePhoto.angle} · {activeIndex + 1}/{WORK_PHOTOS.length}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setActiveIndex((activeIndex + 1) % WORK_PHOTOS.length);
            }}
            aria-label="Next photo"
            className="absolute right-3 top-1/2 -translate-y-1/2 inline-flex h-11 w-11 items-center justify-center border border-white/25 bg-black/40 text-white hover:border-[#B5841F] sm:right-6"
          >
            <ChevronRight className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>
      )}
    </section>
  );
}
