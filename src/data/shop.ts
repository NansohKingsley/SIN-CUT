export type ServiceCategory = 'all' | 'haircuts' | 'beard' | 'packages';
export type BookingStatus = 'pending' | 'confirmed' | 'completed' | 'cancelled';

export interface BarberService {
  id: string;
  number: string;
  name: string;
  category: Exclude<ServiceCategory, 'all'>;
  durationMin: number;
  basePrice: number; // NGN
  description: string;
  detail: string;
  featured?: boolean;
}

export interface LocationZone {
  id: string;
  name: string;
  landmarks: string;
  travelFee: number; // NGN
  note?: string;
}

export interface WorkPhoto {
  id: string;
  src: string;
  title: string;
  angle: string;
  objectPosition: string;
  alt: string;
}

export type NigerianStyleCategory =
  | 'all'
  | 'modern'
  | 'fades'
  | 'waves'
  | 'afro'
  | 'classic';

export interface CutGuideProfile {
  id: string;
  name: string;
  aka: string; // Local Nigerian salon name
  shortLabel: string;
  styleCategory: Exclude<NigerianStyleCategory, 'all'>;
  linkedServiceId: string;
  guardRange: string;
  maintenance: string;
  chairTime: string;
  bestFor: string;
  summary: string;
  photoSrc?: string;
  objectPosition?: string;
  isClientWork?: boolean;
  zones: {
    label: string;
    guard: string;
    note: string;
  }[];
}

export interface ShopHoursRow {
  day: string;
  weekdayIndex: number; // 0 = Sun, 1 = Mon ... 6 = Sat
  open: string;
  close: string;
  closed?: boolean;
}

export interface BookingRecord {
  id: string; // YYYY-MM-DD_HHMM
  reference: string;
  serviceId: string;
  serviceName: string;
  zoneId: string;
  zoneName: string;
  basePrice: number;
  travelFee: number;
  totalPrice: number;
  durationMin: number;
  date: string; // YYYY-MM-DD
  time: string; // HH:MM
  customerName: string;
  customerPhone: string;
  addressDetails: string;
  styleNote: string;
  status: BookingStatus;
  createdAt?: string;
}

export const BARBER_NAME = 'Selbol Nanbol';
export const SHOP_NAME = 'Sin Cut';
export const SERVICE_AREA = 'Langtang North, Plateau State';
export const WHATSAPP_DISPLAY = '+234 916 007 0559';
export const WHATSAPP_DIGITS = '2349160070559';
export const TEL_HREF = 'tel:+2349160070559';

export const LOGO_TRANSPARENT_SRC = '/assets/sincut-logo-transparent.png';
export const LOGO_DARK_SRC = '/assets/sincut-logo-hd.png';
export const BARBER_AVATAR_SRC = '/assets/selbol-avatar.png?v=2';
export const BARBER_FOUNDER_SRC = '/assets/selbol-founder.jpg';

// Synced with firebase-blueprint.json & firestore.rules
export const FIELD_LIMITS = {
  referencePattern: /^SC-[0-9]{4,6}$/,
  datePattern: /^\d{4}-\d{2}-\d{2}$/,
  timePattern: /^\d{2}:\d{2}$/,
  slotIdPattern: /^\d{4}-\d{2}-\d{2}_\d{4}$/,
  nameMin: 2,
  nameMax: 80,
  phoneMin: 7,
  phoneMax: 24,
  addressMin: 3,
  addressMax: 220,
  styleNoteMax: 280,
} as const;

export const LOCAL_RECEIPTS_KEY = 'sin_cut_my_receipts_v2';

