export interface ChangesetEntry {
  id: string;
  packages: { name: string; bump: string }[];
  summary: string;
}

export interface PackageChangelogEntry {
  packageName: string;
  content: string;
}

export interface MilestoneRelease {
  phase: string;
  title: string;
  dateJalali: string;
  dateGregorian: string;
  status: 'approved' | 'active';
  packages: string[];
  highlights: string[];
}

const rawChangesets = import.meta.glob('../../../../.changeset/*.md', {
  query: '?raw',
  import: 'default',
  eager: true,
}) as Record<string, string>;

const rawPackageChangelogs = import.meta.glob('../../../../packages/*/CHANGELOG.md', {
  query: '?raw',
  import: 'default',
  eager: true,
}) as Record<string, string>;

/** Parses a Changesets markdown file with YAML frontmatter. */
export function parseChangesetMarkdown(id: string, raw: string): ChangesetEntry | null {
  const match = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n([\s\S]*)$/);
  if (!match) return null;
  const frontmatter = match[1] ?? '';
  const summary = (match[2] ?? '').trim();
  const packages: { name: string; bump: string }[] = [];
  for (const line of frontmatter.split(/\r?\n/)) {
    const m = line.match(/^['"]?([^'":]+)['"]?\s*:\s*(major|minor|patch)\s*$/);
    if (m?.[1] && m[2]) {
      packages.push({ name: m[1].trim(), bump: m[2].trim() });
    }
  }
  return { id, packages, summary };
}

export function loadPendingChangesets(): ChangesetEntry[] {
  const entries: ChangesetEntry[] = [];
  for (const [filePath, raw] of Object.entries(rawChangesets)) {
    const fileName = filePath.split('/').pop() ?? '';
    if (fileName.toLowerCase() === 'readme.md') continue;
    const id = fileName.replace(/\.md$/, '');
    const parsed = parseChangesetMarkdown(id, raw);
    if (parsed) entries.push(parsed);
  }
  return entries.sort((a, b) => a.id.localeCompare(b.id));
}

export function loadPackageChangelogs(): PackageChangelogEntry[] {
  return Object.entries(rawPackageChangelogs)
    .map(([filePath, content]) => {
      const parts = filePath.split('/');
      const pkgDir = parts[parts.length - 2] ?? 'unknown';
      return { packageName: `@negaresh/${pkgDir}`, content: content.trim() };
    })
    .sort((a, b) => a.packageName.localeCompare(b.packageName));
}

/** Release & migration highlights prepared for NDS v1.1.0. */
export const V1_MIGRATION_NOTES: readonly { title: string; detail: string }[] = [
  {
    title: 'تازه‌های نسخهٔ ۱.۱.۰ (موج‌های ۱ تا ۳: ابَر پرو ۲٫۲، تقویم جلالی و مستندات)',
    detail:
      'در نسخهٔ `1.1.0`، فونت خودمیزبان به **ابَر پرو ۲٫۲** (`Abar-VF.woff2` با محور کنتراست `CNTR` و توکن‌های `--nds-font-contrast-*`) ارتقا یافته، انتخابگر سال و ماه جلالی به سرآیند `Calendar` افزوده شده، نام‌گذاری فارسی به «نگرش» / «نگرش برتر سپاهان» یکپارچه شده، پوسته و نوار کناری مستندات بازآرایی و مهار اسکرول اصلاح شده و ۶۷۱ تصویر پایهٔ پیکسلی بازتولید شده‌اند.',
  },
  {
    title: 'ترتیب وارد کردن CSS در بسته‌های ساخته‌شدهٔ ۱.۱.۰',
    detail:
      'در پروژه‌های محصولی خارج از مونوپو، پس از `@import "@negaresh/theme-company";` حتماً `@import "@negaresh/react/styles.css";` و در صورت نصب، `styles.css` بسته‌های `charts`، `assessment` و `patterns` را پیش از CSS اختصاصی محصول وارد کنید.',
  },
  {
    title: 'خداحافظی با پشته و سبک‌های پیشین (D-31، D-32، D-80، D-83)',
    detail:
      'رنگ سبز قدیم (`#00a379`)، فونت `IRANSansX`، الگوهای HTMX / Next.js و قالب‌های Jinja پلتفرم آزمون کنار گذاشته شده‌اند؛ محصولات روی پشتهٔ قفل‌شدهٔ TanStack Start 1.x + React 19 و توکن‌های معنایی `--nds-*` ساخته می‌شوند.',
  },
  {
    title: 'قالب‌بندی تومان، تاریخ جلالی تهران و کدهای LTR (D-26، D-86)',
    detail:
      'تمامی قیمت‌ها فقط به تومان (`formatPrice` / `formatToman`)، تاریخ‌ها به جلالی در منطقهٔ زمانی `Asia/Tehran` و سریال/موبایل/کدها درون `<Code>` و `<Ltr>` نمایش داده می‌شوند.',
  },
  {
    title: 'بهداشت باندل، مجوز فونت‌ایران و حذف CLS روی Slow 4G',
    detail:
      'بستهٔ خصوصی `@negaresh/theme-company` دارای `@font-face` جایگزین هم‌اندازه برای ابَر پرو ۲٫۲ است (CLS روی Slow 4G برابر `0.0008`). پیش از انتشار عمومی تولیدی، کد ۶ رقمی فونت‌ایران را جایگزین `PENDING-EVALUATION` در `FontLicense.txt` و `fonts.css` کنید و هرگز کد مستندات یا `@negaresh/*/fixtures` را در باندل محصول وارد نکنید.',
  },
];

