import type {
  ArticleAuthor,
  ContentBlock,
  ContentCardItem,
  ExpertSummary,
  PollOption,
} from '@negaresh/patterns';
import type { FooterGroupData, FooterLinkData } from '@negaresh/react';

export type ArticlePollState = 'open' | 'voted';

/**
 * Deterministic inline SVG editorial illustration generator (zero external network requests).
 * Uses calm sand/teal/slate tones aligned with the NDS company theme (D-77, D-85).
 */
function buildEditorialSvg(options: {
  title: string;
  subtitle: string;
  badge: string;
  variant: 'hero' | 'spectrum' | 'family' | 'ethics' | 'adolescent' | 'brief';
}): string {
  const palettes = {
    hero: {
      bg: '#EFF4F3',
      card: '#FFFFFF',
      border: '#C8DAD8',
      accent: '#1D6B66',
      secondary: '#2B5B78',
      muted: '#4C6260',
      soft: '#DDECE9',
    },
    spectrum: {
      bg: '#F4F1EB',
      card: '#FFFFFF',
      border: '#DDD5C7',
      accent: '#1D6B66',
      secondary: '#6B5A3E',
      muted: '#5D544A',
      soft: '#EAE3D6',
    },
    family: {
      bg: '#EDF2F5',
      card: '#FFFFFF',
      border: '#CBD6DF',
      accent: '#235375',
      secondary: '#1D6B66',
      muted: '#4D6072',
      soft: '#DFEAEE',
    },
    ethics: {
      bg: '#F2F0EC',
      card: '#FFFFFF',
      border: '#D8D1C5',
      accent: '#1D6B66',
      secondary: '#4B5B68',
      muted: '#59524A',
      soft: '#E4E0D8',
    },
    adolescent: {
      bg: '#EEF4F2',
      card: '#FFFFFF',
      border: '#C7D8D4',
      accent: '#1D6B66',
      secondary: '#37677D',
      muted: '#4C625F',
      soft: '#DCEAE6',
    },
    brief: {
      bg: '#F3EFE8',
      card: '#FFFFFF',
      border: '#DAD1C1',
      accent: '#4F5A4F',
      secondary: '#1D6B66',
      muted: '#61584D',
      soft: '#E7E1D6',
    },
  } as const;

  const p = palettes[options.variant];

  const graphic =
    options.variant === 'hero'
      ? `
        <rect x="44" y="108" width="268" height="202" rx="14" fill="${p.card}" stroke="${p.border}" stroke-width="1.5"/>
        <rect x="64" y="128" width="112" height="10" rx="5" fill="${p.secondary}" opacity="0.8"/>
        <rect x="64" y="150" width="228" height="1.5" fill="${p.border}"/>
        <rect x="64" y="168" width="228" height="36" rx="8" fill="${p.soft}"/>
        <line x1="78" y1="186" x2="278" y2="186" stroke="${p.accent}" stroke-width="3" stroke-linecap="round"/>
        <circle cx="152" cy="186" r="6" fill="${p.accent}"/>
        <circle cx="234" cy="186" r="6" fill="${p.secondary}"/>
        <rect x="64" y="220" width="196" height="8" rx="4" fill="${p.soft}"/>
        <rect x="64" y="238" width="164" height="8" rx="4" fill="${p.soft}"/>
        <rect x="64" y="262" width="96" height="28" rx="14" fill="${p.soft}"/>
        <rect x="332" y="108" width="264" height="202" rx="14" fill="${p.card}" stroke="${p.accent}" stroke-width="1.8"/>
        <rect x="352" y="128" width="132" height="10" rx="5" fill="${p.accent}" opacity="0.9"/>
        <rect x="352" y="150" width="224" height="1.5" fill="${p.border}"/>
        <rect x="352" y="168" width="224" height="58" rx="10" fill="${p.soft}" opacity="0.75"/>
        <polyline points="372,212 418,196 464,186 510,192 556,178" fill="none" stroke="${p.accent}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
        <circle cx="372" cy="212" r="4.5" fill="${p.accent}"/>
        <circle cx="464" cy="186" r="4.5" fill="${p.accent}"/>
        <circle cx="556" cy="178" r="4.5" fill="${p.accent}"/>
        <rect x="352" y="242" width="204" height="8" rx="4" fill="${p.soft}"/>
        <rect x="352" y="260" width="176" height="8" rx="4" fill="${p.soft}"/>
        <rect x="352" y="278" width="132" height="8" rx="4" fill="${p.soft}"/>`
      : options.variant === 'spectrum'
        ? `
        <rect x="44" y="108" width="552" height="202" rx="14" fill="${p.card}" stroke="${p.border}" stroke-width="1.5"/>
        <rect x="72" y="140" width="150" height="44" rx="10" fill="${p.soft}"/>
        <rect x="246" y="140" width="150" height="44" rx="10" fill="${p.accent}" opacity="0.22"/>
        <rect x="420" y="140" width="148" height="44" rx="10" fill="${p.secondary}" opacity="0.22"/>
        <line x1="72" y1="218" x2="568" y2="218" stroke="${p.border}" stroke-width="2" stroke-dasharray="6 5"/>
        <rect x="116" y="206" width="212" height="24" rx="12" fill="${p.accent}" opacity="0.18" stroke="${p.accent}" stroke-width="1.5"/>
        <circle cx="222" cy="218" r="7" fill="${p.accent}"/>
        <rect x="72" y="254" width="164" height="10" rx="5" fill="${p.soft}"/>
        <rect x="256" y="254" width="148" height="10" rx="5" fill="${p.soft}"/>
        <rect x="424" y="254" width="144" height="10" rx="5" fill="${p.soft}"/>
        <rect x="72" y="276" width="240" height="8" rx="4" fill="${p.soft}"/>`
        : `
        <rect x="44" y="108" width="552" height="202" rx="14" fill="${p.card}" stroke="${p.border}" stroke-width="1.5"/>
        <rect x="72" y="136" width="160" height="12" rx="6" fill="${p.accent}" opacity="0.82"/>
        <rect x="72" y="164" width="496" height="1.5" fill="${p.border}"/>
        <rect x="72" y="184" width="232" height="96" rx="10" fill="${p.soft}" opacity="0.75"/>
        <rect x="328" y="184" width="240" height="12" rx="6" fill="${p.secondary}" opacity="0.5"/>
        <rect x="328" y="210" width="212" height="9" rx="4.5" fill="${p.soft}"/>
        <rect x="328" y="230" width="184" height="9" rx="4.5" fill="${p.soft}"/>
        <rect x="328" y="250" width="148" height="9" rx="4.5" fill="${p.soft}"/>`;

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 360" width="640" height="360">
    <rect width="640" height="360" fill="${p.bg}"/>
    <rect x="20" y="20" width="600" height="320" rx="16" fill="${p.bg}" stroke="${p.border}" stroke-width="1.5"/>
    <rect x="44" y="42" width="146" height="30" rx="15" fill="${p.soft}"/>
    <text x="117" y="62" text-anchor="middle" font-family="Vazirmatn, Tahoma, sans-serif" font-size="12" font-weight="600" fill="${p.accent}">${options.badge}</text>
    <text x="596" y="60" text-anchor="end" font-family="Vazirmatn, Tahoma, sans-serif" font-size="17" font-weight="700" fill="${p.accent}">${options.title}</text>
    <text x="596" y="84" text-anchor="end" font-family="Vazirmatn, Tahoma, sans-serif" font-size="12" fill="${p.muted}">${options.subtitle}</text>
    ${graphic}
  </svg>`;

  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

/** Deterministic calm portrait SVG for expert avatar (zero external network requests). */
function buildExpertPortraitSvg(): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 160" width="160" height="160">
    <rect width="160" height="160" rx="80" fill="#DDECE9"/>
    <circle cx="80" cy="60" r="26" fill="#1D6B66" opacity="0.88"/>
    <path d="M36 138c6-26 24-40 44-40s38 14 44 40" fill="#1D6B66" opacity="0.72"/>
    <circle cx="80" cy="80" r="76" fill="none" stroke="#1D6B66" stroke-opacity="0.22" stroke-width="3"/>
  </svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

export const MAGAZINE_MEDIA = {
  articleHero: buildEditorialSvg({
    title: 'الگوی گزارش‌دهی دوگانه (حرفه‌ای و آرام)',
    subtitle: 'تفکیک داده‌های سنجش بالینی از زبان حمایتی ویژهٔ نوجوان و خانواده',
    badge: 'مجلهٔ نگرش · بالینی',
    variant: 'hero',
  }),
  spectrumDiagram: buildEditorialSvg({
    title: 'طیف بازخورد نمرات استاندارد و بازهٔ اطمینان',
    subtitle: 'نمایش نمره همراه با دامنهٔ هنجار بدون برچسب‌گذاری هراس‌آور',
    badge: 'نمودار راهنما',
    variant: 'spectrum',
  }),
  relatedFamily: buildEditorialSvg({
    title: 'گفت‌وگوی پس از آزمون با والدین',
    subtitle: 'چهار گام عملی برای تبدیل گزارش به برنامهٔ حمایتی خانواده',
    badge: 'خانواده و مدرسه',
    variant: 'family',
  }),
  relatedEthics: buildEditorialSvg({
    title: 'محرمانگی پروندهٔ نوجوان در کلینیک',
    subtitle: 'مرزهای قانونی و اخلاقی اشتراک گزارش میان درمانگر و والدین',
    badge: 'اخلاق حرفه‌ای',
    variant: 'ethics',
  }),
  authoredAdolescent: buildEditorialSvg({
    title: 'شاخص‌های اعتبار در آزمون‌های نوجوانان',
    subtitle: 'تشخیص پاسخ‌دهی شتاب‌زده و تفکیک آن از نشانه‌های بالینی',
    badge: 'روان‌سنجی',
    variant: 'adolescent',
  }),
  authoredBrief: buildEditorialSvg({
    title: 'چک‌لیست پیش از اجرای آزمون در کلینیک',
    subtitle: 'آماده‌سازی محیط، توضیح هدف سنجش و مدیریت خستگی آزمودنی',
    badge: 'یادداشت بالینی',
    variant: 'brief',
  }),
  expertPortrait: buildExpertPortraitSvg(),
} as const;

export const READER_ACCOUNT = {
  name: 'آرش مهرابی',
  phone: '+989123487621',
  roleLabel: 'عضو تحریریه و پژوهشگر',
} as const;

export const MAGAZINE_EXPERT: ExpertSummary & {
  licenceNumber: string;
  verificationCode: string;
  joinedBoardIso: string;
  yearsExperience: number;
  authoredCount: number;
  about: string;
  education: readonly string[];
  profileUrl: string;
} = {
  id: 'dr-sara-rezaei',
  name: 'دکتر سارا رضایی',
  title: 'دکتری روان‌شناسی بالینی کودک و نوجوان',
  avatarSrc: MAGAZINE_MEDIA.expertPortrait,
  isVerified: true,
  licenceNumber: '18492',
  verificationCode: 'PCO-IR-18492',
  joinedBoardIso: '2020-10-12T08:30:00Z',
  yearsExperience: 12,
  authoredCount: 4,
  specialties: [
    'روان‌سنجی نوجوانان',
    'گزارش‌دهی آرام و خانواده‌محور',
    'اضطراب و تنظیم هیجان',
    'ارزیابی تحصیلی و بالینی',
  ],
  modes: ['in_person', 'online'],
  city: 'تهران',
  intro:
    'متخصص ارزیابی روان‌شناختی نوجوانان و طراح پروتکل‌های بازخورد دوزبانه (بالینی برای درمانگر و آرام برای خانواده). عضو هیئت علمی تحریریهٔ مجلهٔ نگرش و بازبین علمی راهنماهای تفسیر آزمون.',
  about:
    'دکتر سارا رضایی طی دوازده سال فعالیت بالینی و پژوهشی در کلینیک‌های تخصصی تهران، بر کاهش اضطراب ناشی از خواندن گزارش‌های روان‌سنجی در نوجوانان ۱۲ تا ۱۸ سال تمرکز داشته است. پژوهش‌های او نشان می‌دهد ارائهٔ هم‌زمان دو روایت از یک سنجش — شامل نیمرخ دقیق استاندارد برای متخصص و خلاصهٔ حمایتی بدون واژگان تشخیصی هراس‌آور برای والدین و نوجوان — پایبندی به جلسات پیگیری را به‌طور معناداری افزایش می‌دهد.',
  education: [
    'دکتری تخصصی روان‌شناسی بالینی — دانشگاه تهران (۱۳۹۴)',
    'کارشناسی ارشد روان‌شناسی بالینی کودک و نوجوان — دانشگاه شهید بهشتی',
    'دارای پروانهٔ اشتغال تخصصی از سازمان نظام روان‌شناسی و مشاورهٔ جمهوری اسلامی ایران',
    'عضو کمیتهٔ استانداردسازی و بازبینی علمی محتوای روان‌سنجی نگرش',
  ],
  profileHref: '/reference/negaresh-expert',
  profileUrl: 'https://negaresh.ir/experts/sara-rezaei',
};

export const ARTICLE_AUTHOR: ArticleAuthor = {
  name: MAGAZINE_EXPERT.name,
  title: `${MAGAZINE_EXPERT.title} · عضو نظام روان‌شناسی`,
  bio: MAGAZINE_EXPERT.intro,
  avatarSrc: MAGAZINE_EXPERT.avatarSrc,
  isVerified: true,
};

export const ARTICLE_META = {
  headline: 'راهنمای بالینی گزارش‌دهی دوگانه در آزمون‌های روان‌شناختی نوجوانان',
  sectionLead: 'چارچوب طراحی، استانداردهای بازخورد و بلوک‌های اجرایی گزارش آرام',
  summary:
    'چگونه می‌توان یک سنجش روان‌شناختی دقیق را هم‌زمان در دو لایه — گزارش تحلیلی برای متخصص و روایت آرام، شفاف و قابل‌اقدام برای نوجوان و خانواده — ارائه کرد بدون آنکه دقت علمی فدا شود.',
  category: 'روان‌سنجی بالینی',
  topicBadges: ['نوجوان و خانواده', 'استاندارد گزارش‌دهی', 'مقالهٔ بازبینی‌شده'] as const,
  coAuthors: ['دکتر محمدرضا کریمی', 'مهسا تهرانی'],
  reviewedBy: 'کمیتهٔ علمی روان‌سنجی نگرش',
  publishedAt: '2026-11-18T08:30:00Z',
  updatedAt: '2026-11-28T10:15:00Z',
  readingMinutes: 8,
  shareUrl: 'https://negaresh.ir/mag/dual-mode-adolescent-reporting',
  doi: '10.52547/nds.1405.0412',
  schemaVersion: 'nds.content-blocks.v1',
  disclaimer:
    'این مقاله با هدف آموزش حرفه‌ای به روان‌شناسان، مشاوران مدرسه و طراحان سامانهٔ سنجش تهیه شده است و جایگزین مصاحبهٔ بالینی، تشخیص تخصصی یا مشاورهٔ حضوری نیست.',
} as const;

export const ARTICLE_BLOCKS: readonly ContentBlock[] = [
  {
    id: 'h-why-dual',
    type: 'heading',
    level: 2,
    anchor: 'why-dual-reporting',
    text: 'چرا گزارش‌های یک‌لایه برای نوجوانان و خانواده‌ها ناکافی است؟',
  },
  {
    id: 'p-1',
    type: 'paragraph',
    text: 'در بسیاری از مراکز مشاوره، خروجی نرم‌افزارهای روان‌سنجی مستقیماً با جداول نمرات T، کدهای مقیاس بالینی و رنگ‌بندی هشدارآمیز قرمز در اختیار خانواده قرار می‌گیرد. هنگامی که یک نوجوان یا والد بدون همراهی بالینی با چنین صفحه‌ای روبه‌رو می‌شود، تمرکز به‌جای درک نقاط قوت و گام‌های حمایتی، بر برچسب‌های نگران‌کننده متمرکز می‌شود و انگیزهٔ ادامهٔ فرایند ارزیابی کاهش می‌یابد.',
  },
  {
    id: 'p-2',
    type: 'paragraph',
    text: 'در رویکرد گزارش‌دهی دوگانهٔ نگرش، هستهٔ داده‌های روان‌سنجی یکسان باقی می‌ماند؛ اما لایهٔ نمایش برای دو مخاطب جداگانه تنظیم می‌شود: نمای حرفه‌ای برای روان‌شناس (با نمرات خام، نمرات استاندارد، بازهٔ اطمینان و مقیاس‌های اعتبار) و نمای آرام برای نوجوان و والدین (با لحن حمایتی، رنگ‌بندی خنثی و پیشنهادهای عملی روزمره).',
  },
  {
    id: 'q-1',
    type: 'quote',
    text: 'گزارش روان‌شناختی زمانی اثر درمانی دارد که دقت علمی را برای متخصص حفظ کند و هم‌زمان برای نوجوان به جای برچسب، پنجره‌ای به سوی گفت‌وگو و رشد باز کند.',
    source: 'دکتر سارا رضایی · کارگاه استانداردهای بازخورد بالینی نگرش (پاییز ۱۴۰۵)',
  },
  {
    id: 'callout-note',
    type: 'callout-box',
    kind: 'note',
    title: 'یادداشت روش‌شناختی',
    text: 'تفکیک نمای حرفه‌ای و نمای آرام به معنای حذف یا سانسور داده‌های بالینی نیست؛ بلکه به معنای ارائهٔ هر سطح از جزئیات در بستر و زبان مناسب مخاطب آن است.',
  },
  {
    id: 'h-visual-rules',
    type: 'heading',
    level: 2,
    anchor: 'visual-and-verbal-rules',
    text: 'اصول بصری و زبانی در نمای آرام (بدون رنگ هشدار)',
  },
  {
    id: 'p-3',
    type: 'paragraph',
    text: 'پژوهش‌های کاربردپذیری در پلتفرم آزمون نگرش نشان داد که نمایش نمره در کنار بازهٔ هنجار و دامنهٔ اطمینان، از برداشت صفر و صدی جلوگیری می‌کند. به‌علاوه، شدت یا سطح توجه هر مؤلفه هرگز نباید فقط با رنگ منتقل شود؛ همراهی واژهٔ توصیفی دقیق و جدول عددی قابل‌خواندن برای صفحه‌خوان و نسخهٔ چاپی A4 الزامی است.',
  },
  {
    id: 'img-spectrum',
    type: 'image',
    src: MAGAZINE_MEDIA.spectrumDiagram,
    alt: 'نمودار مفهومی نمایش نمرهٔ استاندارد نوجوان همراه با بازهٔ اطمینان و دامنهٔ هنجار بدون رنگ قرمز',
    caption:
      'شکل ۱ — نمایش نمره در بستر دامنهٔ هنجار و بازهٔ اطمینان؛ رنگ‌های خنثی و سبزآبی آرام جایگزین رنگ هشدار قرمز شده‌اند.',
  },
  {
    id: 'callout-tip',
    type: 'callout-box',
    kind: 'tip',
    title: 'نکتهٔ کاربردی برای جلسهٔ بازخورد',
    text: 'جلسهٔ ارائهٔ نتیجه به خانواده را همیشه با دو نقطهٔ قوت مستند از نیمرخ نوجوان آغاز کنید و سپس به حوزه‌های نیازمند حمایت و برنامهٔ دوهفته‌ای بپردازید.',
  },
  {
    id: 'h-comparison',
    type: 'heading',
    level: 2,
    anchor: 'professional-vs-calm-matrix',
    text: 'مقایسهٔ ساختار نمای حرفه‌ای و نمای آرام در گزارش',
  },
  {
    id: 'tbl-compare',
    type: 'table',
    caption: 'جدول ۱ — مقایسهٔ مؤلفه‌های کلیدی میان نمای حرفه‌ای (متخصص) و نمای آرام (نوجوان و والدین)',
    headers: ['مؤلفهٔ گزارش', 'نمای حرفه‌ای (متخصص)', 'نمای آرام (نوجوان و والدین)'],
    rows: [
      ['پالت رنگ شدت', 'مقیاس چهارسطحی کامل همراه با برچسب متنی', 'تن‌های آرام سبزآبی و شنی بدون رنگ قرمز/رز'],
      ['نمایش اعداد', 'نمرهٔ خام، نمرهٔ T، صدک و بازهٔ اطمینان ۹۵٪', 'سطح توصیفی، جهت پیشرفت و خلاصهٔ ساده'],
      ['مقیاس‌های اعتبار', 'جدول کامل VRIN/TRIN و هشدار پاسخ‌دهی', 'یادداشت سادهٔ نیاز به تکمیل یا گفت‌وگو با مشاور'],
      ['هم‌ارزی چاپ A4', 'چاپ کامل بالینی با حاشیهٔ ۱۴×۱۰ میلی‌متر', 'نسخهٔ خلاصهٔ خانوادگی با همان ساختار و فونت تعبیه‌شده'],
    ],
  },
  {
    id: 'callout-warning',
    type: 'callout-box',
    kind: 'warning',
    title: 'توجه به حریم خصوصی و محرمانگی',
    text: 'پیش از اشتراک نسخهٔ خانوادگی با مدرسه یا والدین، رضایت آگاهانهٔ نوجوان و چهارچوب محرمانگی جلسه را به‌صورت شفاف مرور کنید.',
  },
  {
    id: 'callout-important',
    type: 'callout-box',
    kind: 'important',
    title: 'مورد مهم بالینی نیازمند ارجاع فوری',
    text: 'در صورت مشاهدهٔ شاخص‌های خطر یا پریشانی حاد در نمای حرفه‌ای، گزارش آرام نباید به‌تنهایی ارسال شود و پیگیری مستقیم متخصص الزامی است.',
  },
  {
    id: 'linked-product',
    type: 'content-callout',
    kind: 'linked-card',
    title: 'مجموعه نرم‌افزار روان‌سنجی نگرش ۴ (گزارش‌ساز دوگانه و چاپ A4)',
    text: 'تولید خودکار هر دو نمای حرفه‌ای و آرام با نمودارهای برداری SVG و خروجی آمادهٔ چاپ A4 برای کلینیک‌های کودک و نوجوان.',
    href: '/reference/negaresh-product',
  },
  {
    id: 'div-1',
    type: 'divider',
  },
  {
    id: 'h-faq',
    type: 'heading',
    level: 2,
    anchor: 'clinical-faq',
    text: 'پرسش‌های پرتکرار متخصصان دربارهٔ گزارش آرام',
  },
  {
    id: 'faq-1',
    type: 'faq',
    items: [
      {
        id: 'faq-accuracy',
        question: 'آیا استفاده از نمای آرام باعث کاهش دقت یا حذف هشدارهای بالینی می‌شود؟',
        answer:
          'خیر. تمامی داده‌های دقیق، نمرات استاندارد و شاخص‌های اعتبار به‌طور کامل در نمای حرفه‌ای و پروندهٔ متخصص نگهداری می‌شوند. نمای آرام صرفاً لایهٔ ارتباطی ایمن برای ارائهٔ نتیجه به نوجوان و خانواده است.',
      },
      {
        id: 'faq-print',
        question: 'آیا نسخهٔ چاپی A4 با نمای صفحهٔ نمایش یکسان است؟',
        answer:
          'بله. در دیزاین سیستم نگرش، نمودارها به‌صورت SVG سرورمحور و با فونت تعبیه‌شده تولید می‌شوند تا صفحهٔ نمایش و فایل PDF قطع A4 کاملاً هم‌ارز باشند.',
      },
      {
        id: 'faq-editor',
        question: 'چگونه نویسندگان مجله این بلوک‌های راهنما را تولید می‌کنند؟',
        answer:
          'محتوای مجله به‌صورت آرایهٔ JSON ساختاریافته (۱۱ نوع بلوک استاندارد شامل جدول، نقل‌قول، جعبه‌های راهنما و پرسش‌های متداول) ذخیره و مستقل از ویرایشگر رندر می‌شود.',
      },
    ],
  },
];

export const EDITORIAL_CHECKLIST: readonly string[] = [
  'پیش از تحویل گزارش، اعتبار پاسخ‌نامه و شرایط اجرای آزمون را در نمای حرفه‌ای بررسی کنید.',
  'در گزارش ویژهٔ خانواده، از رنگ‌های هشدارآمیز قرمز و واژگان برچسب‌زنندهٔ تشخیصی پرهیز کنید.',
  'همیشه کنار نمودار، یک جملهٔ کلیدی قابل فهم و جدول عددی قابل چاپ قرار دهید.',
  'زمان جلسهٔ پیگیری دوهفته‌ای و یک اقدام عملی ساده برای محیط خانه را مکتوب کنید.',
];

export const CONTENT_BLOCK_SCHEMA_SNIPPET = `{
  "schema": "nds.content-blocks.v1",
  "locale": "fa-IR",
  "blocks": [
    { "id": "callout-tip", "type": "callout-box", "kind": "tip" },
    { "id": "linked-product", "type": "content-callout", "kind": "linked-card", "href": "/reference/negaresh-product" }
  ]
}`;

export const ARTICLE_POLL = {
  question: 'در ارائهٔ نتیجهٔ آزمون به والدین و نوجوانان، کدام بخش برای شما بیشترین کارایی را دارد؟',
  options: [
    { id: 'calm-summary', label: 'خلاصهٔ آرام و بدون برچسب تشخیصی همراه با نقاط قوت', votes: 148 },
    { id: 'interval-chart', label: 'نمودار بازه‌ای با نمایش دامنهٔ هنجار و اطمینان', votes: 96 },
    { id: 'action-plan', label: 'پیشنهادهای عملی دوهفته‌ای برای خانه و مدرسه', votes: 112 },
    { id: 'a4-pdf', label: 'خروجی یکسان و آمادهٔ چاپ A4 برای پروندهٔ کلینیک', votes: 64 },
  ] satisfies readonly PollOption[],
  defaultVotedId: 'calm-summary',
  expertNote:
    'بر اساس بازخورد بیش از ۴۰۰ روان‌شناس کودک و نوجوان، ترکیب «خلاصهٔ آرام با تمرکز بر نقاط قوت» در کنار «برنامهٔ عملی دوهفته‌ای» بیشترین اثر را در کاهش مقاومت خانواده و افزایش تداوم جلسات داشته است.',
} as const;

export const RELATED_CONTENT_ITEMS: readonly ContentCardItem[] = [
  {
    id: 'rel-family-talk',
    variant: 'article',
    title: 'چهار گام عملی برای جلسهٔ بازخورد آزمون با والدین نوجوان',
    summary:
      'الگوی گفت‌وگوی ساختاریافته برای تبدیل نتایج روان‌سنجی به توافق حمایتی میان والدین، نوجوان و درمانگر.',
    category: 'خانواده و مدرسه',
    authorName: 'دکتر سارا رضایی',
    publishedAt: '2026-11-05T09:00:00Z',
    readingMinutes: 6,
    imageSrc: MAGAZINE_MEDIA.relatedFamily,
    imageAlt: 'تصویرسازی راهنمای گفت‌وگوی پس از آزمون با والدین در چهار گام',
    href: '/reference/negaresh-expert',
  },
  {
    id: 'rel-ethics-post',
    variant: 'post',
    title: 'مرز محرمانگی گزارش نوجوان در همکاری میان کلینیک و مدرسه',
    excerpt:
      'چه بخش‌هایی از گزارش ارزیابی می‌تواند با رضایت آگاهانه در اختیار مشاور مدرسه قرار گیرد و چه داده‌هایی باید در پروندهٔ بالینی بماند؟',
    category: 'اخلاق حرفه‌ای',
    authorName: 'دکتر محمدرضا کریمی',
    publishedAt: '2026-10-26T11:30:00Z',
    imageSrc: MAGAZINE_MEDIA.relatedEthics,
    imageAlt: 'تصویرسازی راهنمای محرمانگی پروندهٔ نوجوان در کلینیک',
    href: '/patterns/content-editorial',
  },
  {
    id: 'rel-quote-card',
    variant: 'quote',
    quote:
      'سنجش دقیق تنها نیمی از مسیر است؛ نیمهٔ تعیین‌کننده، زبانی است که با آن نتیجه را به نوجوان و خانواده‌اش بازمی‌گردانیم.',
    source: 'دکتر سارا رضایی · کمیتهٔ علمی مجلهٔ نگرش',
    category: 'برگزیدهٔ تحریریه',
    authorName: 'دکتر سارا رضایی',
  },
];

export const EXPERT_AUTHORED_CONTENT: readonly ContentCardItem[] = [
  {
    id: 'exp-flagship-article',
    variant: 'article',
    title: ARTICLE_META.headline,
    summary: ARTICLE_META.summary,
    category: ARTICLE_META.category,
    authorName: MAGAZINE_EXPERT.name,
    publishedAt: ARTICLE_META.publishedAt,
    readingMinutes: ARTICLE_META.readingMinutes,
    imageSrc: MAGAZINE_MEDIA.articleHero,
    imageAlt: 'تصویرسازی الگوی گزارش‌دهی دوگانه حرفه‌ای و آرام برای نوجوانان',
    href: '/reference/negaresh-article',
  },
  {
    id: 'exp-validity-article',
    variant: 'article',
    title: 'خوانش شاخص‌های اعتبار در آزمون‌های چندمقیاسی نوجوانان',
    summary:
      'چگونه پاسخ‌دهی شتاب‌زده، ناهمسانی درونی و سوگیری مطلوبیت اجتماعی را از نشانه‌های واقعی تفکیک کنیم.',
    category: 'روان‌سنجی بالینی',
    authorName: MAGAZINE_EXPERT.name,
    publishedAt: '2026-10-19T08:00:00Z',
    readingMinutes: 9,
    imageSrc: MAGAZINE_MEDIA.authoredAdolescent,
    imageAlt: 'تصویرسازی تحلیل شاخص‌های اعتبار در آزمون‌های نوجوانان',
    href: '/reference/negaresh-article#why-dual-reporting',
  },
  {
    id: 'exp-family-article',
    variant: 'article',
    title: 'چهار گام عملی برای جلسهٔ بازخورد آزمون با والدین نوجوان',
    summary:
      'الگوی گفت‌وگوی ساختاریافته برای تبدیل نتایج روان‌سنجی به توافق حمایتی میان والدین، نوجوان و درمانگر.',
    category: 'خانواده و مدرسه',
    authorName: MAGAZINE_EXPERT.name,
    publishedAt: '2026-11-05T09:00:00Z',
    readingMinutes: 6,
    imageSrc: MAGAZINE_MEDIA.relatedFamily,
    imageAlt: 'تصویرسازی جلسهٔ بازخورد آزمون با والدین',
    href: '/reference/negaresh-article#clinical-faq',
  },
  {
    id: 'exp-clinic-post',
    variant: 'post',
    title: 'چک‌لیست ۵ دقیقه‌ای پیش از اجرای آزمون روان‌سنجی برای نوجوانان',
    excerpt:
      'پنج نکتهٔ ساده برای کاهش اضطراب اجرا، تنظیم نور و حریم محیط کلینیک و توضیح روشن هدف آزمون پیش از آغاز پرسش اول.',
    category: 'یادداشت بالینی',
    authorName: MAGAZINE_EXPERT.name,
    publishedAt: '2026-11-11T12:00:00Z',
    imageSrc: MAGAZINE_MEDIA.authoredBrief,
    imageAlt: 'تصویرسازی چک‌لیست آماده‌سازی پیش از اجرای آزمون در کلینیک',
    href: '/reference/negaresh-article#visual-and-verbal-rules',
  },
];

export const MAGAZINE_FOOTER_GROUPS: readonly FooterGroupData[] = [
  {
    id: 'magazine',
    title: 'مجلهٔ نگرش',
    links: [
      { id: 'm-article', label: 'مقالهٔ برگزیدهٔ بالینی', href: '/reference/negaresh-article' },
      { id: 'm-expert', label: 'پروفایل متخصصان تأییدشده', href: '/reference/negaresh-expert' },
      { id: 'm-editorial', label: 'الگوی بلوک‌های محتوا', href: '/patterns/content-editorial' },
    ],
  },
  {
    id: 'products',
    title: 'محصولات نگرش',
    links: [
      { id: 'p-shop', label: 'فروشگاه نگرش (نرم‌افزار روان‌سنجی)', href: '/reference/negaresh-product' },
      { id: 'p-registry', label: 'رجیستری و فعال‌سازی‌ها', href: '/reference/registry-my-activations' },
      { id: 'p-report', label: 'گزارش چاپی A4 آزمون', href: '/reference/assessment-report' },
    ],
  },
  {
    id: 'docs',
    title: 'دیزاین سیستم نگرش',
    links: [
      { id: 'd-negaresh', label: 'مستندات سایت اصلی نگرش', href: '/products/negaresh' },
      { id: 'd-experts', label: 'الگوی دایرکتوری و پروفایل متخصص', href: '/patterns/content-experts' },
      { id: 'd-search', label: 'جستجو در مستندات NDS', href: '/search?q=مقاله' },
    ],
  },
];

export const MAGAZINE_LEGAL_LINKS: readonly FooterLinkData[] = [
  { id: 'editorial-ethics', label: 'منشور علمی و اخلاق تحریریه', href: '/foundations/content' },
  { id: 'privacy', label: 'حریم خصوصی متخصصان و خوانندگان', href: '/products/negaresh' },
  { id: 'a11y', label: 'بیانیهٔ دسترس‌پذیری (WCAG 2.2 AA)', href: '/foundations/accessibility' },
];
