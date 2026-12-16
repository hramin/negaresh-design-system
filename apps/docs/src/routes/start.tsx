import { Badge, Heading, Inline, InlineAlert, Ltr, Section, Stack, Surface, Text } from '@negaresh/react';
import { createFileRoute, Link } from '@tanstack/react-router';
import styles from '../components/Page.module.css';
import { CodeBlock } from '../docs/ui.tsx';
import fStyles from './foundations/foundations.module.css';

export const Route = createFileRoute('/start')({
  head: () => ({ meta: [{ title: 'شروع کار · دیزاین سیستم نگرش' }] }),
  component: StartPage,
});

const INSTALL_SNIPPET = `# بسته‌های پایه برای همهٔ محصولات شرکتی (رجیستری، سایت اصلی نگرش، پلتفرم آزمون)
pnpm add @negaresh/tokens@1.1.0 @negaresh/theme-company@1.1.0 @negaresh/react@1.1.0 @negaresh/icons@1.1.0 @negaresh/utils@1.1.0

# بسته‌های اختیاری بر اساس نیاز محصول:
pnpm add @negaresh/patterns@1.1.0
pnpm add @negaresh/charts@1.1.0 @negaresh/assessment@1.1.0`;

const CSS_SNIPPET = `/* app.css — ترتیب الزامی لایه‌های آبشاری NDS در بسته‌های ساخته‌شدهٔ ۱.۱.۰ (CLAUDE.md §6) */
/* ۱) پوستهٔ شرکتی (توکن‌ها + ابَر پرو ۲٫۲ خودمیزبان + فونت جایگزین هم‌اندازه + ترتیب @layer) */
@import "@negaresh/theme-company";

/* ۲) استایل بسته‌های نصب‌شده (خارج از مونوپو باید صریح وارد شوند) */
@import "@negaresh/react/styles.css";
@import "@negaresh/charts/styles.css";      /* فقط پلتفرم آزمون / گزارش‌ها */
@import "@negaresh/assessment/styles.css";  /* فقط پلتفرم آزمون / روانما */
@import "@negaresh/patterns/styles.css";    /* در صورت استفاده از @negaresh/patterns */

/* ۳) استایل اختصاصی محصول همیشه پس از لایه‌های @layer nds.* قرار می‌گیرد */`;

const ROOT_SNIPPET = `import {
  ThemeProvider,
  ReactAriaLocalizationScript,
  parseThemeChoice,
  readThemeCookie,
  serializeThemeCookie,
  themeAttribute,
} from '@negaresh/react';
import { faMessages } from '@negaresh/react/messages/fa';
import abarProWoff2 from '@negaresh/theme-company/fonts/Abar-VF.woff2?url';

// ۱) روی سرور: کوکی تم را بخوانید و data-theme را روی <html> بنشانید (بدون پرش رنگی)
const initialTheme = readThemeCookie(request.headers.get('cookie')) ?? 'system';

export function Document({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fa" dir="rtl" data-theme={themeAttribute(initialTheme)}>
      <head>
        {/* پیش‌بارگذاری فونت خودمیزبان ابَر پرو ۲٫۲ (۱۵۰٫۱۳ KB، بدون CDN خارجی) */}
        <link rel="preload" as="font" type="font/woff2" href={abarProWoff2} crossOrigin="anonymous" />
        {/* ۲) ترجمهٔ فارسی داخلی ۲۳ بستهٔ React Aria پیش از hydration (D-97) */}
        <ReactAriaLocalizationScript />
      </head>
      <body>
        <ThemeProvider
          messages={faMessages}
          defaultTheme={initialTheme}
          onThemeChange={(choice) => {
            document.cookie = serializeThemeCookie(choice);
          }}
        >
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}`;

const FORMATTING_SNIPPET = `import { formatDate, formatPrice, maskPhone, normalizeSerial } from '@negaresh/utils';
import { Code, Ltr } from '@negaresh/react';

// تاریخ جلالی با منطقهٔ زمانی تهران (هرگز منطقهٔ مرورگر)
const jalali = formatDate('2026-11-13T13:34:00Z');
// قیمت فقط به تومان با ارقام فارسی (D-26)
const price = formatPrice(490000);
// شمارهٔ ماسک‌شده برای حفظ حریم خصوصی
const phone = maskPhone('+989123456789');
// ایزوله‌سازی کدهای لاتین در متن فارسی (D-86)
const serialNode = <Code>{normalizeSerial('n25ag emv0k')}</Code>;`;

