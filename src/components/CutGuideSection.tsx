import { useEffect, useMemo, useState } from 'react';
import { ArrowRight, ChevronLeft, ChevronRight, Scissors, X } from 'lucide-react';
import {
  CUT_GUIDE,
  LOCATION_ZONES,
  SERVICES,
  formatNaira,
  type CutGuideProfile,
  type NigerianStyleCategory,
} from '../data/shop';
import { StyleShowcase3D } from './StyleShowcase3D';

interface CutGuideSectionProps {
  selectedZoneId: string;
  onChooseStyle: (profile: CutGuideProfile) => void;
}

const STYLE_CATEGORIES: { id: NigerianStyleCategory; label: string }[] = [
  { id: 'all', label: 'All Styles (22)' },
  { id: 'modern', label: 'Modern Cuts (10)' },
  { id: 'waves', label: 'Waves' },
  { id: 'fades', label: 'Fades & Punk' },
  { id: 'afro', label: 'Afro & Beard' },
  { id: 'classic', label: 'Low Cut' },
];

export function CutGuideSection({ selectedZoneId, onChooseStyle }: CutGuideSectionProps) {
  const [category, setCategory] = useState<NigerianStyleCategory>('all');
  const [selectedId, setSelectedId] = useState<string>(CUT_GUIDE[0].id);
  const [previewId, setPreviewId] = useState<string | null>(null);
  const [failedPreviewIds, setFailedPreviewIds] = useState<Record<string, boolean>>({});

  const activeZone = useMemo(
    () => LOCATION_ZONES.find((z) => z.id === selectedZoneId) ?? LOCATION_ZONES[0],
    [selectedZoneId],
  );

  const visibleProfiles = useMemo(() => {
    if (category === 'all') return CUT_GUIDE;
    return CUT_GUIDE.filter((item) => item.styleCategory === category);
  }, [category]);

  const activeIndex = useMemo(() => {
    const idx = visibleProfiles.findIndex((p) => p.id === selectedId);
    return idx >= 0 ? idx : 0;
  }, [visibleProfiles, selectedId]);

  const activeProfile = visibleProfiles[activeIndex] ?? CUT_GUIDE[0];

  const previewIndex = useMemo(() => {
    if (!previewId) return -1;
    return visibleProfiles.findIndex((p) => p.id === previewId);
  }, [previewId, visibleProfiles]);

  const previewProfile = previewIndex >= 0 ? visibleProfiles[previewIndex] : null;

  const getPricingForStyle = (style: CutGuideProfile) => {
    const service =
      SERVICES.find((s) => s.id === style.linkedServiceId) ?? SERVICES[0];
    return {
      service,
      basePrice: service.basePrice,
      travelFee: activeZone.travelFee,
      totalPrice: service.basePrice + activeZone.travelFee,
    };
  };

  // Keyboard support inside the style preview modal
  useEffect(() => {
    if (!previewProfile || visibleProfiles.length === 0) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setPreviewId(null);
      } else if (e.key === 'ArrowRight') {
        const next = visibleProfiles[(previewIndex + 1) % visibleProfiles.length];
        if (next) {
          setPreviewId(next.id);
          setSelectedId(next.id);
        }
      } else if (e.key === 'ArrowLeft') {
        const prev =
          visibleProfiles[
            (previewIndex - 1 + visibleProfiles.length) % visibleProfiles.length
          ];
        if (prev) {
          setPreviewId(prev.id);
          setSelectedId(prev.id);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [previewProfile, previewIndex, visibleProfiles]);

  const handleCategoryChange = (next: NigerianStyleCategory) => {
    setCategory(next);
    setPreviewId(null);
    const list =
      next === 'all' ? CUT_GUIDE : CUT_GUIDE.filter((p) => p.styleCategory === next);
    if (list.length > 0 && !list.some((p) => p.id === selectedId)) {
      setSelectedId(list[0].id);
    }
  };

  const handleChangeIndex = (nextIndex: number) => {
    const target = visibleProfiles[nextIndex];
    if (target) setSelectedId(target.id);
  };

  const handleOpenPreview = (style: CutGuideProfile) => {
    setSelectedId(style.id);
    setPreviewId(style.id);
  };

  const handleStepPreview = (delta: number) => {
    if (visibleProfiles.length === 0 || previewIndex < 0) return;
    const target =
      visibleProfiles[
        (previewIndex + delta + visibleProfiles.length) % visibleProfiles.length
      ];
    if (target) {
      setPreviewId(target.id);
      setSelectedId(target.id);
    }
  };

  const previewPricing = previewProfile ? getPricingForStyle(previewProfile) : null;
  const activePricing = getPricingForStyle(activeProfile);

  return (
    <section id="guide" className="border-t border-[#D8D0C0] bg-[#ECE6D9]/55 py-14 lg:py-20">
      <div className="mx-auto max-w-[1200px] px-6 sm:px-8">
        <div className="flex flex-col items-start gap-5 border-b border-[#D8D0C0] pb-6">
          <div className="max-w-2xl">
            <p className="font-mono text-xs tracking-[0.12em] text-[#8E6614]">
              3D Nigerian Cut Guide
            </p>
            <h2
              className="mt-2 font-display text-4xl font-semibold tracking-tight text-[#11100E] sm:text-[2.75rem]"
              style={{ textWrap: 'balance' }}
            >
              Every Naija Style, Ready to Book
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#585247]">
              Cards flip automatically every 3.5 seconds to show clipper guard notes and cycle through styles. Hover to pause, tap the 3D image to flip anytime, or drag to tilt.
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Filter Nigerian haircut styles"
            className="inline-flex max-w-full flex-wrap items-center gap-1 border border-[#D8D0C0] bg-[#F5F1E8] p-1"
          >
            {STYLE_CATEGORIES.map((tab) => {
              const isActive = category === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => handleCategoryChange(tab.id)}
                  className={`min-h-[38px] whitespace-nowrap shrink-0 px-3.5 py-1.5 text-xs font-medium transition-colors ${
                    isActive
                      ? 'bg-[#11100E] text-white'
                      : 'text-[#585247] hover:text-[#11100E]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Full-width Interactive 3D Flip Stage */}
        <div className="mt-7">
          <StyleShowcase3D
            profiles={visibleProfiles}
            activeIndex={activeIndex}
            onChangeIndex={handleChangeIndex}
          />
          <div className="mt-5 flex flex-wrap items-center justify-between gap-4">
            <p className="text-sm text-[#585247]">
              <span className="font-display text-xl font-semibold text-[#11100E]">
                {activeProfile.name}
              </span>
              <span className="mx-2 text-[#8E6614]" aria-hidden="true">·</span>
              <span className="font-mono text-xs font-medium text-[#8E6614] tabular-nums">
                {formatNaira(activePricing.totalPrice)}
              </span>
              <span className="mx-2 text-[#D8D0C0]" aria-hidden="true">·</span>
              <span className="text-xs">{activeProfile.aka}</span>
            </p>
            <button
              type="button"
              onClick={() => onChooseStyle(activeProfile)}
              className="inline-flex min-h-[44px] items-center gap-2 whitespace-nowrap bg-[#11100E] px-6 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#B5841F] hover:text-[#11100E]"
            >
              Book {activeProfile.shortLabel}
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Complete Nigerian Cut Names Quick Directory */}
        <div className="mt-10 border-t border-[#D8D0C0] pt-6">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <p className="font-mono text-[11px] tracking-[0.12em] text-[#6E675A]">
              ALL NIGERIAN &amp; MODERN CUT NAMES ({visibleProfiles.length})
            </p>
            <p className="text-xs text-[#6E675A]">
              Tap any style to view image &amp; price ({activeZone.name})
            </p>
          </div>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
            {visibleProfiles.map((style) => {
              const isSelected = style.id === activeProfile.id;
              const pricing = getPricingForStyle(style);
              return (
                <button
                  key={style.id}
                  type="button"
                  onClick={() => handleOpenPreview(style)}
                  className={`flex min-h-[60px] flex-col items-start justify-between border px-3.5 py-2.5 text-left transition-colors ${
                    isSelected
                      ? 'border-[#11100E] bg-[#11100E] text-white'
                      : 'border-[#D8D0C0] bg-[#FBF9F4] text-[#11100E] hover:border-[#11100E]'
                  }`}
                >
                  <div className="flex w-full items-baseline justify-between gap-2">
                    <span className="font-display text-base font-medium leading-tight">
                      {style.name}
                    </span>
                    <span
                      className={`shrink-0 font-mono text-[11px] tabular-nums ${
                        isSelected ? 'text-[#B5841F]' : 'text-[#8E6614]'
                      }`}
                    >
                      {formatNaira(pricing.totalPrice)}
                    </span>
                  </div>
                  <span
                    className={`mt-1 text-[11px] ${
                      isSelected ? 'text-[#CFC8BA]' : 'text-[#6E675A]'
                    }`}
                  >
                    {style.aka}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Style Image & Price Preview Modal */}
      {previewProfile && previewPricing && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`${previewProfile.name} image and price`}
          onClick={() => setPreviewId(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 sm:p-6"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative grid w-full max-w-3xl grid-cols-1 overflow-hidden border border-[#38332B] bg-[#FBF9F4] shadow-2xl md:grid-cols-12"
          >
            <button
              type="button"
              onClick={() => setPreviewId(null)}
              aria-label="Close style preview"
              className="absolute right-3 top-3 z-20 inline-flex h-10 w-10 items-center justify-center border border-[#D8D0C0] bg-[#11100E]/90 text-white transition-colors hover:border-[#B5841F] hover:text-[#B5841F]"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>

            {/* Left: Style Photo / Obsidian Crest Fallback */}
            <div className="relative bg-[#11100E] md:col-span-6">
              {previewProfile.photoSrc && !failedPreviewIds[previewProfile.id] ? (
                <img
                  src={previewProfile.photoSrc}
                  alt={`${previewProfile.name} — ${previewProfile.aka}`}
                  referrerPolicy="no-referrer"
                  onError={() =>
                    setFailedPreviewIds((prev) => ({
                      ...prev,
                      [previewProfile.id]: true,
                    }))
                  }
                  style={{ objectPosition: previewProfile.objectPosition ?? '50% 28%' }}
                  className="aspect-[4/3] h-full w-full object-cover md:aspect-auto md:min-h-[420px]"
                />
              ) : (
                <div className="flex min-h-[260px] flex-col justify-between bg-gradient-to-br from-[#23201B] via-[#151310] to-[#0D0C0A] p-8 text-[#F5F1E8] md:h-full md:min-h-[420px]">
                  <span className="font-mono text-[10.5px] tracking-[0.14em] text-[#B5841F]">
                    {previewProfile.guardRange}
                  </span>
                  <div className="space-y-3 py-8">
                    <Scissors className="h-8 w-8 text-[#B5841F]" aria-hidden="true" />
                    <p className="font-display text-4xl font-bold leading-[1.02] text-white">
                      {previewProfile.name}
                    </p>
                    <p className="text-xs text-[#CFC8BA]">{previewProfile.aka}</p>
                  </div>
                  <p className="text-[11px] text-[#A8A092]">
                    Reference style cut to order by Selbol Nanbol
                  </p>
                </div>
              )}

              {previewProfile.isClientWork && (
                <span className="absolute bottom-3 left-3 bg-[#11100E]/85 px-2.5 py-1 font-mono text-[10px] tracking-[0.1em] text-[#B5841F]">
                  SELBOL REAL CUT
                </span>
              )}
            </div>

            {/* Right: Price, Summary, Clipper Specs & Book Button */}
            <div className="flex flex-col justify-between p-6 sm:p-7 md:col-span-6">
              <div>
                <p className="pr-10 font-mono text-[10.5px] tracking-[0.1em] text-[#8E6614]">
                  {previewProfile.aka.toUpperCase()} · {previewProfile.chairTime}
                </p>
                <h3 className="mt-1.5 pr-8 font-display text-3xl font-semibold leading-tight text-[#11100E]">
                  {previewProfile.name}
                </h3>

                {/* Prominent Naira Amount Block */}
                <div className="mt-4 border-y border-[#D8D0C0] py-3.5">
                  <p className="font-mono text-[10.5px] tracking-[0.1em] text-[#6E675A]">
                    PRICE FOR {activeZone.name.toUpperCase()}
                  </p>
                  <div className="mt-1 flex items-baseline gap-2">
                    <span className="font-display text-4xl font-semibold text-[#11100E] tabular-nums">
                      {formatNaira(previewPricing.totalPrice)}
                    </span>
                    <span className="font-mono text-[11px] text-[#6E675A] tabular-nums">
                      {previewPricing.travelFee === 0
                        ? '(Base rate)'
                        : `${formatNaira(previewPricing.basePrice)} cut + ${formatNaira(previewPricing.travelFee)} trip`}
                    </span>
                  </div>
                </div>

                <p className="mt-4 text-sm leading-relaxed text-[#585247]">
                  {previewProfile.summary}
                </p>

                <div className="mt-4 divide-y divide-[#E5DFD0] border-t border-[#E5DFD0]">
                  {previewProfile.zones.map((zone) => (
                    <div
                      key={zone.label}
                      className="flex items-baseline justify-between gap-3 py-2 text-xs"
                    >
                      <span className="font-medium text-[#11100E]">{zone.label}</span>
                      <span className="font-mono text-[#8E6614]">{zone.guard}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="mt-6 flex items-center justify-between gap-3">
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => handleStepPreview(-1)}
                    aria-label="Previous style"
                    className="inline-flex h-10 w-10 items-center justify-center border border-[#D8D0C0] bg-white text-[#11100E] transition-colors hover:border-[#11100E]"
                  >
                    <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleStepPreview(1)}
                    aria-label="Next style"
                    className="inline-flex h-10 w-10 items-center justify-center border border-[#D8D0C0] bg-white text-[#11100E] transition-colors hover:border-[#11100E]"
                  >
                    <ChevronRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    const target = previewProfile;
                    setPreviewId(null);
                    onChooseStyle(target);
                  }}
                  className="inline-flex min-h-[42px] items-center gap-2 whitespace-nowrap bg-[#11100E] px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#B5841F] hover:text-[#11100E]"
                >
                  Book Style
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
