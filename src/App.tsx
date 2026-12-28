import { useEffect, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import { ArrowDownRight, Menu, MessageCircle, X } from 'lucide-react';
import { auth } from './firebase';
import {
  BARBER_NAME,
  LOCAL_RECEIPTS_KEY,
  LOGO_DARK_SRC,
  SERVICE_AREA,
  SHOP_NAME,
  TEL_HREF,
  WHATSAPP_DISPLAY,
  buildWhatsAppDirectUrl,
  type BookingRecord,
  type CutGuideProfile,
} from './data/shop';
import { WorkGallery } from './components/WorkGallery';
import { ServiceMenu } from './components/ServiceMenu';
import { CutGuideSection } from './components/CutGuideSection';
import { AboutSection } from './components/AboutSection';
import { BookingSection } from './components/BookingSection';
import { AdminBookingsModal } from './components/AdminBookingsModal';

function loadReceipts(): BookingRecord[] {
  try {
    const raw = window.localStorage.getItem(LOCAL_RECEIPTS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export default function App() {
  const [selectedServiceId, setSelectedServiceId] = useState<string>('skin-fade');
  const [selectedZoneId, setSelectedZoneId] = useState<string>('town-center');
  const [styleNotePreset, setStyleNotePreset] = useState<string>('');
  const [receipts, setReceipts] = useState<BookingRecord[]>(() => loadReceipts());

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [logoFailed, setLogoFailed] = useState(false);
  const [adminOpen, setAdminOpen] = useState(false);

  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);

  const heroHeadline = 'Fresh Fades Brought To Your Door.';
  const heroSubtitle = `Skip the queue. ${BARBER_NAME} cuts at your home or compound strictly within Langtang North, Monday through Saturday. Pricing updates clearly by your area.`;

  const prefersReducedMotion =
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const [typedCount, setTypedCount] = useState<number>(() =>
    prefersReducedMotion ? heroHeadline.length : 0,
  );
  const [typedSubCount, setTypedSubCount] = useState<number>(() =>
    prefersReducedMotion ? heroSubtitle.length : 0,
  );

  useEffect(() => {
    if (typedCount >= heroHeadline.length) return;
    const delay = typedCount === 0 ? 280 : heroHeadline[typedCount - 1] === ' ' ? 45 : 58;
    const timer = window.setTimeout(() => {
      setTypedCount((prev) => Math.min(prev + 1, heroHeadline.length));
    }, delay);
    return () => window.clearTimeout(timer);
  }, [typedCount, heroHeadline]);

  useEffect(() => {
    if (typedCount < heroHeadline.length) return;
    if (typedSubCount >= heroSubtitle.length) return;
    const delay =
      typedSubCount === 0 ? 220 : heroSubtitle[typedSubCount - 1] === ' ' ? 14 : 20;
    const timer = window.setTimeout(() => {
      setTypedSubCount((prev) => Math.min(prev + 1, heroSubtitle.length));
    }, delay);
    return () => window.clearTimeout(timer);
  }, [typedCount, heroHeadline.length, typedSubCount, heroSubtitle]);

  const headlineDone = typedCount >= heroHeadline.length;

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setAuthReady(true);
    });
    return unsub;
  }, []);

  useEffect(() => {
    try {
      window.localStorage.setItem(LOCAL_RECEIPTS_KEY, JSON.stringify(receipts.slice(0, 10)));
    } catch {
      // Ignore storage quota issues
    }
  }, [receipts]);

  const scrollToBooking = () => {
    const el = document.getElementById('book');
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleSelectService = (serviceId: string) => {
    setSelectedServiceId(serviceId);
    scrollToBooking();
  };

  const handleChooseStyle = (profile: CutGuideProfile) => {
    setSelectedServiceId(profile.linkedServiceId);
    setStyleNotePreset(`${profile.name} — ${profile.aka} (${profile.guardRange})`);
    scrollToBooking();
  };

  const handleReceiptSaved = (record: BookingRecord) => {
    setReceipts((prev) => [record, ...prev]);
  };

  return (
    <div className="min-h-screen bg-[#F5F1E8] text-[#11100E]">
      {/* Strict 3-zone sticky top bar blended into midnight black home canvas */}
      <header className="sticky top-0 z-40 border-b border-[#25221D] bg-[#0D0C0A]/95 backdrop-blur-sm">
        <div className="mx-auto flex h-16 max-w-[1200px] items-center justify-between gap-4 px-4 sm:px-6 lg:gap-8 lg:px-8">
          <a
            href="#top"
            className="font-display text-2xl font-bold tracking-[0.08em] text-[#FFFFFF] whitespace-nowrap shrink-0"
          >
            {SHOP_NAME.toUpperCase()}
          </a>

          <nav
            aria-label="Primary navigation"
            className="hidden items-center gap-6 text-sm font-medium text-[#CFC8BA] md:flex"
          >
            <a
              href="#work"
              className="whitespace-nowrap shrink-0 border-b border-transparent py-1 transition-colors hover:border-[#B5841F] hover:text-[#FFFFFF]"
            >
              Work
            </a>
            <a
              href="#guide"
              className="whitespace-nowrap shrink-0 border-b border-transparent py-1 transition-colors hover:border-[#B5841F] hover:text-[#FFFFFF]"
            >
              Styles
            </a>
            <a
              href="#rates"
              className="whitespace-nowrap shrink-0 border-b border-transparent py-1 transition-colors hover:border-[#B5841F] hover:text-[#FFFFFF]"
            >
              Rates
            </a>
            <a
              href="#about"
              className="whitespace-nowrap shrink-0 border-b border-transparent py-1 transition-colors hover:border-[#B5841F] hover:text-[#FFFFFF]"
            >
              About
            </a>
            <a
              href="#book"
              className="whitespace-nowrap shrink-0 border-b border-transparent py-1 transition-colors hover:border-[#B5841F] hover:text-[#FFFFFF]"
            >
              Book
            </a>
          </nav>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={scrollToBooking}
              className="inline-flex min-h-[40px] items-center justify-center whitespace-nowrap shrink-0 bg-[#B5841F] px-4 py-2 text-xs font-semibold tracking-wide text-[#0D0C0A] transition-colors hover:bg-[#CA9629]"
            >
              Book Home Cut
            </button>
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-expanded={mobileMenuOpen}
              aria-label="Toggle navigation menu"
              className="inline-flex h-10 w-10 items-center justify-center border border-[#38332B] text-[#FFFFFF] md:hidden"
            >
              {mobileMenuOpen ? (
                <X className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Menu className="h-4 w-4" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <nav
            aria-label="Mobile navigation"
            className="border-t border-[#25221D] bg-[#0D0C0A] px-6 py-4 md:hidden"
          >
            <div className="flex flex-col">
              {[
                { label: 'Work', href: '#work' },
                { label: 'Styles', href: '#guide' },
                { label: 'Rates', href: '#rates' },
                { label: 'About', href: '#about' },
                { label: 'Book', href: '#book' },
              ].map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className="py-2.5 text-sm font-medium text-[#F5F1E8] hover:text-[#B5841F]"
                >
                  {link.label}
                </a>
              ))}
            </div>
          </nav>
        )}
      </header>

      <main id="top">
        {/* Midnight Black Full-Bleed Centered Hero */}
        <section className="relative overflow-hidden bg-[#0D0C0A] text-[#F5F1E8]">
          {/* Subtle warm obsidian-brass spotlight */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                'radial-gradient(circle at 50% 34%, rgba(181, 132, 31, 0.2), rgba(13, 12, 10, 0) 56%), radial-gradient(ellipse at 50% 100%, rgba(181, 132, 31, 0.08), transparent 55%)',
            }}
          />

          <div className="relative mx-auto max-w-[1200px] px-6 pb-10 pt-8 text-center sm:px-10 lg:px-12 lg:pb-12 lg:pt-10">
            <p className="font-mono text-[11px] tracking-[0.16em] text-[#B5841F] sm:text-xs">
              {SERVICE_AREA.toUpperCase()} · HOME SERVICE ONLY
            </p>

            {/* Centered Sin Cut Logo blended straight onto midnight black background */}
            <div className="mx-auto mt-5 mb-5 flex justify-center">
              {logoFailed ? (
                <span className="font-display text-5xl font-bold tracking-[0.08em] text-[#FFFFFF]">
                  SIN <span className="text-[#B5841F]">CUT</span>
                </span>
              ) : (
                <img
                  src={LOGO_DARK_SRC}
                  alt="Sin Cut barbershop official black and gold crest logo"
                  referrerPolicy="no-referrer"
                  onError={() => setLogoFailed(true)}
                  className="h-auto w-[175px] select-none object-contain drop-shadow-[0_12px_28px_rgba(181,132,31,0.2)] sm:w-[220px]"
                />
              )}
            </div>

            {/* Standalone self-writing headline in Playfair Display italic */}
            <h1
              aria-label={heroHeadline}
              className="font-hero-serif relative mx-auto w-full max-w-3xl text-[clamp(2rem,4.2vw,3.4rem)] font-bold italic leading-[1.16] tracking-[0.005em] text-[#FFFFFF]"
              style={{ textWrap: 'balance' }}
            >
              {/* Invisible full text reserves exact height so nothing jumps while typing */}
              <span className="invisible select-none block" aria-hidden="true">
                {heroHeadline}
              </span>
              <span className="absolute inset-0 block" aria-hidden="true">
                {heroHeadline.slice(0, typedCount)}
                {!headlineDone && <span className="typewriter-cursor" />}
              </span>
            </h1>

            <p
              aria-label={heroSubtitle}
              className="relative mx-auto mt-4 max-w-lg text-sm leading-[1.65] text-[#CFC8BA] sm:text-base"
            >
              <span className="invisible select-none block" aria-hidden="true">
                {heroSubtitle}
              </span>
              <span className="absolute inset-0 block" aria-hidden="true">
                {heroSubtitle.slice(0, typedSubCount)}
                {headlineDone && <span className="typewriter-cursor-sm" />}
              </span>
            </p>

            <div className="mt-7 flex flex-wrap items-center justify-center gap-6">
              <button
                type="button"
                onClick={scrollToBooking}
                className="inline-flex min-h-[46px] items-center justify-center gap-2 whitespace-nowrap bg-[#B5841F] px-7 py-2.5 text-sm font-semibold text-[#0D0C0A] transition-colors hover:bg-[#CA9629]"
              >
                Book Your Time Slot
                <ArrowDownRight className="h-4 w-4" aria-hidden="true" />
              </button>

              <a
                href={buildWhatsAppDirectUrl()}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 whitespace-nowrap border-b border-[#5E5649] py-1 text-sm font-medium text-[#FFFFFF] transition-colors hover:border-[#B5841F] hover:text-[#B5841F]"
              >
                <MessageCircle className="h-4 w-4 text-[#B5841F]" aria-hidden="true" />
                {WHATSAPP_DISPLAY}
              </a>
            </div>

            {/* Compact 4-column summary strip aligned with centered hero */}
            <div className="mx-auto mt-10 grid max-w-4xl grid-cols-2 border-y border-[#26231D] text-left lg:grid-cols-4">
              <div className="border-b border-r border-[#26231D] px-4 py-4 sm:px-5 lg:border-b-0">
                <p className="font-mono text-[10.5px] text-[#9E9688]">SERVICE MODE</p>
                <p className="mt-1 font-display text-xl font-semibold text-[#FFFFFF]">
                  Home Service
                </p>
                <p className="mt-0.5 text-xs text-[#A8A092]">No shop queue</p>
              </div>
              <div className="border-b border-[#26231D] px-4 py-4 sm:px-5 lg:border-b-0 lg:border-r">
                <p className="font-mono text-[10.5px] text-[#9E9688]">COVERAGE</p>
                <p className="mt-1 font-display text-xl font-semibold text-[#FFFFFF]">
                  Langtang North
                </p>
                <p className="mt-0.5 text-xs text-[#A8A092]">Town areas only</p>
              </div>
              <div className="border-r border-[#26231D] px-4 py-4 sm:px-5">
                <p className="font-mono text-[10.5px] text-[#9E9688]">OPEN DAYS</p>
                <p className="mt-1 font-display text-xl font-semibold text-[#FFFFFF]">
                  Mon – Sat
                </p>
                <p className="mt-0.5 text-xs text-[#A8A092]">Closed Sundays</p>
              </div>
              <div className="px-4 py-4 sm:px-5">
                <p className="font-mono text-[10.5px] text-[#9E9688]">PRICING</p>
                <p className="mt-1 font-display text-xl font-semibold text-[#B5841F] tabular-nums">
                  From ₦1,000
                </p>
                <p className="mt-0.5 text-xs text-[#A8A092]">Varies by area</p>
              </div>
            </div>
          </div>
        </section>

        {/* Real haircut moving reel */}
        <WorkGallery />

        {/* Interactive 3D Flip Style Guide (tap image to flip) */}
        <CutGuideSection
          selectedZoneId={selectedZoneId}
          onChooseStyle={handleChooseStyle}
        />

        {/* Rates & Langtang North Zone Transport Table (between Gallery/Styles and Booking) */}
        <ServiceMenu
          selectedZoneId={selectedZoneId}
          onSelectZone={setSelectedZoneId}
          onSelectService={handleSelectService}
        />

        {/* About Sin Cut & Selbol Nanbol */}
        <AboutSection onBookClick={scrollToBooking} />

        {/* Live Firestore Online Booking & Hours */}
        <BookingSection
          selectedServiceId={selectedServiceId}
          onServiceChange={setSelectedServiceId}
          selectedZoneId={selectedZoneId}
          onZoneChange={setSelectedZoneId}
          styleNotePreset={styleNotePreset}
          receipts={receipts}
          onReceiptSaved={handleReceiptSaved}
        />
      </main>

      {/* Quiet Obsidian Footer with discreet Barber Login */}
      <footer className="border-t border-[#2E2B26] bg-[#11100E] py-12 text-[#CFC8BA]">
        <div className="mx-auto flex max-w-[1200px] flex-col gap-8 px-6 sm:flex-row sm:items-end sm:justify-between lg:px-8">
          <div className="space-y-2">
            <p className="font-display text-2xl font-bold tracking-[0.06em] text-[#FFFFFF]">
              {SHOP_NAME.toUpperCase()}
            </p>
            <p className="text-xs text-[#A8A092]">
              {BARBER_NAME} · Home service across {SERVICE_AREA}
            </p>
            <a
              href={TEL_HREF}
              className="inline-block font-mono text-xs text-[#B5841F] hover:underline"
            >
              {WHATSAPP_DISPLAY}
            </a>
          </div>

          <div className="flex flex-wrap items-center gap-6 text-xs">
            <a href="#work" className="whitespace-nowrap hover:text-[#B5841F]">
              Work
            </a>
            <a href="#guide" className="whitespace-nowrap hover:text-[#B5841F]">
              Styles
            </a>
            <a href="#rates" className="whitespace-nowrap hover:text-[#B5841F]">
              Rates
            </a>
            <a href="#about" className="whitespace-nowrap hover:text-[#B5841F]">
              About
            </a>
            <a href="#book" className="whitespace-nowrap hover:text-[#B5841F]">
              Book
            </a>
            <button
              type="button"
              onClick={() => setAdminOpen(true)}
              className="whitespace-nowrap border-l border-[#3A3630] pl-6 text-[#A8A092] transition-colors hover:text-[#FFFFFF]"
            >
              Barber Login
            </button>
          </div>
        </div>
      </footer>

      <AdminBookingsModal
        open={adminOpen}
        onClose={() => setAdminOpen(false)}
        user={user}
        authReady={authReady}
      />
    </div>
  );
}