export const WORK_PHOTOS: WorkPhoto[] = [
  {
    id: 'front-square-clean',
    src: '/assets/aistudio/8d761f7d-2e67-4652-9e14-a66c6712f689_c7284064.jfif',
    title: 'Balanced Square Front',
    angle: 'Front view',
    objectPosition: '50% 42%',
    alt: 'Front portrait showing a sharp straight hairline and clean sides cut outdoors by Selbol Nanbol',
  },
  {
    id: 'razor-lineup-side',
    src: '/assets/aistudio/7d0ad49e-3bfc-40e3-ae71-78d6736e5f6f_d3f3b32b.jfif',
    title: 'Razor Lineup Finish',
    angle: 'Right profile',
    objectPosition: '50% 38%',
    alt: 'Side profile showing crisp square temple lineup and smooth low fade outdoors',
  },
  {
    id: 'outdoor-low-cut-smile',
    src: '/assets/aistudio/download__1__3b253fba.jfif',
    title: 'Crisp Outdoor Low Cut',
    angle: 'Front finish',
    objectPosition: '50% 50%',
    alt: 'Smiling client with a fresh even low cut and clean forehead edge finished by Sin Cut',
  },
  {
    id: 'low-temple-fade-close',
    src: '/assets/aistudio/b5b41e80-fc01-4941-8702-0993adc5ce95_632511c6.jfif',
    title: 'Low Temple Fade',
    angle: 'Close profile',
    objectPosition: '54% 40%',
    alt: 'Close side profile showcasing smooth low fade transition and crisp vertical bar',
  },
  {
    id: 'boys-smooth-fade',
    src: '/assets/aistudio/f6d3ed1c-b1de-4ac2-843d-e575219d5a17_6e0f3ca4.jfif',
    title: 'Boys Smooth Fade',
    angle: 'Kids home cut',
    objectPosition: '50% 40%',
    alt: 'Neat clean kids side fade and smooth rounded crown done at home by Selbol Nanbol',
  },
  {
    id: 'clean-back-nape',
    src: '/assets/aistudio/download_f821a087.jfif',
    title: 'Clean Back & Nape',
    angle: 'Back check',
    objectPosition: '50% 34%',
    alt: 'Rear view showing even rounded crown and neatly trimmed neckline finish',
  },
  {
    id: 'pre-lineup-blend',
    src: '/assets/aistudio/7f21c950-d1df-478a-b706-c6f31f618524_7c36b16a.jfif',
    title: 'Natural Side Blend',
    angle: 'Before razor edge',
    objectPosition: '50% 38%',
    alt: 'Side angle showing smooth natural clipper taper prior to final straight-razor lining',
  },
  {
    id: 'left-profile',
    src: '/assets/aistudio/image_e70723dc.png',
    title: 'Smooth Temple Fade',
    angle: 'Left profile',
    objectPosition: '33% 56%',
    alt: 'Left side profile showing smooth low-to-mid temple fade and sharp C-cup edge',
  },
  {
    id: 'right-profile',
    src: '/assets/aistudio/image_b2efdecf.png',
    title: 'Sharp Corner Edge',
    angle: 'Right 3/4 view',
    objectPosition: '46% 62%',
    alt: 'Right three-quarter angle showing clean hairline corner and blended side fade',
  },
  {
    id: 'crown-angle',
    src: '/assets/aistudio/image_5f70eb46.png',
    title: 'Even Crown Finish',
    angle: 'Elevated angle',
    objectPosition: '49% 64%',
    alt: 'Three-quarter elevated view of fresh short fade haircut done by Sin Cut',
  },
  {
    id: 'top-symmetry',
    src: '/assets/aistudio/image_7b188924.png',
    title: 'Razor Line Symmetry',
    angle: 'Top check',
    objectPosition: '50% 58%',
    alt: 'Top-down symmetry check showing straight forehead edge and clean vertical bars',
  },
];

export const LOCATION_ZONES: LocationZone[] = [
  {
    id: 'town-center',
    name: 'Langtang Town Center',
    landmarks: 'Central Market · Old Secretariat · Total Junction',
    travelFee: 0,
    note: 'Standard base price',
  },
  {
    id: 'gangnim-tudun-wada',
    name: 'Gangnim / Tudun Wada',
    landmarks: 'Gangnim · Tudun Wada · Sarkin Pawa area',
    travelFee: 500,
  },
  {
    id: 'gyangyang-lodge',
    name: 'Gyangyang / Lodge Area',
    landmarks: 'Gyangyang · Government Lodge · Police Barracks',
    travelFee: 700,
  },
  {
    id: 'kufai-bapkwai',
    name: 'Kufai / Bapkwai',
    landmarks: 'Kufai · Bapkwai · Garkawa Road axis',
    travelFee: 1000,
  },
  {
    id: 'other-langtang-north',
    name: 'Other Area (Langtang North)',
    landmarks: 'Strictly within Langtang North LGA',
    travelFee: 1000,
    note: 'Confirmed on WhatsApp',
  },
];

