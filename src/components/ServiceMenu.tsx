import { useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import {
  LOCATION_ZONES,
  SERVICES,
  formatNaira,
  type BarberService,
  type LocationZone,
  type ServiceCategory,
} from '../data/shop';

interface ServiceMenuProps {
  selectedZoneId: string;
  onSelectZone: (zoneId: string) => void;
  onSelectService: (serviceId: string) => void;
}

const CATEGORIES: { id: ServiceCategory; label: string }[] = [
  { id: 'all', label: 'All Services' },
  { id: 'haircuts', label: 'Haircuts' },
  { id: 'beard', label: 'Beard & Shave' },
  { id: 'packages', label: 'Full Visit' },
];

export function ServiceMenu({
  selectedZoneId,
  onSelectZone,
  onSelectService,
}: ServiceMenuProps) {
  const [activeCategory, setActiveCategory] = useState<ServiceCategory>('all');

  const activeZone: LocationZone =
    LOCATION_ZONES.find((z) => z.id === selectedZoneId) ?? LOCATION_ZONES[0];

  const featuredService = SERVICES.find((s) => s.featured);
  const filtered = SERVICES.filter((service) => {
    if (activeCategory === 'all') return !service.featured;
    return service.category === activeCategory;
  });

  const handleBookClick = (service: BarberService) => {
    onSelectService(service.id);
  };

  return (
    <section id="rates" className="border-t border-[#D8D0C0] bg-[#F5F1E8] py-14 lg:py-20">
      <div className="mx-auto max-w-[1200px] px-6 sm:px-8">
        <div className="flex flex-col gap-6 border-b border-[#D8D0C0] pb-8 md:flex-row md:items-end md:justify-between">
          <div className="max-w-xl">
            <p className="font-mono text-xs tracking-[0.12em] text-[#8E6614]">
              Rates & Coverage
            </p>
            <h2
              className="mt-2 font-display text-4xl font-semibold tracking-tight text-[#11100E] sm:text-[2.75rem]"
              style={{ textWrap: 'balance' }}
            >
              Base Rates + Location Fee
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#585247]">
              Pick your Langtang North area below to see your live door-to-door total before booking.
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Filter services"
            className="inline-flex w-fit flex-wrap items-center gap-1 border border-[#D8D0C0] bg-[#ECE6D9] p-1"
          >
            {CATEGORIES.map((tab) => {
              const isActive = activeCategory === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActiveCategory(tab.id)}
                  className={`whitespace-nowrap shrink-0 px-3.5 py-2 text-xs font-medium transition-colors duration-150 ${
                    isActive
                      ? 'bg-[#11100E] text-[#FFFFFF]'
                      : 'text-[#585247] hover:text-[#11100E]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start">
          {/* Hairline service ledger */}
          <div className="lg:col-span-7">
            <ul className="divide-y divide-[#D8D0C0] border-b border-[#D8D0C0]">
              {filtered.map((service) => {
                const liveTotal = service.basePrice + activeZone.travelFee;
                return (
                  <li
                    key={service.id}
                    className="flex flex-col gap-4 py-5 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="flex items-start gap-4">
                      <span className="mt-1 font-mono text-xs text-[#8E6614] tabular-nums shrink-0">
                        {service.number}.
                      </span>
                      <div className="space-y-1">
                        <h3 className="font-display text-2xl font-medium tracking-tight text-[#11100E]">
                          {service.name}
                        </h3>
                        <p className="max-w-md text-sm leading-relaxed text-[#585247]">
                          {service.description}
                        </p>
                        <p className="font-mono text-[11px] text-[#6E675A] tabular-nums">
                          Base {formatNaira(service.basePrice)} · {service.durationMin} min
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-5 pl-8 sm:shrink-0 sm:justify-end sm:pl-0">
                      <div className="text-left sm:text-right">
                        <div className="font-display text-2xl font-semibold text-[#11100E] tabular-nums">
                          {formatNaira(liveTotal)}
                        </div>
                        <div className="text-[11px] text-[#585247]">
                          {activeZone.travelFee === 0
                            ? 'Town Center'
                            : `incl. ${formatNaira(activeZone.travelFee)} trip`}
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleBookClick(service)}
                        className="inline-flex min-h-[40px] items-center gap-1 whitespace-nowrap shrink-0 border border-[#11100E] px-3.5 py-2 text-xs font-medium text-[#11100E] transition-colors hover:bg-[#11100E] hover:text-[#FFFFFF]"
                      >
                        Book
                        <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>

          {/* Right column: Langtang North Zone Selector + Featured Package */}
          <div id="zones" className="space-y-6 lg:col-span-5">
            <div className="border border-[#D8D0C0] bg-[#FBF9F4] p-6 sm:p-7">
              <div className="flex items-baseline justify-between border-b border-[#D8D0C0] pb-3">
                <h3 className="font-display text-2xl font-semibold text-[#11100E]">
                  Langtang North Zones
                </h3>
                <span className="font-mono text-[11px] text-[#8E6614]">HOME ONLY</span>
              </div>
              <p className="mt-2.5 text-xs leading-relaxed text-[#585247]">
                Selbol travels strictly within Langtang North LGA. Tap your area to update all prices on the left:
              </p>

              <div className="mt-4 divide-y divide-[#E4DEC9] border-t border-[#E4DEC9]">
                {LOCATION_ZONES.map((zone) => {
                  const isSelected = zone.id === activeZone.id;
                  return (
                    <button
                      key={zone.id}
                      type="button"
                      onClick={() => onSelectZone(zone.id)}
                      className={`flex w-full items-center justify-between gap-3 py-3 text-left transition-colors ${
                        isSelected
                          ? 'text-[#11100E]'
                          : 'text-[#585247] hover:text-[#11100E]'
                      }`}
                    >
                      <div className="min-w-0">
                        <span
                          className={`block text-sm ${
                            isSelected ? 'font-semibold text-[#11100E]' : 'font-medium'
                          }`}
                        >
                          {isSelected ? '▸ ' : ''}
                          {zone.name}
                        </span>
                        <span className="block truncate text-[11px] text-[#6E675A]">
                          {zone.landmarks}
                        </span>
                      </div>
                      <span
                        className={`font-mono text-xs tabular-nums shrink-0 ${
                          isSelected ? 'font-medium text-[#8E6614]' : 'text-[#585247]'
                        }`}
                      >
                        {zone.travelFee === 0 ? 'Base' : `+${formatNaira(zone.travelFee)}`}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {featuredService && activeCategory === 'all' && (
              <aside className="bg-[#11100E] p-7 text-[#F5F1E8]">
                <div className="flex items-baseline justify-between">
                  <p className="font-mono text-[11px] tracking-[0.12em] text-[#B5841F]">
                    Full Visit Bundle
                  </p>
                  <span className="font-mono text-[11px] text-[#A8A092] tabular-nums">
                    {featuredService.durationMin} min
                  </span>
                </div>
                <h3 className="mt-2 font-display text-3xl font-semibold text-[#FFFFFF]">
                  {featuredService.name}
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-[#CFC8BA]">
                  {featuredService.description}
                </p>

                <div className="mt-6 flex items-baseline justify-between border-t border-[#2E2B26] pt-5">
                  <div>
                    <span className="block text-[11px] text-[#A8A092]">
                      Total for {activeZone.name}
                    </span>
                    <span className="font-display text-3xl font-semibold text-[#B5841F] tabular-nums">
                      {formatNaira(featuredService.basePrice + activeZone.travelFee)}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleBookClick(featuredService)}
                    className="inline-flex min-h-[42px] items-center gap-1.5 whitespace-nowrap bg-[#B5841F] px-5 py-2.5 text-xs font-semibold text-[#11100E] transition-colors hover:bg-[#CA9629]"
                  >
                    Book Bundle
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              </aside>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
