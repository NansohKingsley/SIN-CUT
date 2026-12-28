import { ArrowDownRight, MessageCircle, Phone } from 'lucide-react';
import {
  BARBER_AVATAR_SRC,
  BARBER_FOUNDER_SRC,
  BARBER_NAME,
  SERVICE_AREA,
  SHOP_NAME,
  TEL_HREF,
  WHATSAPP_DISPLAY,
  buildWhatsAppDirectUrl,
} from '../data/shop';

interface AboutSectionProps {
  onBookClick: () => void;
}

export function AboutSection({ onBookClick }: AboutSectionProps) {
  return (
    <section
      id="about"
      className="border-t border-[#26231D] bg-[#11100E] py-14 text-[#F5F1E8] lg:py-20"
    >
      <div className="mx-auto max-w-[1200px] px-6 sm:px-8">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-center lg:gap-12">
          {/* Left founder portrait */}
          <div className="lg:col-span-5">
            <div className="relative overflow-hidden border border-[#2E2B26] bg-[#1A1815]">
              <img
                src={BARBER_FOUNDER_SRC}
                alt={`${BARBER_NAME}, founder of ${SHOP_NAME} in ${SERVICE_AREA}`}
                referrerPolicy="no-referrer"
                className="aspect-[4/5] w-full object-cover object-[50%_30%] contrast-[1.03]"
              />
              <div className="flex items-center gap-3 border-t border-[#2E2B26] bg-[#0D0C0A] px-5 py-4">
                <img
                  src={BARBER_AVATAR_SRC}
                  alt={BARBER_NAME}
                  referrerPolicy="no-referrer"
                  className="h-12 w-12 shrink-0 rounded-full border border-[#B5841F]/60 object-cover"
                />
                <div className="min-w-0">
                  <p className="font-display text-lg font-semibold leading-tight text-white">
                    {BARBER_NAME}
                  </p>
                  <p className="text-xs text-[#A8A092]">
                    Founder &amp; Mobile Barber · {SHOP_NAME}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Right brand story & standards */}
          <div className="lg:col-span-7">
            <p className="font-mono text-xs tracking-[0.14em] text-[#B5841F]">
              About Us
            </p>
            <h2
              className="mt-2 font-display text-4xl font-semibold tracking-tight text-white sm:text-[2.75rem]"
              style={{ textWrap: 'balance' }}
            >
              Sharp Cuts, Brought Home to You.
            </h2>

            <div className="mt-5 max-w-xl space-y-4 text-sm leading-[1.7] text-[#CFC8BA] sm:text-base">
              <p>
                {SHOP_NAME} started with a simple goal in {SERVICE_AREA}: give clients a crisp, unhurried haircut right in their own home or compound without wasting time in a crowded barber shop.
              </p>
              <p>
                Whether you need a fresh skin fade, 360 waves, a beard lineup, or a gentle cut for the kids before school, {BARBER_NAME} arrives prepared with clean sanitized clippers, fresh blades, and transparent pricing matched clearly to your area.
              </p>
            </div>

            {/* Clean 3-column promise strip */}
            <div className="mt-8 grid grid-cols-1 gap-6 border-y border-[#2A2620] py-6 sm:grid-cols-3">
              <div>
                <p className="font-display text-lg font-semibold text-white">
                  Sanitized Every Visit
                </p>
                <p className="mt-1 text-xs leading-relaxed text-[#A8A092]">
                  Disinfected clippers, clean cape, and a brand-new razor blade for every client.
                </p>
              </div>
              <div>
                <p className="font-display text-lg font-semibold text-white">
                  Langtang North Only
                </p>
                <p className="mt-1 text-xs leading-relaxed text-[#A8A092]">
                  Focused strictly across town areas so Selbol arrives on time without rush.
                </p>
              </div>
              <div>
                <p className="font-display text-lg font-semibold text-white">
                  Mon – Sat Schedule
                </p>
                <p className="mt-1 text-xs leading-relaxed text-[#A8A092]">
                  Available six days a week from 8:00 AM. Closed every Sunday for rest.
                </p>
              </div>
            </div>

            {/* Action links */}
            <div className="mt-7 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={onBookClick}
                className="inline-flex min-h-[44px] items-center gap-2 whitespace-nowrap bg-[#B5841F] px-6 py-2.5 text-sm font-semibold text-[#0D0C0A] transition-colors hover:bg-[#CA9629]"
              >
                Book a Visit
                <ArrowDownRight className="h-4 w-4" aria-hidden="true" />
              </button>
              <a
                href={buildWhatsAppDirectUrl()}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[44px] items-center gap-2 whitespace-nowrap border border-[#3E3931] px-5 py-2.5 text-xs font-medium text-white transition-colors hover:border-[#B5841F] hover:text-[#B5841F]"
              >
                <MessageCircle className="h-4 w-4 text-[#B5841F]" aria-hidden="true" />
                Chat on WhatsApp
              </a>
              <a
                href={TEL_HREF}
                className="inline-flex items-center gap-1.5 whitespace-nowrap font-mono text-xs text-[#CFC8BA] transition-colors hover:text-[#B5841F]"
              >
                <Phone className="h-3.5 w-3.5 text-[#B5841F]" aria-hidden="true" />
                {WHATSAPP_DISPLAY}
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