export const SERVICES: BarberService[] = [
  {
    id: 'skin-fade',
    number: '01',
    name: 'Skin Fade & Lineup',
    category: 'haircuts',
    durationMin: 40,
    basePrice: 3000,
    description: 'Clean zero-to-length fade blended tight around the head with a razor-sharp front line.',
    detail: 'Home visit · Foil finish · Clean neck line',
  },
  {
    id: 'taper-edge',
    number: '02',
    name: 'Taper & Edge-Up',
    category: 'haircuts',
    durationMin: 35,
    basePrice: 2500,
    description: 'Natural sides kept full while the temples and nape are blended clean and lined.',
    detail: 'Home visit · Temple taper · Crisp C-cups',
  },
  {
    id: 'classic-cut',
    number: '03',
    name: 'Classic Low Cut / Crop',
    category: 'haircuts',
    durationMin: 30,
    basePrice: 2000,
    description: 'Even clipper pass tailored to your preferred level with sharp forehead and side edges.',
    detail: 'Home visit · Even crown · Sharp hairline',
  },
  {
    id: 'beard-trim',
    number: '04',
    name: 'Beard Trim & Lineup',
    category: 'beard',
    durationMin: 20,
    basePrice: 1500,
    description: 'Balanced cheek and jaw shaping matched cleanly to your sideburns and chin.',
    detail: 'Home visit · Razor detail · Clean finish',
  },
  {
    id: 'lineup-only',
    number: '05',
    name: 'Express Shape-Up',
    category: 'beard',
    durationMin: 15,
    basePrice: 1000,
    description: 'Quick hairline, sideburn, and neck edge refresh between full cuts.',
    detail: 'Home visit · Trimmer & razor edge',
  },
  {
    id: 'hot-towel-shave',
    number: '06',
    name: 'Clean Shave & Care',
    category: 'beard',
    durationMin: 25,
    basePrice: 2000,
    description: 'Close smooth shave with soothing aftershave treatment for clean skin comfort.',
    detail: 'Home visit · Fresh blade · Aftershave balm',
  },
  {
    id: 'kids-cut',
    number: '07',
    name: 'Kids Home Cut',
    category: 'haircuts',
    durationMin: 25,
    basePrice: 1500,
    description: 'Patient, neat haircut done right at home with zero stress for young clients.',
    detail: 'Home visit · Gentle trim · Crisp edge',
  },
  {
    id: 'full-home-session',
    number: '08',
    name: 'Cut + Beard Full Visit',
    category: 'packages',
    durationMin: 55,
    basePrice: 4000,
    description: 'Complete home-service appointment combining any fade or low cut, full beard sculpt, razor lineup, and finishing spray.',
    detail: 'Any cut · Beard lineup · Full edge-up',
    featured: true,
  },
];

