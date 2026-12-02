import type { StartFormValues } from '@negaresh/assessment';
import {
  sampleQuestions,
  startFormSchema,
  wellbeing8Fixture,
} from '@negaresh/assessment/fixtures';
import type { FooterGroupData, FooterLinkData } from '@negaresh/react';

export type TestPlatformFlowState = 'start' | 'answering' | 'submitted' | 'result' | 'print';

export const QUESTIONS_PER_PAGE = 2;
export const TOTAL_ANSWER_PAGES = Math.ceil(sampleQuestions.length / QUESTIONS_PER_PAGE);

export const TAKER_ACCOUNT = {
  name: wellbeing8Fixture.takerName ?? 'سارا محمدی',
  phone: '+989123456789',
  roleLabel: 'آزمون‌دهنده · نمای آرام',
} as const;

/**
 * Unfinished attempt aligned with Wellbeing-8 so ResumeOrRestart transitions
 * directly into page 2 of `sampleQuestions` with page 1 answers preserved.
 */
export const WELLBEING_UNFINISHED_ATTEMPT = {
  testTitle: wellbeing8Fixture.testTitle,
  lastSavedAt: '2026-11-18T07:50:00.000Z',
  expiresAt: '2026-11-25T20:29:00.000Z',
  answeredCount: QUESTIONS_PER_PAGE,
  totalQuestions: sampleQuestions.length,
  currentPage: 2,
  totalPages: TOTAL_ANSWER_PAGES,
} as const;

export const RESUMED_PAGE1_ANSWERS: Readonly<Record<string, string>> = {
  'q-tf-1': 'true',
  'q-likert-5': '4',
};

/**
 * Pre-seeded demographic defaults for `StartForm`.
 * `participantCode` starts empty so required-field validation (`FormErrorSummary`)
 * is deterministically testable, while audience defaults to `'calm'`.
 */
export const DEFAULT_START_VALUES: Readonly<StartFormValues> = {
  participantCode: '',
  educationLevel: 'bachelor',
  age: 26,
  birthDate: null,
  audiencePreference: 'calm',
};

export const REPORT_LIFECYCLE_META = {
  generatedAt: '2026-11-18T08:17:00.000Z',
  /** 180-day retention policy (`docs/02-requirements.md` §4). */
  expiresAt: '2027-05-17T08:17:00.000Z',
  referencePrintHref: '/reference/assessment-report?fixture=wellbeing-8&mode=calm',
  professionalPrintHref: '/reference/assessment-report?fixture=mmpi-teen-13&mode=professional',
  shareUrl: 'https://test.negaresh.ir/result/ATT-2026-9104?mode=calm',
} as const;

export const ANSWERING_GUIDANCE_TIPS: readonly string[] = [
  'هیچ پاسخ «درست» یا «نادرست» مطلقی وجود ندارد؛ نخستین گزینه‌ای که به تجربهٔ دو هفتهٔ اخیر شما نزدیک‌تر است انتخاب کنید.',
  'پاسخ‌های هر صفحه به‌صورت خودکار ذخیره می‌شوند و می‌توانید با کلیدهای جهت‌نما و Space میان گزینه‌ها جابه‌جا شوید.',
  'پس از ثبت نهایی، خلاصهٔ نتیجه در «نمای آرام» (با زبان ساده و بدون برچسب‌های هشداردهنده) و نسخهٔ چاپ A4 در دسترس شما قرار می‌گیرد.',
];

export const FLOW_FOOTER_GROUPS: readonly FooterGroupData[] = [
  {
    id: 'platform',
    title: 'سامانهٔ آزمون نگرش',
    links: [
      { id: 'product-doc', label: 'صفحهٔ محصول پلتفرم آزمون', href: '/products/test-platform' },
      { id: 'catalog', label: 'کاتالوگ آزمون‌ها و پیشخوان', href: '/patterns/test-platform-catalog' },
      {
        id: 'print-calm',
        label: 'گزارش چاپی A4 (Wellbeing-8 آرام)',
        href: REPORT_LIFECYCLE_META.referencePrintHref,
      },
      {
        id: 'print-pro',
        label: 'گزارش چاپی A4 (MMPI-Teen-13 حرفه‌ای)',
        href: REPORT_LIFECYCLE_META.professionalPrintHref,
      },
    ],
  },
  {
    id: 'kit',
    title: 'کیت ارزیابی و نمودارها',
    links: [
      { id: 'answer-flow', label: 'جریان پاسخ‌دهی (AnswerPage)', href: '/assessment/answer-flow' },
      {
        id: 'result-overview',
        label: 'خلاصه و جدول نمرات (ResultSummary)',
        href: '/assessment/result-overview',
      },
      {
        id: 'interpretation',
        label: 'بلوک تفسیر آرام (InterpretationBlock)',
        href: '/assessment/interpretation-block',
      },
      { id: 'print-layout', label: 'چیدمان چاپ A4 (PrintLayout)', href: '/assessment/print-layout' },
    ],
  },
  {
    id: 'products',
    title: 'سایر صفحات مرجع نگرش',
    links: [
      {
        id: 'ref-registry',
        label: 'فعال‌سازی‌های من (رجیستری)',
        href: '/reference/registry-my-activations',
      },
      { id: 'ref-product', label: 'صفحهٔ محصول فروشگاه نگرش', href: '/reference/negaresh-product' },
      { id: 'ref-article', label: 'مقاله و پروفایل متخصص مجله', href: '/reference/negaresh-article' },
      { id: 'ref-keycloak', label: 'پوستهٔ ورود Keycloak', href: '/reference/keycloak-login' },
    ],
  },
];

export const FLOW_LEGAL_LINKS: readonly FooterLinkData[] = [
  { id: 'a11y', label: 'مبانی دسترس‌پذیری (WCAG 2.2 AA)', href: '/foundations/accessibility' },
  { id: 'data-viz', label: 'مبانی بصری‌سازی داده', href: '/foundations/data-viz' },
  { id: 'decisions', label: 'تصمیم‌های معماری NDS', href: '/decisions' },
];

export { sampleQuestions, startFormSchema, wellbeing8Fixture };
