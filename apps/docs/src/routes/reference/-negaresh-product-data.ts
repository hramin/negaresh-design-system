import type {
  CartLineItem,
  ProductCardItem,
  ProductEdition,
  ProductFaqItem,
  ProductGalleryItem,
} from '@negaresh/patterns';
import type { FooterGroupData, FooterLinkData } from '@negaresh/react';

export type NegareshProductState = 'default' | 'in-cart' | 'out-of-stock';
export type DeliveryFormat = 'digital' | 'physical';

export interface ProductEditionMeta extends ProductEdition {
  sku: string;
  seatsLabel: string;
  deliverySummary: string;
}

/**
 * Deterministic inline SVG product preview generator (zero external network requests).
 * Uses calm sand/teal/slate tones aligned with NDS company theme (D-77, D-85).
 */
function buildProductSvg(options: {
  title: string;
  subtitle: string;
  badge: string;
  variant: 'dashboard' | 'report' | 'clinic' | 'mmpi' | 'iq' | 'manual';
}): string {
  const palettes = {
    dashboard: { bg: '#EFF4F3', card: '#FFFFFF', border: '#C9DBD8', accent: '#1D6B66', muted: '#526664', soft: '#DFECEA' },
    report: { bg: '#EDF1F5', card: '#FFFFFF', border: '#CBD5E1', accent: '#235375', muted: '#4E6173', soft: '#DEE7F0' },
    clinic: { bg: '#F4F1EB', card: '#FFFFFF', border: '#DDD5C7', accent: '#1D6B66', muted: '#5F564B', soft: '#E8E2D6' },
    mmpi: { bg: '#EDF3F2', card: '#FFFFFF', border: '#C8DAD8', accent: '#1D6B66', muted: '#4C6260', soft: '#DDECE9' },
    iq: { bg: '#EEF1F5', card: '#FFFFFF', border: '#CCD5DF', accent: '#2D5270', muted: '#526476', soft: '#E0E7EF' },
    manual: { bg: '#F4F0E8', card: '#FFFFFF', border: '#DDD4C4', accent: '#5A5044', muted: '#6D6255', soft: '#EAE3D5' },
  } as const;

  const p = palettes[options.variant];

  const graphic =
    options.variant === 'dashboard'
      ? `
        <rect x="48" y="102" width="336" height="196" rx="12" fill="${p.card}" stroke="${p.border}" stroke-width="1.5"/>
        <rect x="70" y="126" width="120" height="10" rx="5" fill="${p.accent}" opacity="0.85"/>
        <rect x="70" y="148" width="292" height="1.5" fill="${p.border}"/>
        <rect x="70" y="232" width="38" height="44" rx="6" fill="${p.soft}"/>
        <rect x="122" y="204" width="38" height="72" rx="6" fill="${p.soft}"/>
        <rect x="174" y="176" width="38" height="100" rx="6" fill="${p.accent}" opacity="0.85"/>
        <rect x="226" y="192" width="38" height="84" rx="6" fill="${p.soft}"/>
        <rect x="278" y="166" width="38" height="110" rx="6" fill="${p.accent}" opacity="0.55"/>
        <rect x="330" y="214" width="32" height="62" rx="6" fill="${p.soft}"/>
        <rect x="404" y="102" width="188" height="90" rx="12" fill="${p.card}" stroke="${p.border}" stroke-width="1.5"/>
        <rect x="424" y="124" width="96" height="10" rx="5" fill="${p.accent}" opacity="0.7"/>
        <rect x="424" y="146" width="144" height="8" rx="4" fill="${p.soft}"/>
        <rect x="424" y="164" width="112" height="8" rx="4" fill="${p.soft}"/>
        <rect x="404" y="208" width="188" height="90" rx="12" fill="${p.card}" stroke="${p.border}" stroke-width="1.5"/>
        <rect x="424" y="230" width="116" height="10" rx="5" fill="${p.accent}" opacity="0.5"/>
        <rect x="424" y="252" width="144" height="8" rx="4" fill="${p.soft}"/>
        <rect x="424" y="270" width="98" height="8" rx="4" fill="${p.soft}"/>`
      : options.variant === 'report' || options.variant === 'mmpi'
        ? `
        <rect x="48" y="102" width="544" height="196" rx="12" fill="${p.card}" stroke="${p.border}" stroke-width="1.5"/>
        <rect x="76" y="144" width="488" height="44" rx="6" fill="${p.soft}" opacity="0.8"/>
        <line x1="76" y1="166" x2="564" y2="166" stroke="${p.border}" stroke-dasharray="6 4" stroke-width="1.5"/>
        <polyline points="92,246 168,214 244,182 320,154 396,174 472,148 548,196" fill="none" stroke="${p.accent}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
        <circle cx="92" cy="246" r="5" fill="${p.accent}"/>
        <circle cx="168" cy="214" r="5" fill="${p.accent}"/>
        <circle cx="244" cy="182" r="5" fill="${p.accent}"/>
        <circle cx="320" cy="154" r="5" fill="${p.accent}"/>
        <circle cx="396" cy="174" r="5" fill="${p.accent}"/>
        <circle cx="472" cy="148" r="5" fill="${p.accent}"/>
        <circle cx="548" cy="196" r="5" fill="${p.accent}"/>
        <rect x="76" y="264" width="140" height="10" rx="5" fill="${p.soft}"/>
        <rect x="236" y="264" width="110" height="10" rx="5" fill="${p.soft}"/>
        <rect x="366" y="264" width="120" height="10" rx="5" fill="${p.soft}"/>`
        : `
        <rect x="48" y="102" width="170" height="196" rx="12" fill="${p.card}" stroke="${p.border}" stroke-width="1.5"/>
        <rect x="70" y="128" width="90" height="12" rx="6" fill="${p.accent}" opacity="0.8"/>
        <rect x="70" y="156" width="126" height="8" rx="4" fill="${p.soft}"/>
        <rect x="70" y="176" width="104" height="8" rx="4" fill="${p.soft}"/>
        <rect x="70" y="238" width="126" height="34" rx="8" fill="${p.soft}"/>
        <rect x="236" y="102" width="170" height="196" rx="12" fill="${p.card}" stroke="${p.accent}" stroke-width="2"/>
        <rect x="258" y="128" width="108" height="12" rx="6" fill="${p.accent}"/>
        <rect x="258" y="156" width="126" height="8" rx="4" fill="${p.soft}"/>
        <rect x="258" y="176" width="116" height="8" rx="4" fill="${p.soft}"/>
        <rect x="258" y="238" width="126" height="34" rx="8" fill="${p.accent}" opacity="0.18"/>
        <rect x="424" y="102" width="168" height="196" rx="12" fill="${p.card}" stroke="${p.border}" stroke-width="1.5"/>
        <rect x="446" y="128" width="96" height="12" rx="6" fill="${p.accent}" opacity="0.65"/>
        <rect x="446" y="156" width="124" height="8" rx="4" fill="${p.soft}"/>
        <rect x="446" y="176" width="108" height="8" rx="4" fill="${p.soft}"/>
        <rect x="446" y="238" width="124" height="34" rx="8" fill="${p.soft}"/>`;

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 360" width="640" height="360">
    <rect width="640" height="360" fill="${p.bg}"/>
    <rect x="24" y="24" width="592" height="312" rx="16" fill="${p.bg}" stroke="${p.border}" stroke-width="1.5"/>
    <rect x="48" y="46" width="136" height="30" rx="15" fill="${p.soft}"/>
    <text x="116" y="66" text-anchor="middle" font-family="Vazirmatn, Tahoma, sans-serif" font-size="13" font-weight="600" fill="${p.accent}">${options.badge}</text>
    <text x="592" y="64" text-anchor="end" font-family="Vazirmatn, Tahoma, sans-serif" font-size="18" font-weight="700" fill="${p.accent}">${options.title}</text>
    <text x="592" y="86" text-anchor="end" font-family="Vazirmatn, Tahoma, sans-serif" font-size="12" fill="${p.muted}">${options.subtitle}</text>
    ${graphic}
  </svg>`;

  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

export const SHOP_MEDIA = {
  suiteOverview: buildProductSvg({
    title: 'نرم‌افزار روان‌سنجی نگرش ۴',
    subtitle: 'میزکار اجرا، نمره‌گذاری خودکار و آرشیو پرونده‌های بالینی',
    badge: 'نگارش ۴٫۸٫۲',
    variant: 'dashboard',
  }),
  suiteReport: buildProductSvg({
    title: 'گزارش چاپی A4 و نیمرخ مقیاس‌ها',
    subtitle: 'خروجی استاندارد بالینی و نمای آرام ویژهٔ والدین و نوجوان',
    badge: 'چاپ A4',
    variant: 'report',
  }),
  suiteClinic: buildProductSvg({
    title: 'مدیریت چندکاربرهٔ کلینیک و رجیستری',
    subtitle: 'همگام‌سازی سهمیهٔ فعال‌سازی سریال و دسترسی نقش‌ها',
    badge: 'نسخهٔ کلینیک',
    variant: 'clinic',
  }),
  relatedMmpi: buildProductSvg({
    title: 'ماژول تفسیر MMPI-2 و MMPI-A',
    subtitle: 'تحلیل مقیاس‌های روایی و بالینی با هنجار ایران',
    badge: 'افزونهٔ بالینی',
    variant: 'mmpi',
  }),
  relatedIq: buildProductSvg({
    title: 'پک آزمون‌های هوش و استعداد',
    subtitle: 'ریون، وکسلر و غربالگری تحصیلی',
    badge: '۲ ویرایش',
    variant: 'iq',
  }),
  relatedManual: buildProductSvg({
    title: 'راهنمای هنجاریابی آزمون‌های نگرش',
    subtitle: 'کتابچهٔ PDF تفسیر نمره‌های T و بازهٔ اطمینان',
    badge: 'رایگان',
    variant: 'manual',
  }),
} as const;

export const FLAGSHIP_PRODUCT = {
  id: 'prod-negaresh-suite-4',
  title: 'مجموعه نرم‌افزار روان‌سنجی نگرش ۴',
  heroHeading: 'انتخاب ویرایش و خرید نسخهٔ اصلی',
  category: 'نرم‌افزار تخصصی روان‌سنجی',
  summary:
    'مجموعهٔ یکپارچهٔ اجرا، نمره‌گذاری دقیق، ترسیم نیمرخ و چاپ گزارش A4 بیش از ۴۵ آزمون استاندارد بالینی، شخصیت، هوش و شغلی با هنجار ایرانی و فعال‌سازی آنی در رجیستری نگرش.',
  baseSku: 'NGR-SUITE-4',
  version: 'v4.8.2',
  checksumPrefix: '9F4A-72C1-8B0E',
  releaseDateIso: '2026-10-25',
  restockDateIso: '2026-12-18',
  physicalShippingToman: 120_000,
  validCouponCode: 'NEGARESH1405',
  couponDiscountToman: 450_000,
} as const;

export const PRODUCT_GALLERY: readonly ProductGalleryItem[] = [
  {
    id: 'gallery-dashboard',
    src: SHOP_MEDIA.suiteOverview,
    alt: 'نمای میزکار اصلی مجموعه نرم‌افزار روان‌سنجی نگرش ۴ شامل نمودار مقیاس‌ها و فهرست آزمون‌ها',
  },
  {
    id: 'gallery-report',
    src: SHOP_MEDIA.suiteReport,
    alt: 'پیش‌نمایش گزارش چاپی A4 و نمودار نیمرخ مقیاس‌های بالینی در نرم‌افزار نگرش ۴',
  },
  {
    id: 'gallery-clinic',
    src: SHOP_MEDIA.suiteClinic,
    alt: 'نمای مقایسهٔ ویرایش‌های تک‌کاربره، کلینیک و سازمانی به همراه مدیریت سهمیهٔ فعال‌سازی',
  },
];

export const PRODUCT_EDITIONS: readonly ProductEditionMeta[] = [
  {
    id: 'single',
    title: 'نسخهٔ تک‌کاربره (مطب شخصی)',
    description:
      'نصب روی ۱ رایانهٔ ویندوزی، ۴۵ آزمون استاندارد بالینی و شغلی، ۱ سال به‌روزرسانی رایگان.',
    price: 4_850_000,
    originalPrice: 5_900_000,
    sku: 'NGR-SUITE-4-S1',
    seatsLabel: '۱ سهمیهٔ فعال‌سازی در رجیستری',
    deliverySummary: 'صدور آنی سریال پس از پرداخت موفق',
  },
  {
    id: 'clinic',
    title: 'نسخهٔ کلینیک (تا ۵ کاربر هم‌زمان)',
    description:
      'پروندهٔ مشترک مراجعان، ۵ سهمیهٔ فعال‌سازی رجیستری و گزارش چاپی A4 با سربرگ اختصاصی مرکز.',
    price: 9_400_000,
    originalPrice: 11_200_000,
    badge: 'پرفروش',
    sku: 'NGR-SUITE-4-C5',
    seatsLabel: '۵ سهمیهٔ فعال‌سازی در رجیستری',
    deliverySummary: 'صدور آنی ۵ سریال مجزا + پشتیبانی تلفنی',
  },
  {
    id: 'enterprise',
    title: 'نسخهٔ سازمانی (کاربران نامحدود)',
    description:
      'ویژهٔ مراکز مشاورهٔ دانشگاهی و سازمان‌ها، نصب شبکهٔ داخلی، خروجی Excel/PDF و پشتیبانی اختصاصی.',
    price: 16_800_000,
    sku: 'NGR-SUITE-4-ENT',
    seatsLabel: 'سهمیهٔ شبکهٔ سازمانی با قرارداد پشتیبانی',
    deliverySummary: 'تحویل سریال سازمانی و جلسهٔ راه‌اندازی آنلاین',
  },
];

export const PRODUCT_FAQS: readonly ProductFaqItem[] = [
  {
    id: 'faq-activation',
    question: 'پس از خرید دیجیتال، فعال‌سازی نرم‌افزار چگونه انجام می‌شود؟',
    answer:
      'بلافاصله پس از تکمیل پرداخت، شمارهٔ سریال در حساب کاربری و از طریق پیامک ارسال می‌شود. با وارد کردن سریال و کد سیستم در صفحهٔ فعال‌سازی رجیستری نگرش، کد فعال‌سازی همان لحظه صادر می‌گردد.',
  },
  {
    id: 'faq-extra-slot',
    question: 'در صورت تعویض رایانه یا نیاز به نصب روی سیستم دوم چه باید کرد؟',
    answer:
      'نصب مجدد روی همان رایانه بدون مصرف سهمیه انجام می‌شود. اگر به فعال‌سازی روی رایانهٔ تازه نیاز داشته باشید، می‌توانید در بخش «فعال‌سازی‌های من» هر زمان ظرفیت +۱ فعال‌سازی تهیه کنید.',
  },
  {
    id: 'faq-upgrade',
    question: 'آیا امکان ارتقا از نسخهٔ تک‌کاربره به نسخهٔ کلینیک وجود دارد؟',
    answer:
      'بله؛ با پرداخت مابه‌التفاوت قیمت دو ویرایش و بدون نیاز به انتقال یا حذف پرونده‌های پیشین، مجوز شما به نسخهٔ کلینیک ارتقا می‌یابد.',
  },
  {
    id: 'faq-invoice',
    question: 'آیا برای مراکز مشاوره و دانشگاه‌ها فاکتور رسمی A4 صادر می‌شود؟',
    answer:
      'بله؛ پس از ثبت سفارش، صورت‌حساب چاپی استاندارد قطع A4 با تاریخ جلالی و جزئیات کامل مبالغ به تومان در بخش سفارش‌های حساب کاربری در دسترس است.',
  },
];

export const RELATED_PRODUCTS: readonly ProductCardItem[] = [
  {
    id: 'prod-mmpi-interpreter',
    title: 'ماژول تفسیر تخصصی MMPI-2 و MMPI-A',
    summary:
      'تفسیر خودکار مقیاس‌های روایی و بالینی با هنجار ایرانی و گزارش آرام ویژهٔ والدین و نوجوان.',
    category: 'افزونهٔ بالینی',
    imageSrc: SHOP_MEDIA.relatedMmpi,
    imageAlt: 'پیش‌نمایش نمودار نیمرخ ماژول تفسیر تخصصی MMPI-2 و MMPI-A',
    editionCount: 2,
    price: 2_400_000,
    originalPrice: 2_850_000,
    href: '#related-mmpi',
    isWishlisted: false,
  },
  {
    id: 'prod-iq-pack',
    title: 'پک آزمون‌های هوش و استعداد تحصیلی',
    summary:
      'شامل آزمون‌های ماتریس‌های پیشروندهٔ ریون، نیمرخ‌های شناختی و گزارش هدایت تحصیلی.',
    category: 'نرم‌افزار تخصصی',
    imageSrc: SHOP_MEDIA.relatedIq,
    imageAlt: 'نمایی از بستهٔ آزمون‌های هوش و استعداد تحصیلی نگرش',
    editionCount: 2,
    price: 3_150_000,
    href: '#related-iq',
    isWishlisted: false,
  },
  {
    id: 'prod-norms-manual',
    title: 'راهنمای کاربردی هنجاریابی آزمون‌های نگرش',
    summary:
      'کتابچهٔ الکترونیکی رایگان شامل جدول تبدیل نمرهٔ خام به نمرهٔ T و راهنمای بازه‌های اطمینان.',
    category: 'کتابچهٔ راهنما',
    imageSrc: SHOP_MEDIA.relatedManual,
    imageAlt: 'جلد راهنمای کاربردی هنجاریابی آزمون‌های نگرش نسخهٔ PDF',
    editionCount: 1,
    price: 0,
    href: '#related-manual',
    isWishlisted: false,
  },
];

export const CUSTOMER_ACCOUNT = {
  name: 'دکتر مریم کریمی',
  phone: '09123456789',
  roleLabel: 'خریدار تأییدشده · کلینیک رازی',
} as const;

export const SHOP_FOOTER_GROUPS: readonly FooterGroupData[] = [
  {
    id: 'shop-products',
    title: 'فروشگاه نگرش',
    links: [
      { id: 'f-software', label: 'نرم‌افزارهای روان‌سنجی', href: '#product-hero' },
      { id: 'f-specs', label: 'مشخصات فنی و نیازمندی‌ها', href: '#product-details' },
      { id: 'f-related', label: 'ماژول‌ها و محصولات مرتبط', href: '#related-products' },
    ],
  },
  {
    id: 'shop-licensing',
    title: 'مجوز و فعال‌سازی',
    links: [
      { id: 'f-activate', label: 'فعالسازی سریال در رجیستری', href: '/reference/registry-activation' },
      {
        id: 'f-my-act',
        label: 'فعال‌سازی‌های من و خرید +۱',
        href: '/reference/registry-my-activations',
      },
      { id: 'f-login', label: 'ورود یکپارچهٔ نگرش', href: '/reference/keycloak-login' },
    ],
  },
  {
    id: 'shop-docs',
    title: 'مستندات طراحی (NDS)',
    links: [
      { id: 'f-product-doc', label: 'نقشهٔ سایت اصلی نگرش', href: '/products/negaresh' },
      { id: 'f-catalog-pattern', label: 'الگوی کاتالوگ و محصول', href: '/patterns/commerce-catalog' },
      { id: 'f-checkout-pattern', label: 'الگوی سبد خرید و تسویه', href: '/patterns/commerce-checkout' },
    ],
  },
];

export const SHOP_LEGAL_LINKS: readonly FooterLinkData[] = [
  { id: 'l-terms', label: 'شرایط مجوز نرم‌افزار', href: '#product-details' },
  { id: 'l-privacy', label: 'حریم خصوصی', href: '/products/negaresh' },
];

export function createInitialCartForState(
  state: NegareshProductState,
  edition: ProductEditionMeta,
): CartLineItem[] {
  if (state !== 'in-cart') return [];
  return [
    {
      id: `${FLAGSHIP_PRODUCT.id}:${edition.id}`,
      title: FLAGSHIP_PRODUCT.title,
      edition: edition.title,
      imageSrc: SHOP_MEDIA.suiteOverview,
      imageAlt: PRODUCT_GALLERY[0]!.alt,
      unitPrice: edition.price,
      quantity: 1,
      maxQuantity: 10,
    },
  ];
}