export const CUT_GUIDE: CutGuideProfile[] = [
  {
    id: 'wave-skin-fade',
    name: 'Wave Skin Fade',
    aka: 'Mid Drop Fade + Waves',
    shortLabel: 'Wave Fade',
    styleCategory: 'waves',
    linkedServiceId: 'skin-fade',
    guardRange: '#0 – #1.5',
    maintenance: 'Every 10–14 days',
    chairTime: '40 min',
    bestFor: 'Deep 360 waves & sharp C-cup profiles',
    summary: 'Seamless zero skin fade dropping smoothly behind the ear into brushed wave density with a crisp straight-razor lining.',
    photoSrc: '/assets/aistudio/image_ab30baa0.png',
    objectPosition: '50% 24%',
    zones: [
      { label: 'Wave Crown', guard: '#1.5–#2 w/ grain', note: 'Brushed flat with the wave pattern so definition stays deep.' },
      { label: 'Mid Drop Blend', guard: '#0.5 → #1', note: 'Tight shadow transition dropping smoothly behind the ear.' },
      { label: 'Skin & Lining', guard: '#0 Foil + Razor', note: 'Clean bare sides and sharp vertical temple bar.' },
    ],
  },
  {
    id: 'afro-sponge-taper',
    name: 'Afro Taper Fade',
    aka: 'Naija Sponge / Curls Taper',
    shortLabel: 'Afro Taper',
    styleCategory: 'afro',
    linkedServiceId: 'full-home-session',
    guardRange: '#0.5 – Afro Top',
    maintenance: 'Every 14–18 days',
    chairTime: '45 min',
    bestFor: 'Full curls, twist sponge & sculpted beards',
    summary: 'Thick textured afro curls on top balanced with clean low-tapered temples, crisp forehead corners, and a razor-lined beard.',
    photoSrc: '/assets/aistudio/image_51e8c3db.png',
    objectPosition: '50% 24%',
    zones: [
      { label: 'Top Volume', guard: 'Twist / Sponge', note: 'Full natural curls shaped evenly without flat spots.' },
      { label: 'Temple Taper', guard: '#0.5 → #1.5', note: 'Clean shadow fade around ears and nape.' },
      { label: 'Beard Blend', guard: 'Razor Sharp', note: 'Sideburns tapered seamlessly into cheek line.' },
    ],
  },
  {
    id: 'high-skin-cut',
    name: 'High Skin Cut & Beard',
    aka: 'Skin Cut (Odogwu Finish)',
    shortLabel: 'Skin Cut',
    styleCategory: 'fades',
    linkedServiceId: 'full-home-session',
    guardRange: '#0 – #1',
    maintenance: 'Every 7–12 days',
    chairTime: '45 min',
    bestFor: 'Bold high contrast & full beard framing',
    summary: 'Classic Nigerian high skin cut pushed clean around the sides with a tight short crown and sharp full-beard alignment.',
    photoSrc: '/assets/aistudio/image_70e5ef21.png',
    objectPosition: '50% 22%',
    zones: [
      { label: 'Short Crown', guard: '#1 Even', note: 'Crisp short uniform top with tight grain.' },
      { label: 'High Fade Line', guard: '#0 → #0.5', note: 'High clean blend with maximum side contrast.' },
      { label: 'Full Beard', guard: 'Straight Razor', note: 'Defined cheek drop and clean chin balance.' },
    ],
  },
  {
    id: '360-waves',
    name: '360 Waves Low Cut',
    aka: 'Classic Wave Low Cut',
    shortLabel: '360 Waves',
    styleCategory: 'waves',
    linkedServiceId: 'taper-edge',
    guardRange: '#1 – #1.5',
    maintenance: 'Every 12–16 days',
    chairTime: '35 min',
    bestFor: 'Events, weddings & neat everyday drip',
    summary: 'Sleek uniform wave length laid tight around the entire head with clean dark temples and a razor-crisp forehead edge.',
    photoSrc: '/assets/aistudio/image_9f898630.png',
    objectPosition: '50% 18%',
    zones: [
      { label: 'Wave Deck', guard: '#1.5 w/ grain', note: 'Cut strictly along the natural wave direction.' },
      { label: 'Temple Edge', guard: '#0.5 Low Taper', note: 'Dark clean frame above the ears and neck.' },
      { label: 'Front Carving', guard: 'Straight Razor', note: 'Balanced square corners matching brow line.' },
    ],
  },
  {
    id: 'naija-low-cut',
    name: 'Naija Low Cut',
    aka: 'Carver / Classic Low Cut',
    shortLabel: 'Low Cut',
    styleCategory: 'classic',
    linkedServiceId: 'classic-cut',
    guardRange: '#1 – #1.5',
    maintenance: 'Every 10–14 days',
    chairTime: '30 min',
    bestFor: 'Clean neat upkeep & Plateau heat',
    summary: 'The everyday Nigerian classic — fresh even clipper pass with crisp corners, clean neck, and sharp daylight finish done by Selbol.',
    photoSrc: '/assets/aistudio/download__1__3b253fba.jfif',
    objectPosition: '50% 48%',
    isClientWork: true,
    zones: [
      { label: 'Full Top', guard: '#1 or #1.5', note: 'Double-checked smooth from every angle.' },
      { label: 'Side Taper', guard: '#0.5 Soft', note: 'Tidy edge around ears and sideburns.' },
      { label: 'Hairline', guard: 'Razor Line', note: 'Symmetrical crisp front edge.' },
    ],
  },
  {
    id: 'punk-burst',
    name: 'Naija Punk / Burst Fade',
    aka: 'Punk Cut (Side Shave)',
    shortLabel: 'Punk',
    styleCategory: 'fades',
    linkedServiceId: 'skin-fade',
    guardRange: '#0 – #2+',
    maintenance: 'Every 10–14 days',
    chairTime: '40 min',
    bestFor: 'Youth style, curls & expressive volume',
    summary: 'High energy tapered ridge fanning tightly around the ears while keeping strong hair height down the center crown and back.',
    photoSrc: '/assets/aistudio/image_e70723dc.png',
    objectPosition: '33% 56%',
    isClientWork: true,
    zones: [
      { label: 'Center Ridge', guard: 'Full Height', note: 'Bold silhouette from forehead down to nape.' },
      { label: 'Ear Arc', guard: '#0.5 → #1.5', note: 'Burst fade curving tightly behind the ear.' },
      { label: 'Lower Side', guard: '#0 Zero', note: 'Clean bare finish around temple and ears.' },
    ],
  },
  {
    id: 'round-cut',
    name: 'Round Cut',
    aka: 'Bushy / Box Low Cut',
    shortLabel: 'Round Cut',
    styleCategory: 'classic',
    linkedServiceId: 'classic-cut',
    guardRange: '#1.5 – #2.5',
    maintenance: 'Every 14–21 days',
    chairTime: '30 min',
    bestFor: 'Full natural shape & minimal fading',
    summary: 'Full evenly rounded Nigerian haircut keeping natural dark thickness across the entire head with clean trimmed edges.',
    photoSrc: '/assets/aistudio/image_b2efdecf.png',
    objectPosition: '46% 62%',
    isClientWork: true,
    zones: [
      { label: 'Whole Head', guard: '#2 Even', note: 'Rounded contour checked for symmetry.' },
      { label: 'Back Neck', guard: '#0.5 Taper', note: 'Neatly curved neckline finish.' },
      { label: 'Edges', guard: 'Crisp Trim', note: 'Natural clean C-cups and forehead.' },
    ],
  },
  {
    id: 'goro-bald',
    name: 'Goron (Total Skin)',
    aka: 'Kpa / Clean Bald Shave',
    shortLabel: 'Goron / Bald',
    styleCategory: 'classic',
    linkedServiceId: 'hot-towel-shave',
    guardRange: 'Zero / Blade',
    maintenance: 'Every 7–10 days',
    chairTime: '25 min',
    bestFor: 'Ultra-fresh cool finish & sharp beard',
    summary: 'Smooth clean scalp shave with zero clipper or fresh razor blade, soothing aftershave treatment, and optional beard sculpt.',
    zones: [
      { label: 'Scalp Finish', guard: 'Zero / Foil', note: 'Smooth close pass with zero bumps.' },
      { label: 'Soothing Care', guard: 'Aftershave', note: 'Calming balm applied right after.' },
      { label: 'Beard Contrast', guard: 'Optional Trim', note: 'Pairs sharp with a clean jaw line.' },
    ],
  },
  {
    id: 'sponge-high-top',
    name: 'Sponge High Top',
    aka: 'Afro Twist / High Top',
    shortLabel: 'High Top',
    styleCategory: 'afro',
    linkedServiceId: 'skin-fade',
    guardRange: '#0 – Tall Top',
    maintenance: 'Every 12–16 days',
    chairTime: '45 min',
    bestFor: 'Campus look & tall coiled texture',
    summary: 'Tall sponged afro coils on top elevated by crisp straight vertical sides and a sharp drop fade around the ears.',
    zones: [
      { label: 'Top Coils', guard: 'Sponge + Pick', note: 'Defined twist texture evenly balanced.' },
      { label: 'High Sides', guard: '#0 → #1', note: 'Sharp flat-wall taper up to the ridge.' },
      { label: 'Lineup', guard: 'Straight Razor', note: 'Boxed front edge and clean temple line.' },
    ],
  },
  {
    id: 'blacking-carving',
    name: 'Carving & Blacking',
    aka: 'Dye + Razor Lining',
    shortLabel: 'Carving',
    styleCategory: 'fades',
    linkedServiceId: 'lineup-only',
    guardRange: 'Edge & Dye',
    maintenance: 'Every 5–7 days',
    chairTime: '20 min',
    bestFor: 'Weddings, Sundays & fresh photo days',
    summary: 'Dark semi-permanent hairline enhancement paired with razor-sharp carving so your cut looks camera-ready right after.',
    zones: [
      { label: 'Hairline', guard: 'Sharp Edge', note: 'Measured straight across the forehead.' },
      { label: 'Enhancement', guard: 'Light Dye', note: 'Natural dark fill with zero runny edges.' },
      { label: 'Beard Line', guard: 'Matching Edge', note: 'Clean crisp finish along cheek and chin.' },
    ],
  },
  {
    id: 'odogwu-taper-beard',
    name: 'Odogwu Taper & Beard',
    aka: 'Low Taper + Full Beard',
    shortLabel: 'Odogwu',
    styleCategory: 'afro',
    linkedServiceId: 'full-home-session',
    guardRange: '#0.5 – #2',
    maintenance: 'Every 10–14 days',
    chairTime: '55 min',
    bestFor: 'Sharp executives & full beard owners',
    summary: 'Signature complete home visit pairing a clean low taper fade with dense contoured beard carving and razor cheek lines.',
    photoSrc: '/assets/aistudio/image_70e5ef21.png',
    objectPosition: '50% 42%',
    zones: [
      { label: 'Top & Fade', guard: '#1.5 → #0.5', note: 'Neat temple fade matching face shape.' },
      { label: 'Beard Shape', guard: 'Full Taper', note: 'Thicker chin fading into clean cheeks.' },
      { label: 'Razor Finish', guard: 'Full Detail', note: 'Crisp moustache, neck & temple edge.' },
    ],
  },
  {
    id: 'boys-school-cut',
    name: 'Boys Clean Low Cut',
    aka: 'Small Boy / School Cut',
    shortLabel: 'Boys Cut',
    styleCategory: 'classic',
    linkedServiceId: 'kids-cut',
    guardRange: '#0.5 – #1',
    maintenance: 'Every 14 days',
    chairTime: '25 min',
    bestFor: 'School-ready neat finish at home',
    summary: 'Gentle, quick, and clean home-service cut for boys — neat low trim, tidy back neck, and zero salon tears.',
    photoSrc: '/assets/aistudio/f6d3ed1c-b1de-4ac2-843d-e575219d5a17_6e0f3ca4.jfif',
    objectPosition: '50% 40%',
    isClientWork: true,
    zones: [
      { label: 'All Around', guard: '#1 Even', note: 'School-approved neat length.' },
      { label: 'Gentle Edge', guard: 'Soft Lineup', note: 'Clean trim safe for young skin.' },
      { label: 'Neck Finish', guard: 'Clipper Close', note: 'Tidy smooth edge at the back.' },
    ],
  },
  {
    id: 'textured-crop',
    name: 'Textured Crop',
    aka: 'Short Choppy Crop',
    shortLabel: 'Textured Crop',
    styleCategory: 'modern',
    linkedServiceId: 'classic-cut',
    guardRange: '#1 – Choppy Top',
    maintenance: 'Every 14–21 days',
    chairTime: '35 min',
    bestFor: 'Effortless daily movement & low styling',
    summary: 'Short, choppy top work that adds movement without much fuss.',
    zones: [
      { label: 'Top Texture', guard: 'Point-cut', note: 'Choppy shear layers for natural lift.' },
      { label: 'Sides', guard: '#0.5 → #1.5', note: 'Neat tapered blend hugging the head.' },
      { label: 'Finish', guard: 'Matte Clay', note: 'Light finger-style with zero heavy grease.' },
    ],
  },
  {
    id: 'buzz-low-fade',
    name: 'Buzz Cut with Low Fade',
    aka: 'Clean Low-Fade Buzz',
    shortLabel: 'Buzz Fade',
    styleCategory: 'modern',
    linkedServiceId: 'taper-edge',
    guardRange: '#0.5 – #2',
    maintenance: 'Every 10–14 days',
    chairTime: '30 min',
    bestFor: 'Ultra-low maintenance & warm weather',
    summary: 'Ultra-low maintenance with a clean taper around the ears and neckline.',
    photoSrc: '/assets/aistudio/image_7daa4510.png',
    objectPosition: '50% 60%',
    isClientWork: true,
    zones: [
      { label: 'Even Top', guard: '#1.5–#2 Pass', note: 'Crisp uniform buzz from front to crown.' },
      { label: 'Ear & Neck', guard: '#0.5 Taper', note: 'Clean low fade curving neatly at the nape.' },
      { label: 'Hairline', guard: 'Razor Edge', note: 'Straight balanced corners.' },
    ],
  },
  {
    id: 'textured-quiff',
    name: 'Textured Quiff',
    aka: 'Swept-Up Volume Cut',
    shortLabel: 'Textured Quiff',
    styleCategory: 'modern',
    linkedServiceId: 'taper-edge',
    guardRange: 'Medium Top',
    maintenance: 'Every 18–24 days',
    chairTime: '40 min',
    bestFor: 'Smart casual & natural lift',
    summary: 'Volume swept up and back using flexible clay or paste rather than stiff shine.',
    zones: [
      { label: 'Front Lift', guard: 'Scissor Layered', note: 'Swept upward with soft natural flow.' },
      { label: 'Sides', guard: '#1 → #2 Taper', note: 'Clean sides that frame the top height.' },
      { label: 'Styling', guard: 'Matte Paste', note: 'Flexible hold with zero wet stiffness.' },
    ],
  },
  {
    id: 'french-crop',
    name: 'French Crop',
    aka: 'Forward-Fringe Crop',
    shortLabel: 'French Crop',
    styleCategory: 'modern',
    linkedServiceId: 'skin-fade',
    guardRange: '#0.5 – Fringe',
    maintenance: 'Every 14–18 days',
    chairTime: '35 min',
    bestFor: 'Defined forehead & neat sides',
    summary: 'Neat sides paired with a short, forward-pushed fringe.',
    zones: [
      { label: 'Fringe', guard: 'Short Blunt', note: 'Brushed forward cleanly across forehead.' },
      { label: 'Sides & Back', guard: '#0.5 → #1.5', note: 'Tight balanced fade around the head.' },
      { label: 'Crown', guard: 'Textured', note: 'Slight choppy thickness for shape.' },
    ],
  },
  {
    id: 'low-taper-mullet',
    name: 'Low Taper Fade (Soft Mullet)',
    aka: 'Subtle Edge / Soft Mullet',
    shortLabel: 'Soft Mullet',
    styleCategory: 'modern',
    linkedServiceId: 'taper-edge',
    guardRange: '#0.5 – Long Back',
    maintenance: 'Every 14–21 days',
    chairTime: '40 min',
    bestFor: 'Subtle blending & optional back length',
    summary: 'Subtle blending at the edges, optionally left longer in the back.',
    zones: [
      { label: 'Temple Edge', guard: '#0.5 Taper', note: 'Soft clean blend around ears and sideburns.' },
      { label: 'Back Section', guard: 'Optional Length', note: 'Kept slightly fuller down the nape.' },
      { label: 'Top Flow', guard: 'Scissor Trim', note: 'Balanced naturally front to back.' },
    ],
  },
  {
    id: 'slick-back',
    name: 'Slick Back',
    aka: 'Tailored Swept-Back Cut',
    shortLabel: 'Slick Back',
    styleCategory: 'modern',
    linkedServiceId: 'classic-cut',
    guardRange: 'Medium / Long',
    maintenance: 'Every 21–28 days',
    chairTime: '40 min',
    bestFor: 'Work, formal events & tailored style',
    summary: 'Smooth, tailored, and easy to dress up for work or events.',
    zones: [
      { label: 'Top Length', guard: 'Layered Back', note: 'Even directional length combed smoothly back.' },
      { label: 'Sides', guard: '#1.5 → Taper', note: 'Neat silhouette hugging above the ears.' },
      { label: 'Finish', guard: 'Light Cream', note: 'Clean shine without stiff buildup.' },
    ],
  },
  {
    id: 'side-part-volume',
    name: 'Side Part with Volume',
    aka: 'Modern Ivy League',
    shortLabel: 'Side Part',
    styleCategory: 'modern',
    linkedServiceId: 'classic-cut',
    guardRange: 'Classic Scissor',
    maintenance: 'Every 18–24 days',
    chairTime: '35 min',
    bestFor: 'Office, sharp smart wear & classic lines',
    summary: 'A modern update on the classic part or Ivy League cut.',
    zones: [
      { label: 'Part Line', guard: 'Clean Section', note: 'Natural or lightly edged side parting.' },
      { label: 'Front Volume', guard: 'Scissor Taper', note: 'Controlled height sweeping off the part.' },
      { label: 'Sides', guard: '#1.5 → #3', note: 'Crisp neat ears and squared neckline.' },
    ],
  },
  {
    id: 'textured-wolf-cut',
    name: 'Textured Wolf Cut',
    aka: 'Layered Shaggy Cut',
    shortLabel: 'Wolf Cut',
    styleCategory: 'modern',
    linkedServiceId: 'classic-cut',
    guardRange: 'Shaggy Layers',
    maintenance: 'Every 28–35 days',
    chairTime: '45 min',
    bestFor: 'Wavy or curly natural volume',
    summary: 'Layered, shaggy volume that works especially well on wavy or curly hair.',
    zones: [
      { label: 'Crown Layers', guard: 'Choppy Short', note: 'Adds airy lift and playful texture.' },
      { label: 'Length & Back', guard: 'Soft Taper', note: 'Feathered movement around nape.' },
      { label: 'Face Frame', guard: 'Blended Ends', note: 'Shapes cheeks and jawline naturally.' },
    ],
  },
  {
    id: 'curtain-fringe',
    name: 'Curtain Fringe (Middle Part)',
    aka: 'Middle Part Flow',
    shortLabel: 'Curtain Fringe',
    styleCategory: 'modern',
    linkedServiceId: 'classic-cut',
    guardRange: 'Medium / Long',
    maintenance: 'Every 24–30 days',
    chairTime: '40 min',
    bestFor: 'Face-framing medium to longer hair',
    summary: 'Face-framing lengths that suit medium to longer hair.',
    zones: [
      { label: 'Center Part', guard: 'Balanced Split', note: 'Falls evenly to left and right sides.' },
      { label: 'Cheek Frame', guard: 'Long Layers', note: 'Tapered ends softening the front line.' },
      { label: 'Back & Neck', guard: 'Clean Trim', note: 'Kept tidy while preserving flow.' },
    ],
  },
  {
    id: 'burst-drop-fade',
    name: 'Burst Fade / Drop Fade',
    aka: 'Curved Ear Fade',
    shortLabel: 'Burst / Drop',
    styleCategory: 'modern',
    linkedServiceId: 'skin-fade',
    guardRange: '#0 – #2',
    maintenance: 'Every 10–14 days',
    chairTime: '40 min',
    bestFor: 'Curls, crops & short spikes',
    summary: 'Curved fading around the ear that pairs well with curls, crops, or short spikes.',
    photoSrc: '/assets/aistudio/image_ab30baa0.png',
    objectPosition: '50% 24%',
    zones: [
      { label: 'Ear Arc', guard: '#0.5 → #1.5', note: 'Smooth radial drop hugging the ear curve.' },
      { label: 'Top Pair', guard: 'Curls / Crop', note: 'Full texture kept above the fade line.' },
      { label: 'Zero Edge', guard: '#0 Skin', note: 'Crisp clean temple and neckline.' },
    ],
  },
];