/** Release and approved phase-by-phase NDS milestone history (v1.1.0 + P1..P8). */
export const MILESTONE_RELEASES: readonly MilestoneRelease[] = [
  {
    phase: 'v1.1.0',
    title: 'فونت ابَر پرو ۲٫۲، انتخابگر سال/ماه تقویم جلالی و بازآرایی مستندات',
    dateJalali: '۲۵ آذر ۱۴۰۵',
    dateGregorian: '2026-12-16',
    status: 'approved',
    packages: [
      '@negaresh/tokens',
      '@negaresh/theme-company',
      '@negaresh/react',
      '@negaresh/charts',
      '@negaresh/assessment',
      '@negaresh/patterns',
      '@negaresh/keycloak-theme',
      '@negaresh/docs',
    ],
    highlights: [
      'مهاجرت کامل به فونت متغیر رسمی و خودمیزبان ابَر پرو ۲٫۲ (`Abar-VF.woff2`) با ۱۲۱ متغیر CSS، پیش‌تنظیم‌های محور `CNTR` (`contrast="low|mid|high"`)، جایگاه مجوز فونت‌ایران (`PENDING-EVALUATION`) و حفاظ CLS روی Slow 4G (`0.0008`).',
      'افزودن انتخابگرهای دسترس‌پذیر سال و ماه جلالی به سرآیند `Calendar` / `DatePicker`، یکپارچه‌سازی نام‌گذاری فارسی «نگرش» / «نگرش برتر سپاهان» و رفع یافته‌های ممیزی CSS، RTL و `prefers-reduced-motion`.',
      'بازآرایی نوار کناری مستندات در ۷ دستهٔ جمع‌شوندهٔ فارسی همراه با کشوی موبایل `Sheet`، حذف اسکرول اضافی و زنجیره‌شدن اسکرول، و بازتولید و راستی‌آزمایی ۶۷۱ تصویر پایهٔ پیکسلی.',
    ],
  },
  {
    phase: 'P8',
    title: 'چهار صفحهٔ مرجع محصول و قفل پشتهٔ فنی (TanStack Start + React 19)',
    dateJalali: '۱۱ آذر ۱۴۰۵',
    dateGregorian: '2026-12-02',
    status: 'approved',
    packages: ['@negaresh/docs', '@negaresh/patterns', '@negaresh/assessment', '@negaresh/charts'],
    highlights: [
      'چهار صفحهٔ مرجع کامل و تأییدشده برای همهٔ محصولات: فعال‌سازی‌های من رجیستری (`/reference/registry-my-activations`)، صفحهٔ محصول فروشگاه (`/reference/negaresh-product`)، مقاله و پروفایل متخصص مجله (`/reference/negaresh-article`، `/reference/negaresh-expert`) و جریان کامل آزمون + نتیجهٔ آرام + PDF قطع A4 (`/reference/test-platform-flow`).',
      'قفل رسمی پشتهٔ فنی روی TanStack Start 1.x + React 19 بر پایهٔ اندازه‌گیری واقعی دسکتاپ و موبایل (۶۷۱ تصویر پایهٔ پیکسلی بدون پسرفت و هم‌ارزی چاپی `0.000%`).',
      'تعیین دو حفاظ فاز P9: افزودن metric override برای فونت جایگزین وزیرمتن در `@negaresh/theme-company` و مستندسازی بهداشت باندل مستقل محصولات.',
    ],
  },
  {
    phase: 'P7',
    title: 'تکمیل سایت مستندات، زمین بازی تعاملی و جست‌وجوی فارسی',
    dateJalali: '۶ آذر ۱۴۰۵',
    dateGregorian: '2026-11-27',
    status: 'approved',
    packages: ['@negaresh/docs', '@negaresh/brand-ravanma'],
    highlights: [
      'استخراج خودکار جدول ویژگی‌های ۲۵۷ نماد از TypeScript 6.0 Compiler API (`props.json` بدون انحراف، D-93) و تولید خودکار کاتالوگ ۱۰۱ صفحهٔ مستندات.',
      'تکمیل ۹ صفحهٔ مبانی، راهنمای شروع کار، تصمیم‌های معماری (`/decisions`)، تاریخچهٔ تغییرات (`/changelog`)، ۴ صفحهٔ محصول (`/products/*`) و نقطهٔ افزونهٔ بستهٔ برند (`docs.manifest.ts`).',
      'زمین بازی تعاملی چندبسته‌ای (`/playground`) و موتور جست‌وجوی فارسی با نرمال‌سازی ی/ک عربی و نیم‌فاصله همراه با fallback بدون جاوااسکریپت.',
    ],
  },
  {
    phase: 'P6',
    title: 'الگوهای محصول و پوستهٔ ورود Keycloak',
    dateJalali: '۶ آذر ۱۴۰۵',
    dateGregorian: '2026-11-27',
    status: 'approved',
    packages: ['@negaresh/patterns', '@negaresh/keycloak-theme'],
    highlights: [
      '۴۵ الگوی محصولی در ۶ دامنه (فروشگاه، رجیستری، مجله و متخصصان، دوره‌ها، پوسته‌های حساب و مدیریت، کارزارهای سازمانی و کیف پول آزمون).',
      'پوستهٔ یکپارچهٔ Keycloak 26+ با Keycloakify 11.16.4 (ورود با موبایل و کد ۶ رقمی، رمز عبور، بازیابی پیامکی، تأیید موبایل، احراز دومرحله‌ای TOTP و صفحه‌های خطا/اطلاع).',
      'بستهٔ JAR ساخته‌شده (`negaresh-keycloak-theme.jar`) و راستی‌آزمایی‌شده روی کانتینر زندهٔ Keycloak 26.1.',
    ],
  },
  {
    phase: 'P5',
    title: 'نمودارهای SVG و کیت ارزیابی و آزمون',
    dateJalali: '۵ آذر ۱۴۰۵',
    dateGregorian: '2026-11-26',
    status: 'approved',
    packages: ['@negaresh/charts', '@negaresh/assessment'],
    highlights: [
      '۹ جزء نمودار SVG سرورمحور (`ChartFrame`, `IntervalBar`, `ProfileLine`, `Bar`, `Radar`, `Gauge`, `Sparkline`, `ReferenceLine`, `Band`) خوانا بدون جاوااسکریپت و همراه با جدول جایگزین.',
      '۱۲ جزء کیت ارزیابی (`QuestionItem`, `AnswerPage`, `AnswerProgress`, `StartForm`, `ResumeOrRestart`, `ResultSummary`, `ScoreTable`, `InterpretationBlock`, `ResultChart`, `ReportStatus`, `PrintLayout`, `SubmittedPage`).',
      'نمایش دوگانهٔ حرفه‌ای و آرام (بدون رنگ رز در نمای آرام) و هم‌ارزی کامل صفحه و PDF قطع A4 (`0.000%` اختلاف بصری).',
    ],
  },
  {
    phase: 'P4',
    title: 'بازخورد، لایه‌های شناور، ناوبری و نمایش داده',
    dateJalali: '۵ آذر ۱۴۰۵',
    dateGregorian: '2026-11-26',
    status: 'approved',
    packages: ['@negaresh/react'],
    highlights: [
      'اجزای بازخورد و وضعیت (`InlineAlert`, `Banner`, `Toast`, `Badge`, `StatusBadge`, `ProgressBar`, `Meter`, `UsageMeter`, `Spinner`, `GlobalLoadingBar`, `Skeleton`, `EmptyState`, `ErrorPage`).',
      'لایه‌های شناور دسترس‌پذیر (`Dialog`, `AlertDialog`, `Sheet`, `Popover`, `Tooltip`, `ContextualHelp`) با تبدیل خودکار به برگهٔ پایینی زیر ۹۰۰ پیکسل.',
      'ناوبری و نمایش داده (`SideNav`, `TabStrip`, `Tabs`, `Breadcrumbs`, `Pagination`, `Stepper`, `Disclosure`, `Accordion`, `UserMenu`, `Footer`, `DataTable`, `FilterBar`, `BulkActionBar`, `KeyValueList`, `StatTile`, `Timeline`, `DiffView`, `Avatar`, `VerifiedBadge`, `Card`, `List`, `Image`).',
    ],
  },
  {
    phase: 'P3',
    title: 'فیلدهای ورودی و فرم‌های فارسی',
    dateJalali: '۴ آذر ۱۴۰۵',
    dateGregorian: '2026-11-25',
    status: 'approved',
    packages: ['@negaresh/react'],
    highlights: [
      'فیلدهای بومی ایران: `PhoneField` (+989…)، `SerialField` / `CodeField` (چپ‌به‌راست)، `OTPField` (۶ رقم با چسباندن و شمارش معکوس)، `DatePicker` و `Calendar` جلالی (`PersianCalendar`, منطقهٔ زمانی تهران).',
      'ورودی‌های پایه و انتخابگرها: `TextField`, `TextArea`, `NumberField`, `SearchField`, `PasswordField`, `Select`, `ComboBox`, `Checkbox`, `RadioGroup`, `ChoiceCard`, `SegmentedControl`, `Switch`, `Slider`, `TimeField`, `FileUpload`, `DropZone`, `TagGroup`, `Form`, `FieldGroup`, `FormErrorSummary`.',
      'راهنمای زندهٔ آداپتور `@tanstack/react-form` و `zod` در `/guides/tanstack-form-zod`.',
    ],
  },
  {
    phase: 'P2',
    title: 'مبانی، کنش‌ها، آیکون‌ها و هم‌ارزی صفحهٔ مرجع',
    dateJalali: '۲۵ آبان ۱۴۰۵',
    dateGregorian: '2026-11-16',
    status: 'approved',
    packages: ['@negaresh/react', '@negaresh/icons'],
    highlights: [
      'اجزای پایه (`ThemeProvider`, `Stack`, `Inline`, `Grid`, `Container`, `Surface`, `Section`, `Divider`, `Text`, `Heading`, `Ltr`, `Code`, `VisuallyHidden`, `SkipLink`, `Icon`, `LogoSlot`) و کنش‌ها (`Button`, `LinkButton`, `IconButton`, `Link`, `ButtonGroup`, `Toolbar`, `ToggleButton`, `CopyButton`, `Menu`, `TopBar`, `AccountPill`).',
      'مجموعهٔ ۷۶ آیکون خطی در `@negaresh/icons` با پرچم `mirrored` برای قرینه‌سازی RTL (D-95) و بومی‌سازی کامل ۲۳ بستهٔ React Aria به فارسی (D-97).',
      'بازسازی صفحهٔ مرجع فعال‌سازی رجیستری با هم‌ارزی پیکسلی ۱۲/۱۲.',
    ],
  },
  {
    phase: 'P1',
    title: 'اسکلت مونوپو، توکن‌های DTCG و ابزارهای فارسی',
    dateJalali: '۲۳ آبان ۱۴۰۵',
    dateGregorian: '2026-11-14',
    status: 'approved',
    packages: ['@negaresh/tokens', '@negaresh/theme-company', '@negaresh/utils'],
    highlights: [
      '۱۱۸ متغیر CSS ساخته‌شده از DTCG 2025.10 با Style Dictionary v5 و آزمون خودکار ۵۶ جفت کنتراست در دو حالت روشن و تیره.',
      'بستهٔ `@negaresh/utils` با پوشش آزمون ≥ ۹۵٪ برای ارقام فارسی، تاریخ جلالی (تهران)، تومان (D-26)، شمارهٔ موبایل و سریال.',
      'پایهٔ سایت مستندات TanStack Start، پایپ‌لاین CI و کانتینر پایهٔ Playwright (`v1.65.0-noble`, D-96).',
    ],
  },
];
