import { useEffect, useRef, useState, type PointerEvent } from 'react';
import { ChevronLeft, ChevronRight, Scissors } from 'lucide-react';
import type { CutGuideProfile } from '../data/shop';

interface StyleShowcase3DProps {
  profiles: CutGuideProfile[];
  activeIndex: number;
  onChangeIndex: (nextIndex: number) => void;
}

export function StyleShowcase3D({
  profiles,
  activeIndex,
  onChangeIndex,
}: StyleShowcase3DProps) {
  const stageRef = useRef<HTMLDivElement>(null);
  const dragStartRef = useRef<{
    x: number;
    y: number;
    rx: number;
    ry: number;
    moved: boolean;
  } | null>(null);

  const [tilt, setTilt] = useState({ rx: -2, ry: 4 });
  const [glare, setGlare] = useState({ x: 50, y: 32, active: false });
  const [flipped, setFlipped] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [failedSrcs, setFailedSrcs] = useState<Record<string, boolean>>({});

  // Reset flip back to front photo when user picks a different cut
  useEffect(() => {
    setFlipped(false);
    setTilt({ rx: -2, ry: 4 });
  }, [activeIndex]);

  const count = profiles.length;

  // Auto-flip every 3.5s: Photo -> (3.5s) -> Spec Back -> (3.5s) -> Next Style Photo
  useEffect(() => {
    if (count === 0 || isHovered || isDragging) return;
    if (
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }

    const timer = window.setTimeout(() => {
      if (!flipped) {
        setFlipped(true);
      } else if (count > 1) {
        onChangeIndex((activeIndex + 1) % count);
      } else {
        setFlipped(false);
      }
    }, 3500);

    return () => window.clearTimeout(timer);
  }, [activeIndex, count, flipped, isDragging, isHovered, onChangeIndex]);

  const active = profiles[activeIndex] ?? profiles[0];
  const prevProfile = profiles[(activeIndex - 1 + count) % count];
  const nextProfile = profiles[(activeIndex + 1) % count];

  const handlePointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (dragStartRef.current) {
      const dx = e.clientX - dragStartRef.current.x;
      const dy = e.clientY - dragStartRef.current.y;
      if (Math.hypot(dx, dy) > 6) {
        dragStartRef.current.moved = true;
      }
      const nextRy = Math.max(-28, Math.min(28, dragStartRef.current.ry + dx * 0.22));
      const nextRx = Math.max(-18, Math.min(18, dragStartRef.current.rx - dy * 0.16));
      setTilt({ rx: nextRx, ry: nextRy });
      return;
    }

    const rect = stageRef.current?.getBoundingClientRect();
    if (!rect) return;
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    setTilt({
      rx: (0.5 - py) * 14,
      ry: (px - 0.5) * 18,
    });
    setGlare({ x: px * 100, y: py * 100, active: true });
  };

  const handlePointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('[data-stage-nav="true"]')) return;
    setIsDragging(true);
    dragStartRef.current = {
      x: e.clientX,
      y: e.clientY,
      rx: tilt.rx,
      ry: tilt.ry,
      moved: false,
    };
  };

  const handlePointerUp = () => {
    const start = dragStartRef.current;
    dragStartRef.current = null;
    setIsDragging(false);
    if (start && !start.moved) {
      setFlipped((prev) => !prev);
    }
  };

  const handlePointerEnter = () => {
    setIsHovered(true);
  };

  const handlePointerLeave = () => {
    dragStartRef.current = null;
    setIsDragging(false);
    setIsHovered(false);
    setGlare((prev) => ({ ...prev, active: false }));
    setTilt({ rx: -2, ry: 4 });
  };

  const rotateYTotal = (flipped ? 180 : 0) + (flipped ? -tilt.ry : tilt.ry);
  const rotateXTotal = tilt.rx;

  const hasValidPhoto = (profile: CutGuideProfile) =>
    Boolean(profile.photoSrc && !failedSrcs[profile.id]);

  return (
    <div className="flex h-full flex-col justify-between">
      {/* 3D Perspective Stage */}
      <div
        ref={stageRef}
        onPointerEnter={handlePointerEnter}
        onPointerMove={handlePointerMove}
        onPointerDown={handlePointerDown}
        onPointerUp={handlePointerUp}
        onPointerLeave={handlePointerLeave}
        className={`stage-perspective relative flex min-h-[450px] w-full select-none items-center justify-center overflow-hidden border border-[#D8D0C0] bg-[#161512] px-4 py-10 sm:min-h-[500px] sm:px-8 ${
          isDragging ? 'cursor-grabbing' : 'cursor-pointer'
        }`}
      >
        {/* Subtle studio floor radial spotlight */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(circle at 50% 42%, rgba(181, 132, 31, 0.22), rgba(22, 21, 18, 0) 62%), radial-gradient(ellipse at 50% 96%, rgba(0, 0, 0, 0.72), transparent 62%)',
          }}
        />

        {/* Top angle / tap-to-flip cue */}
        <div className="pointer-events-none absolute inset-x-5 top-4 z-30 flex items-center justify-between font-mono text-[10.5px] text-[#CFC8BA]">
          <span>{flipped ? 'TAP IMAGE TO SHOW PHOTO' : 'TAP IMAGE TO FLIP · DRAG TO TILT'}</span>
          <span className="tabular-nums text-[#B5841F]">
            {String(activeIndex + 1).padStart(2, '0')} / {String(count).padStart(2, '0')}
          </span>
        </div>

        {/* Left peeking depth card (single transform property — avoids Tailwind v4 translate stacking bug) */}
        {count > 1 && (
          <button
            type="button"
            data-stage-nav="true"
            onClick={() => onChangeIndex((activeIndex - 1 + count) % count)}
            aria-label={`View previous style: ${prevProfile.name}`}
            className="hidden sm:block absolute left-1/2 top-1/2 z-10 h-[320px] w-[220px] overflow-hidden border border-[#3E3931] bg-[#22201C] text-left opacity-40 transition-all duration-500 ease-out hover:opacity-75"
            style={{
              transform: 'translate(-122%, -50%) translateZ(-120px) rotateY(22deg) scale(0.84)',
            }}
          >
            {hasValidPhoto(prevProfile) ? (
              <img
                src={prevProfile.photoSrc}
                alt={prevProfile.name}
                referrerPolicy="no-referrer"
                onError={() =>
                  setFailedSrcs((prev) => ({ ...prev, [prevProfile.id]: true }))
                }
                style={{ objectPosition: prevProfile.objectPosition ?? '50% 28%' }}
                className="h-full w-full object-cover grayscale-[40%]"
              />
            ) : (
              <div className="flex h-full flex-col justify-end p-4 text-[#CFC8BA]">
                <span className="font-display text-xl font-semibold">{prevProfile.shortLabel}</span>
              </div>
            )}
          </button>
        )}

        {/* Right peeking depth card */}
        {count > 2 && (
          <button
            type="button"
            data-stage-nav="true"
            onClick={() => onChangeIndex((activeIndex + 1) % count)}
            aria-label={`View next style: ${nextProfile.name}`}
            className="hidden sm:block absolute left-1/2 top-1/2 z-10 h-[320px] w-[220px] overflow-hidden border border-[#3E3931] bg-[#22201C] text-left opacity-40 transition-all duration-500 ease-out hover:opacity-75"
            style={{
              transform: 'translate(22%, -50%) translateZ(-120px) rotateY(-22deg) scale(0.84)',
            }}
          >
            {hasValidPhoto(nextProfile) ? (
              <img
                src={nextProfile.photoSrc}
                alt={nextProfile.name}
                referrerPolicy="no-referrer"
                onError={() =>
                  setFailedSrcs((prev) => ({ ...prev, [nextProfile.id]: true }))
                }
                style={{ objectPosition: nextProfile.objectPosition ?? '50% 28%' }}
                className="h-full w-full object-cover grayscale-[40%]"
              />
            ) : (
              <div className="flex h-full flex-col justify-end p-4 text-[#CFC8BA]">
                <span className="font-display text-xl font-semibold">{nextProfile.shortLabel}</span>
              </div>
            )}
          </button>
        )}

        {/* Active 3D Center Card — tap directly on it to flip */}
        <div
          role="button"
          tabIndex={0}
          aria-pressed={flipped}
          aria-label={
            flipped
              ? `Showing clipper specs for ${active.name}. Tap to show photo.`
              : `Showing ${active.name}. Tap to flip and see clipper specs.`
          }
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              setFlipped((prev) => !prev);
            }
          }}
          className="preserve-3d relative z-20 h-[355px] w-[285px] sm:h-[385px] sm:w-[310px] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#B5841F]"
          style={{
            transform: `rotateX(${rotateXTotal}deg) rotateY(${rotateYTotal}deg)`,
            transition: isDragging
              ? 'none'
              : 'transform 560ms cubic-bezier(0.16, 1, 0.3, 1)',
          }}
        >
          {/* Floating brass rim backing for subtle card thickness */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 border border-[#B5841F]/55"
            style={{ transform: 'translateZ(-10px)' }}
          />

          {/* FRONT FACE */}
          <div
            aria-hidden={flipped}
            className={`backface-hidden absolute inset-0 overflow-hidden border border-[#4A4338] bg-[#1E1C18] shadow-[0_32px_60px_-12px_rgba(0,0,0,0.68)] ${
              flipped ? 'pointer-events-none' : ''
            }`}
          >
            {hasValidPhoto(active) ? (
              <img
                src={active.photoSrc}
                alt={`${active.name} — ${active.aka}`}
                referrerPolicy="no-referrer"
                draggable={false}
                onError={() =>
                  setFailedSrcs((prev) => ({ ...prev, [active.id]: true }))
                }
                style={{ objectPosition: active.objectPosition ?? '50% 24%' }}
                className="h-full w-full select-none object-cover contrast-[1.06]"
              />
            ) : (
              <div className="flex h-full w-full flex-col justify-between bg-gradient-to-br from-[#23201B] via-[#171512] to-[#0D0C0A] p-7 text-[#F5F1E8]">
                <div className="flex items-center justify-between font-mono text-[10.5px] text-[#B5841F]">
                  <span>NIGERIA CLASSIC</span>
                  <span>{active.guardRange}</span>
                </div>
                <div className="flex flex-col items-start gap-4">
                  <Scissors className="h-8 w-8 text-[#B5841F]" aria-hidden="true" />
                  <h4 className="font-display text-4xl font-bold leading-[1.02] tracking-tight text-white">
                    {active.name}
                  </h4>
                  <p className="text-xs leading-relaxed text-[#CFC8BA]">
                    {active.aka}
                  </p>
                </div>
                <div className="h-px w-full bg-[#B5841F]/40" />
              </div>
            )}

            {/* Dynamic specular light reflection */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 transition-opacity duration-200"
              style={{
                opacity: glare.active ? 1 : 0.25,
                background: `radial-gradient(circle at ${glare.x}% ${glare.y}%, rgba(255,244,214,0.22), transparent 55%)`,
              }}
            />

            {/* Measured contrast caption overlay */}
            {hasValidPhoto(active) && (
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 via-black/45 to-transparent px-5 pb-4 pt-16 text-white">
                <p className="font-mono text-[10px] tracking-[0.12em] text-[#B5841F]">
                  {active.isClientWork ? 'SELBOL REAL CUT' : active.aka.toUpperCase()}
                </p>
                <p className="mt-0.5 font-display text-2xl font-semibold leading-tight">
                  {active.name}
                </p>
              </div>
            )}

            {/* Elevated 3D brass guard label */}
            <div
              className="pointer-events-none absolute right-3 top-3 border border-[#B5841F]/70 bg-[#11100E]/85 px-2.5 py-1 font-mono text-[10px] text-[#F5F1E8] backdrop-blur-sm"
              style={{ transform: 'translateZ(26px)' }}
            >
              {active.guardRange}
            </div>
          </div>

          {/* BACK FACE (Obsidian Barber Spec Card) */}
          <div
            aria-hidden={!flipped}
            className={`backface-hidden absolute inset-0 flex flex-col justify-between border border-[#B5841F]/60 bg-[#11100E] p-6 text-[#F5F1E8] shadow-[0_32px_60px_-12px_rgba(0,0,0,0.75)] ${
              flipped ? '' : 'pointer-events-none'
            }`}
            style={{ transform: 'rotateY(180deg)' }}
          >
            <div>
              <p className="font-mono text-[10.5px] tracking-[0.12em] text-[#B5841F]">
                BARBER SPEC CARD
              </p>
              <h4 className="mt-1.5 font-display text-3xl font-semibold text-white">
                {active.name}
              </h4>
              <p className="text-xs text-[#A8A092]">{active.aka}</p>

              <div className="mt-5 divide-y divide-[#2B2823] border-y border-[#2B2823]">
                {active.zones.map((zone) => (
                  <div key={zone.label} className="py-2.5">
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="text-xs font-medium text-white">{zone.label}</span>
                      <span className="font-mono text-[11px] text-[#B5841F]">{zone.guard}</span>
                    </div>
                    <p className="mt-0.5 text-[11px] leading-snug text-[#A8A092]">
                      {zone.note}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex items-center justify-between text-[11px] font-mono text-[#CFC8BA]">
              <span>{active.chairTime}</span>
              <span>{active.maintenance}</span>
            </div>
          </div>
        </div>

        {/* Minimal bottom navigation arrows only (flip box removed) */}
        <div className="pointer-events-none absolute inset-x-5 bottom-4 z-30 flex items-center justify-between gap-3">
          <div className="pointer-events-auto flex items-center gap-1.5">
            <button
              type="button"
              data-stage-nav="true"
              onClick={() => onChangeIndex((activeIndex - 1 + count) % count)}
              aria-label="Previous haircut style"
              className="inline-flex h-9 w-9 items-center justify-center border border-white/25 bg-[#11100E]/80 text-white transition-colors hover:border-[#B5841F] hover:text-[#B5841F]"
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              data-stage-nav="true"
              onClick={() => onChangeIndex((activeIndex + 1) % count)}
              aria-label="Next haircut style"
              className="inline-flex h-9 w-9 items-center justify-center border border-white/25 bg-[#11100E]/80 text-white transition-colors hover:border-[#B5841F] hover:text-[#B5841F]"
            >
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
          <span className="font-mono text-[10.5px] text-[#A8A092]">
            {active.shortLabel}
          </span>
        </div>
      </div>
    </div>
  );
}