// Open EVERY DAY EXCEPT SUNDAY (Monday – Saturday)
export const SHOP_HOURS: ShopHoursRow[] = [
  { day: 'Monday', weekdayIndex: 1, open: '08:00', close: '19:30' },
  { day: 'Tuesday', weekdayIndex: 2, open: '08:00', close: '19:30' },
  { day: 'Wednesday', weekdayIndex: 3, open: '08:00', close: '19:30' },
  { day: 'Thursday', weekdayIndex: 4, open: '08:00', close: '19:30' },
  { day: 'Friday', weekdayIndex: 5, open: '08:00', close: '19:30' },
  { day: 'Saturday', weekdayIndex: 6, open: '08:00', close: '20:00' },
  { day: 'Sunday', weekdayIndex: 0, open: '', close: '', closed: true },
];

export const TIME_SLOTS_BY_WEEKDAY: Record<number, string[]> = {
  0: [], // Closed Sundays
  1: ['08:00', '09:00', '10:00', '11:00', '12:00', '13:30', '14:30', '15:30', '16:30', '17:30', '18:30'],
  2: ['08:00', '09:00', '10:00', '11:00', '12:00', '13:30', '14:30', '15:30', '16:30', '17:30', '18:30'],
  3: ['08:00', '09:00', '10:00', '11:00', '12:00', '13:30', '14:30', '15:30', '16:30', '17:30', '18:30'],
  4: ['08:00', '09:00', '10:00', '11:00', '12:00', '13:30', '14:30', '15:30', '16:30', '17:30', '18:30'],
  5: ['08:00', '09:00', '10:00', '11:00', '12:00', '13:30', '14:30', '15:30', '16:30', '17:30', '18:30'],
  6: ['08:00', '09:00', '10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00', '17:00', '18:00', '19:00'],
};