function StartPage() {
  return (
    <article className={styles.page}>
      <header className={styles.header}>
        <Inline gap="2" align="center">
          <Badge tone="accent" size="sm">
            راهنمای راه‌اندازی و تحویل v1.1.0
          </Badge>
          <Badge tone="neutral" size="sm">
            React 19 · TanStack Start · SSR
          </Badge>
        </Inline>
        <Heading level={1}>شروع کار با دیزاین سیستم نگرش</Heading>
        <Text as="p" size="lg" tone="muted" leading="text" measure>
          چگونه بسته‌های نسخهٔ <Ltr>1.1.0</Ltr> از <Ltr>@negaresh/*</Ltr> را در برنامه‌های محصولی
          (رجیستری، فروشگاه و مجلهٔ نگرش، پلتفرم آزمون و روانما) نصب، پیکربندی و بدون پرش تم یا CLS
          در رندر سرور (SSR) اجرا کنیم. راهنمای کامل تحویل تیم‌های محصول در{' '}
          <code className={styles.code}>docs/handoff-v1.md</code> نگهداری می‌شود.
        </Text>
      </header>

      <section className={styles.section} aria-labelledby="step-install">
        <Heading level={2} id="step-install">
          ۱. نصب بسته‌ها
        </Heading>
        <Text as="p" size="md" tone="muted" leading="text" measure>
          تمامی بسته‌ها به‌صورت ESM خالص، با TypeScript سخت‌گیرانه و ایمن برای رندر سرور منتشر
          می‌شوند و هیچ وابستگی به فریم‌ورک مسیریابی خاصی ندارند.
        </Text>
        <CodeBlock code={INSTALL_SNIPPET} label="نصب با pnpm" copyLabel="کپی دستور نصب" />
      </section>

      <section className={styles.section} aria-labelledby="step-css">
        <Heading level={2} id="step-css">
          ۲. فونت خودمیزبان، مجوز فونت‌ایران، حفاظ CLS و ترتیب لایه‌های CSS
        </Heading>
        <Text as="p" size="md" tone="muted" leading="text" measure>
          بستهٔ <code className={styles.code}>@negaresh/theme-company</code> به‌طور یکجا متغیرهای
          توکن (<code className={styles.code}>company.css</code>)، فونت متغیر رسمی و تغییرنیافتهٔ{' '}
          <strong>ابَر پرو ۲٫۲</strong> (<Ltr>Abar-VF.woff2</Ltr>، ۱۵۰٫۱۳ کیلوبایت، بدون CDN خارجی)،
          قواعد <code className={styles.code}>@font-face</code> جایگزین هم‌اندازه برای جلوگیری از
          پرش چیدمان روی شبکهٔ Slow 4G و ترتیب لایه‌های{' '}
          <code className={styles.codeWrap}>
            @layer nds.reset, nds.foundation, nds.components, nds.patterns, nds.utilities
          </code>{' '}
          را بارگذاری می‌کند. در بسته‌های ساخته‌شدهٔ <Ltr>1.1.0</Ltr>، فایل‌های{' '}
          <code className={styles.code}>styles.css</code> هر بسته را بلافاصله پس از پوسته وارد کنید.
        </Text>
        <InlineAlert tone="warning" title="بستهٔ خصوصی و الزام مجوز فونت‌ایران (Abar Pro 2.2)">
          بستهٔ <code className={styles.code}>@negaresh/theme-company</code> حاوی فونت تجاری ابَر پرو
          است و باید همیشه خصوصی بماند (هرگز در npm یا مخزن عمومی منتشر نشود). پیش از انتشار تولیدی،
          کد ۶ رقمی مجوز فونت‌ایران را در{' '}
          <code className={styles.code}>packages/theme-company/fonts/FontLicense.txt</code> و توضیح
          حفظ‌شدهٔ <code className={styles.code}>packages/theme-company/src/fonts.css</code> ثبت
          کنید؛ در صورت خرید مجوز مجزا برای هر محصول یا دامنه، هر برنامه باید فایل{' '}
          <code className={styles.code}>FontLicense.txt</code> اختصاصی خود را در{' '}
          <code className={styles.code}>public/</code> قرار دهد.
        </InlineAlert>
        <CodeBlock code={CSS_SNIPPET} label="ترتیب وارد کردن CSS در محصول" copyLabel="کپی CSS" />
      </section>

      <section className={styles.section} aria-labelledby="step-provider">
        <Heading level={2} id="step-provider">
          ۳. <Ltr>ThemeProvider</Ltr>، کوکی تم SSR و بومی‌سازی React Aria
        </Heading>
        <Text as="p" size="md" tone="muted" leading="text" measure>
          برای جلوگیری از پرش حالت روشن/تیره در نخستین رندر، مقدار کوکی{' '}
          <code className={styles.code}>nds-theme</code> را روی سرور بخوانید و همان را روی{' '}
          <code className={styles.code}>data-theme</code> تگ <code className={styles.code}>html</code>{' '}
          و ویژگی <code className={styles.code}>defaultTheme</code> در{' '}
          <code className={styles.code}>ThemeProvider</code> بگذارید.
        </Text>
        <CodeBlock
          code={ROOT_SNIPPET}
          label="سند ریشه (SSR + ThemeProvider + D-97 + Font Preload)"
          copyLabel="کپی نمونهٔ ریشه"
        />
        <InlineAlert tone="info" title="پیام‌های فارسی کامپوننت‌ها (D-94 و D-97)">
          کامپوننت‌های NDS هیچ رشتهٔ ثابت فارسی درون کد ندارند. مجموعهٔ{' '}
          <code className={styles.code}>faMessages</code> از{' '}
          <code className={styles.code}>@negaresh/react/messages/fa</code> آمادهٔ استفاده است و
          تگ <code className={styles.code}>ReactAriaLocalizationScript</code> پیام‌های صفحه‌خوان ۲۳
          بستهٔ داخلی React Aria را پیش از hydration به فارسی تنظیم می‌کند.
        </InlineAlert>
      </section>

      <section className={styles.section} aria-labelledby="step-utils">
        <Heading level={2} id="step-utils">
          ۴. قالب‌بندی اعداد، تاریخ جلالی، تومان و کدهای لاتین
        </Heading>
        <Text as="p" size="md" tone="muted" leading="text" measure>
          هرگز تاریخ، تومان، شمارهٔ موبایل یا سریال را به‌صورت دستی قالب‌بندی نکنید؛ همهٔ توابع
          تست‌شده در <code className={styles.code}>@negaresh/utils</code> هستند.
        </Text>
        <CodeBlock code={FORMATTING_SNIPPET} label="نمونهٔ @negaresh/utils" copyLabel="کپی نمونه" />
      </section>

      <section className={styles.section} aria-labelledby="step-handoff">
        <Heading level={2} id="step-handoff">
          ۵. تحویل به تیم‌های محصول، بهداشت باندل و چک‌لیست پیش از تولید
        </Heading>
        <Text as="p" size="md" tone="muted" leading="text" measure>
          پشتهٔ فنی رسمی همهٔ محصولات روی <strong>TanStack Start 1.x + React 19</strong> قفل شده است
          (فاز P8). برای نگهداری LCP زیر ۲٫۵ ثانیه روی موبایل، برنامه‌های محصولی نباید کد پوستهٔ
          مستندات، فهرست جست‌وجو یا <code className={styles.code}>@negaresh/*/fixtures</code> را در
          باندل تولیدی وارد کنند و باید پشت nginx داخلی با HTTP/2 و فشرده‌سازی Brotli/gzip سرو شوند.
        </Text>
        <InlineAlert tone="warning" title="چک‌لیست الزامی دستگاه واقعی پیش از انتشار محصول">
          پیش از عرضهٔ عمومی هر محصول، چک‌لیست دستی <code className={styles.code}>docs/handoff-v1.md</code>{' '}
          شامل آزمون صفحه‌خوان (NVDA/Firefox، VoiceOver/iOS، TalkBack/Android)، گوشی اندروید
          اقتصادی واقعی، Windows High Contrast، بزرگ‌نمایی ۲۰۰٪ / عرض ۳۲۰px، تکمیل خودکار پیامک OTP
          و استقرار فایل <code className={styles.code}>negaresh-keycloak-theme.jar</code> روی Keycloak 26+
          را تکمیل کنید.
        </InlineAlert>
      </section>

      <section className={styles.section} aria-labelledby="next-links">
        <Heading level={2} id="next-links">
          گام‌های بعدی و منابع تحویل
        </Heading>
        <div className={fStyles.grid3}>
          <Surface>
            <Section>
              <Stack gap="2">
                <Heading level={3}>نقشهٔ الگوها به تفکیک محصول</Heading>
                <Text size="sm" tone="muted">
                  رجیستری، فروشگاه و مجلهٔ نگرش، پلتفرم آزمون و جایگاه برند روانما با صفحه‌های مرجع.
                </Text>
                <Link to="/products" className={styles.link}>
                  مشاهدهٔ راهنمای محصولات
                </Link>
              </Stack>
            </Section>
          </Surface>
          <Surface>
            <Section>
              <Stack gap="2">
                <Heading level={3}>یادداشت‌های انتشار و مهاجرت v1.1.0</Heading>
                <Text size="sm" tone="muted">
                  گزارش تغییرات تمامی ۱۱ بسته، مهاجرت از پشتهٔ قدیم و تاریخچهٔ فازهای P1 تا P8.
                </Text>
                <Link to="/changelog" className={styles.link}>
                  مشاهدهٔ تاریخچهٔ تغییرات
                </Link>
              </Stack>
            </Section>
          </Surface>
          <Surface>
            <Section>
              <Stack gap="2">
                <Heading level={3}>آداپتور فرم و توکن‌ها</Heading>
                <Text size="sm" tone="muted">
                  اتصال فیلدهای NDS به TanStack Form و Zod v4 در کنار ۱۲۱ متغیر CSS.
                </Text>
                <Inline gap="3">
                  <Link to="/guides/tanstack-form-zod" className={styles.link}>
                    راهنمای فرم
                  </Link>
                  <Link to="/tokens" className={styles.link}>
                    همهٔ توکن‌ها
                  </Link>
                </Inline>
              </Stack>
            </Section>
          </Surface>
        </div>
      </section>
    </article>
  );
}