export function formatNaira(amount: number): string {
  return `₦${amount.toLocaleString('en-NG')}`;
}

export function buildSlotId(dateISO: string, time24: string): string {
  return `${dateISO}_${time24.replace(':', '')}`;
}

export function formatLocalDateISO(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function getNextOpenDateISO(): string {
  const candidate = new Date();
  if (candidate.getHours() >= 18) {
    candidate.setDate(candidate.getDate() + 1);
  }
  // Closed Sundays (0)
  while (candidate.getDay() === 0) {
    candidate.setDate(candidate.getDate() + 1);
  }
  return formatLocalDateISO(candidate);
}

export function getWeekdayFromISO(dateISO: string): number {
  const [y, m, d] = dateISO.split('-').map(Number);
  if (!y || !m || !d) return 1;
  return new Date(y, m - 1, d).getDay();
}

export function formatDisplayDate(dateISO: string): string {
  const [y, m, d] = dateISO.split('-').map(Number);
  if (!y || !m || !d) return dateISO;
  return new Date(y, m - 1, d).toLocaleDateString('en-NG', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function formatTime12h(time24: string): string {
  const [hStr, mStr] = time24.split(':');
  const h = Number(hStr);
  if (Number.isNaN(h)) return time24;
  const period = h >= 12 ? 'PM' : 'AM';
  const hour12 = h % 12 === 0 ? 12 : h % 12;
  return `${hour12}:${mStr} ${period}`;
}

export function generateBookingRef(): string {
  const code = Math.floor(1000 + Math.random() * 9000);
  return `SC-${code}`;
}

export function buildBookingSummaryText(record: BookingRecord): string {
  return [
    `${SHOP_NAME} Home-Service Booking (${record.reference})`,
    `Barber: ${BARBER_NAME}`,
    `Service: ${record.serviceName}`,
    `Area: ${record.zoneName} (Langtang North)`,
    `Address/Landmark: ${record.addressDetails}`,
    `Date: ${formatDisplayDate(record.date)}`,
    `Time: ${formatTime12h(record.time)}`,
    `Client: ${record.customerName} (${record.customerPhone})`,
    `Price: ${formatNaira(record.basePrice)} cut + ${formatNaira(record.travelFee)} transport = ${formatNaira(record.totalPrice)}`,
    record.styleNote ? `Style note: ${record.styleNote}` : null,
  ]
    .filter(Boolean)
    .join('\n');
}

export function buildWhatsAppBookingUrl(record: BookingRecord): string {
  const text = encodeURIComponent(buildBookingSummaryText(record));
  return `https://wa.me/${WHATSAPP_DIGITS}?text=${text}`;
}

export function buildWhatsAppDirectUrl(message?: string): string {
  const text = encodeURIComponent(
    message ?? `Hello Selbol, I want to book a home-service cut in Langtang North.`,
  );
  return `https://wa.me/${WHATSAPP_DIGITS}?text=${text}`;
}

export function normalizeClientPhoneWhatsApp(phone: string): string {
  const digits = phone.replace(/\D/g, '');
  if (digits.startsWith('234')) return digits;
  if (digits.startsWith('0') && digits.length === 11) return `234${digits.slice(1)}`;
  return digits;
}
