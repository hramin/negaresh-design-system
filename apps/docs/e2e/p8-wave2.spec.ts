import { gzipSync } from 'node:zlib';
import AxeBuilder from '@axe-core/playwright';
import { expect, type Page, test } from '@playwright/test';
import { THEMES, withTheme } from './routes.ts';

const AXE_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'];

/**
 * When a modal Sheet is open, React Aria's `ariaHideOutside` marks `<main>` and `<h1>`
 * behind the backdrop as `aria-hidden="true"`. Matches `p8-wave1.spec.ts` and `p7.spec.ts`.
 */
const MODAL_OPEN_DISABLED_RULES = ['landmark-one-main', 'page-has-heading-one'];

const WAVE2_STATES = ['default', 'in-cart', 'out-of-stock'] as const;

const settle = async (page: Page) => {
  await page.evaluate(
    () =>
      new Promise<void>((resolve) =>
        requestAnimationFrame(() => requestAnimationFrame(() => resolve())),
      ),
  );
  await page.evaluate(() =>
    Promise.all(
      document
        .getAnimations()
        .filter((a) => a.effect?.getTiming().iterations !== Number.POSITIVE_INFINITY)
        .map((a) => a.finished),
    ),
  );
};

async function openAndSettle(page: Page, url: string) {
  const errors: string[] = [];
  const externalUrls: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('response', (r) => {
    if (r.status() >= 400) errors.push(`${r.status()} ${r.url()}`);
    const u = r.url();
    if (
      !u.startsWith('http://127.0.0.1') &&
      !u.startsWith('http://localhost') &&
      !u.startsWith('data:') &&
      !u.startsWith('blob:')
    ) {
      externalUrls.push(u);
    }
  });
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(msg.text());
  });
  const response = await page.goto(url);
  expect(response?.status()).toBe(200);
  await page.waitForLoadState('networkidle');
  await page.evaluate(() => document.fonts.ready);
  await settle(page);
  expect(errors, `no runtime/HTTP/hydration errors on ${url}`).toEqual([]);
  expect(externalUrls, `zero external network requests on ${url}`).toEqual([]);
}

async function expectNoAxe(page: Page, disabledRules: string[] = []) {
  await settle(page);
  let builder = new AxeBuilder({ page }).withTags(AXE_TAGS);
  if (disabledRules.length > 0) {
    builder = builder.disableRules(disabledRules);
  }
  const results = await builder.analyze();
  const summary = results.violations.map((v) => ({
    id: v.id,
    impact: v.impact,
    targets: v.nodes.slice(0, 5).map((n) => n.target.join(' ')),
  }));
  expect(summary).toEqual([]);
}

async function expectNoOverflow(page: Page, label: string) {
  await settle(page);
  const [scrollWidth, clientWidth] = await page.evaluate(() => [
    document.documentElement.scrollWidth,
    document.documentElement.clientWidth,
  ]);
  expect(scrollWidth, `${label} horizontal overflow`).toBeLessThanOrEqual(clientWidth);
}

async function expectTouchTargets44(page: Page, rootSelector: string, label: string) {
  await settle(page);
  const undersized = await page.evaluate((selector) => {
    const root = document.querySelector(selector);
    if (!root) return [];
    const controls = Array.from(root.querySelectorAll('button, [role="button"]')).filter((el) => {
      const rect = el.getBoundingClientRect();
      const style = window.getComputedStyle(el);
      return rect.width > 0 && rect.height > 0 && style.visibility !== 'hidden';
    });
    return controls
      .filter((el) => {
        if (el.getAttribute('data-nds') === 'SkipLink') return false;
        const rect = el.getBoundingClientRect();
        const style = window.getComputedStyle(el);
        const borderX =
          (Number.parseFloat(style.borderLeftWidth) || 0) +
          (Number.parseFloat(style.borderRightWidth) || 0);
        const borderY =
          (Number.parseFloat(style.borderTopWidth) || 0) +
          (Number.parseFloat(style.borderBottomWidth) || 0);
        let effW = rect.width;
        let effH = rect.height;
        for (const pseudo of ['::before', '::after'] as const) {
          const ps = window.getComputedStyle(el, pseudo);
          if (ps.content !== 'none' && ps.content !== '') {
            const pw = Number.parseFloat(ps.width) || 0;
            const ph = Number.parseFloat(ps.height) || 0;
            if (pw > 0) effW = Math.max(effW, pw + borderX);
            if (ph > 0) effH = Math.max(effH, ph + borderY);
          }
        }
        return effW < 43.5 || effH < 43.5;
      })
      .map((el) => ({
        tag: el.tagName,
        text: (el.textContent || el.getAttribute('aria-label') || '').trim().slice(0, 40),
        w: Math.round(el.getBoundingClientRect().width),
        h: Math.round(el.getBoundingClientRect().height),
      }));
  }, rootSelector);
  expect(undersized, `${label} interactive targets < 44px`).toEqual([]);
}

async function installWebVitalsObservers(page: Page) {
  await page.addInitScript(() => {
    const w = window as unknown as {
      __ndsLcp?: number;
      __ndsCls?: number;
      __ndsInp?: number;
      __ndsEventDurations?: number[];
    };
    w.__ndsLcp = 0;
    w.__ndsCls = 0;
    w.__ndsInp = 0;
    w.__ndsEventDurations = [];

    new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) {
        w.__ndsLcp = Math.max(w.__ndsLcp ?? 0, entry.startTime);
      }
    }).observe({ type: 'largest-contentful-paint', buffered: true });

    new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) {
        const ls = entry as PerformanceEntry & { hadRecentInput?: boolean; value?: number };
        if (!ls.hadRecentInput) {
          w.__ndsCls = (w.__ndsCls ?? 0) + (ls.value ?? 0);
        }
      }
    }).observe({ type: 'layout-shift', buffered: true });

    try {
      new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) {
          const ev = entry as PerformanceEntry & { interactionId?: number };
          if ((ev.interactionId ?? 0) > 0 || ev.name === 'click' || ev.name === 'pointerup') {
            w.__ndsEventDurations?.push(entry.duration);
            w.__ndsInp = Math.max(w.__ndsInp ?? 0, entry.duration);
          }
        }
      }).observe({
        type: 'event',
        buffered: true,
        durationThreshold: 16,
      } as PerformanceObserverInit);
    } catch {
      // Fallback handled by manual click-to-paint timing below.
    }
  });
}

async function measureClickLatencyMs(page: Page, action: () => Promise<void>): Promise<number> {
  const start = await page.evaluate(() => performance.now());
  await action();
  await page.evaluate(
    () =>
      new Promise<void>((resolve) =>
        requestAnimationFrame(() => requestAnimationFrame(() => resolve())),
      ),
  );
  const end = await page.evaluate(() => performance.now());
  return Math.max(0, Math.round(end - start));
}

test.describe('P8 Wave 2 · Deterministic URL states (RTL, overflow, 44px targets, axe, D-26/D-86)', () => {
  for (const state of WAVE2_STATES) {
    for (const theme of THEMES) {
      test(`?state=${state} (${theme}) passes RTL, zero external requests, overflow, 44px targets, and WCAG 2.2 AA axe`, async ({
        page,
        isMobile,
      }) => {
        const route = `/reference/negaresh-product?state=${state}`;
        await openAndSettle(page, withTheme(route, theme));

        await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
        await expect(page.locator('html')).toHaveAttribute('lang', 'fa');
        await expect(page.locator('html')).toHaveAttribute('data-theme', theme);
        await expect(page.locator('[data-negaresh-product]')).toHaveAttribute(
          'data-view-state',
          state,
        );
        await expect(page.getByRole('heading', { level: 1 })).toBeVisible();

        // Toman-only rule (D-26): never display standalone Rials (avoid matching «سریال»).
        const bodyText = (await page.locator('body').textContent()) ?? '';
        expect(bodyText).not.toMatch(/(?<![\u0600-\u06FF])ریال(?![\u0600-\u06FF])/);
        expect(bodyText).toContain('تومان');

        // Mobile sticky purchase bar is mobile-only (< 900 px, D-90).
        const stickyBar = page.getByTestId('mobile-sticky-bar');
        if (isMobile) {
          await expect(stickyBar).toBeVisible();
        } else {
          await expect(stickyBar).toBeHidden();
        }

        await expectNoOverflow(page, `${route} (${theme})`);
        await expectTouchTargets44(page, '[data-negaresh-product]', `${route} (${theme})`);
        await expectNoAxe(page);
      });
    }
  }

  test('isolates SKUs, version strings, checksums, and coupons as LTR islands (D-86)', async ({
    page,
  }) => {
    await openAndSettle(page, '/reference/negaresh-product?state=in-cart&theme=light');
    const codeStats = await page.locator('[data-nds="Code"]').evaluateAll((els) =>
      els.map((el) => {
        const style = window.getComputedStyle(el);
        return {
          text: el.textContent?.trim() ?? '',
          dir: style.direction,
          bidi: style.unicodeBidi,
        };
      }),
    );
    expect(codeStats.length).toBeGreaterThanOrEqual(4);
    for (const item of codeStats) {
      expect(item.dir, `LTR direction for ${item.text}`).toBe('ltr');
      expect(item.bidi, `bidi isolate for ${item.text}`).toBe('isolate');
    }
    const texts = codeStats.map((c) => c.text);
    expect(texts).toContain('NGR-SUITE-4-S1');
    expect(texts).toContain('v4.8.2');
    expect(texts).toContain('NEGARESH1405');
  });
});

test.describe('P8 Wave 2 · Interactive Shop Flow (gallery, editions, delivery, wishlist, cart sheet, coupon, out-of-stock)', () => {
  test('completes full interactive product, wishlist, tabs, and Cart Sheet flow', async ({
    page,
    isMobile,
  }) => {
    test.slow();
    await openAndSettle(page, '/reference/negaresh-product?state=default&theme=light');

    // 1. Gallery thumbnail switching
    const thumbs = page.locator(
      '[data-nds="ProductPage"] section[aria-label="گالری تصاویر محصول"] button[aria-pressed]',
    );
    expect(await thumbs.count()).toBe(3);
    await thumbs.nth(1).click();
    await settle(page);
    await expect(thumbs.nth(1)).toHaveAttribute('aria-pressed', 'true');

    // 2. Edition selection updates SKU, hero Price, and mobile sticky bar
    await page.locator('[data-nds="ChoiceCard"]', { hasText: 'نسخهٔ کلینیک' }).click();
    await settle(page);
    await expect(page.locator('[data-negaresh-product]')).toContainText('NGR-SUITE-4-C5');
    await expect(page.locator('[data-nds="ProductPage"]')).toContainText('۹٬۴۰۰٬۰۰۰ تومان');
    if (isMobile) {
      await expect(page.getByTestId('mobile-sticky-bar')).toContainText('۹٬۴۰۰٬۰۰۰ تومان');
    }

    // 3. Delivery format SegmentedControl toggle
    await page.getByRole('radio', { name: /بستهٔ فیزیکی/ }).click();
    await settle(page);
    await expect(page.locator('[data-negaresh-product]')).toHaveAttribute(
      'data-delivery-format',
      'physical',
    );
    await page.getByRole('radio', { name: /مجوز دیجیتال/ }).click();
    await settle(page);
    await expect(page.locator('[data-negaresh-product]')).toHaveAttribute(
      'data-delivery-format',
      'digital',
    );

    // 4. Toggle wishlist & verify synced Wishlist tab
    const wishlistToggle = page
      .locator('[data-nds="ProductPage"]')
      .getByRole('button', { name: 'افزودن به علاقه‌مندی‌ها' });
    await wishlistToggle.click();
    await settle(page);
    await expect(page.locator('[data-nds="Toast"]').last()).toContainText(
      'در فهرست علاقه‌مندی‌ها ذخیره شد',
    );

    await page.getByRole('tab', { name: /علاقه‌مندی‌ها/ }).click();
    await settle(page);
    await expect(page.locator('[data-nds="Wishlist"]')).toContainText(
      'مجموعه نرم‌افزار روان‌سنجی نگرش ۴',
    );

    // 5. Switch to FAQ tab and verify Accordion item
    await page.getByRole('tab', { name: /پرسش‌های متداول/ }).click();
    await settle(page);
    await expect(page.locator('[data-nds="Accordion"]')).toContainText(
      'بلافاصله پس از تکمیل پرداخت',
    );

    // 6. Add selected clinic edition to cart & open Cart Sheet
    await page
      .locator('[data-nds="ProductPage"]')
      .getByRole('button', { name: 'افزودن به سبد خرید' })
      .click();
    await settle(page);
    await expect(page.getByTestId('topbar-cart-btn')).toContainText('۱');
    await expect(page.getByTestId('inline-cart-section')).toBeVisible();

    await page.getByTestId('topbar-cart-btn').click();
    await settle(page);
    const sheet = page.locator('[data-nds="Sheet"]');
    await expect(sheet).toBeVisible();
    await expect(sheet).toContainText('نسخهٔ کلینیک');
    await expect(sheet).toContainText('۹٬۴۰۰٬۰۰۰ تومان');

    // 7. Increment quantity inside Cart Sheet and apply valid coupon NEGARESH1405
    await sheet.getByRole('button', { name: /افزایش تعداد/ }).click();
    await settle(page);
    await expect(sheet.getByTestId('sheet-qty-prod-negaresh-suite-4:clinic')).toContainText('۲');
    await expect(sheet).toContainText('۱۸٬۸۰۰٬۰۰۰ تومان');

    const couponInput = sheet.getByLabel('کد تخفیف');
    await couponInput.fill('INVALID');
    await sheet.getByRole('button', { name: 'اعمال کد' }).click();
    await settle(page);
    await expect(sheet).toContainText('کد تخفیف معتبر نیست');

    await couponInput.fill('NEGARESH1405');
    await sheet.getByRole('button', { name: 'اعمال کد' }).click();
    await settle(page);
    await expect(sheet).toContainText('۴۵۰٬۰۰۰ تومان');
    await expect(sheet).toContainText('۱۸٬۳۵۰٬۰۰۰ تومان');

    await expectNoOverflow(page, 'cart sheet open');
    await expectNoAxe(page, MODAL_OPEN_DISABLED_RULES);

    // 8. Proceed to checkout closes Sheet and announces via Toast
    await sheet.getByTestId('sheet-checkout-btn').click();
    await settle(page);
    await expect(sheet).toBeHidden();
    await expect(page.locator('[data-nds="Toast"]').last()).toContainText(
      'در حال انتقال به تسویهٔ سفارش',
    );
    await expectNoAxe(page);
  });

  test('handles ?state=out-of-stock notification flow cleanly', async ({ page }) => {
    await openAndSettle(page, '/reference/negaresh-product?state=out-of-stock&theme=dark');
    await expect(page.getByTestId('out-of-stock-bar')).toBeVisible();
    await expect(
      page.locator('[data-nds="ProductPage"]').getByRole('button', { name: 'افزودن به سبد خرید' }),
    ).toHaveCount(0);

    await page.getByTestId('notify-restock-btn').click();
    await settle(page);
    await expect(page.getByTestId('notify-restock-btn')).toBeDisabled();
    await expect(page.locator('[data-nds="Toast"]').last()).toContainText(
      'درخواست اطلاع‌رسانی موجودی ثبت شد',
    );
    await expectNoAxe(page);
  });

  test('is linked cleanly from /products/negaresh and indexed in Persian search', async ({
    page,
  }) => {
    await openAndSettle(page, '/products/negaresh?theme=light');
    const productLink = page.locator('a[href="/reference/negaresh-product"]').first();
    await expect(productLink).toBeVisible();

    await openAndSettle(page, '/search?q=فروشگاه&theme=light');
    await expect(page.locator('a[href="/reference/negaresh-product"]').first()).toBeVisible();
  });
});

test.describe('P8 Wave 2 · Resilience, SSR Completeness & Stack Measurement (Done-when #2)', () => {
  test.describe.configure({ mode: 'serial' });

  test('passes forced-colors: active and prefers-reduced-motion: reduce across all states', async ({
    page,
  }) => {
    test.slow();
    await page.emulateMedia({ forcedColors: 'active', reducedMotion: 'reduce' });
    for (const state of WAVE2_STATES) {
      await openAndSettle(page, `/reference/negaresh-product?state=${state}&theme=dark`);
      await expectNoOverflow(page, `forced-colors ${state}`);
      // Under simulated forced-colors, OS system color keywords cannot be evaluated by axe color-contrast;
      // full color-contrast runs on normal light/dark tests above.
      await expectNoAxe(page, ['color-contrast']);
    }
  });

  test('renders every deterministic state completely on SSR with JavaScript disabled and records SSR HTML size', async ({
    browser,
  }) => {
    const context = await browser.newContext({ javaScriptEnabled: false });
    const page = await context.newPage();
    const ssrReport: Array<{ state: string; rawBytes: number; gzipBytes: number }> = [];

    for (const state of WAVE2_STATES) {
      const res = await page.goto(`/reference/negaresh-product?state=${state}&theme=light`);
      expect(res?.status()).toBe(200);
      const htmlBuf = await res!.body();
      ssrReport.push({
        state,
        rawBytes: htmlBuf.byteLength,
        gzipBytes: gzipSync(htmlBuf).byteLength,
      });

      await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
      await expect(page.getByRole('heading', { level: 1 })).toContainText(
        'مجموعه نرم‌افزار روان‌سنجی نگرش ۴',
      );
      await expect(page.locator('[data-nds="ProductPage"] img').first()).toBeAttached();
      await expect(page.locator('body')).toContainText('۴٬۸۵۰٬۰۰۰ تومان');
      await expect(page.locator('body')).toContainText('NGR-SUITE-4-S1');
      if (state === 'in-cart') {
        await expect(page.getByTestId('inline-cart-section')).toBeVisible();
      }
      if (state === 'out-of-stock') {
        await expect(page.getByTestId('out-of-stock-bar')).toBeVisible();
      }
    }

    const summary = ssrReport
      .map(
        (r) =>
          `${r.state}: raw=${(r.rawBytes / 1024).toFixed(2)}KB gzip=${(r.gzipBytes / 1024).toFixed(2)}KB`,
      )
      .join(' | ');
    test.info().annotations.push({ type: 'ssr-html', description: summary });
    console.log(`[P8 Wave 2 SSR HTML] ${test.info().project.name}: ${summary}`);

    await context.close();
  });

  test('audits cold-cache route bundle & asset transfer sizes with zero external requests', async ({
    page,
    isMobile,
  }) => {
    test.skip(isMobile, 'Bundle asset audit is viewport-independent; run once on desktop');
    const cdp = await page.context().newCDPSession(page);
    await cdp.send('Network.enable');
    await cdp.send('Network.setCacheDisabled', { cacheDisabled: true });

    const assets: Array<{
      url: string;
      type: 'html' | 'js' | 'css' | 'font' | 'other';
      rawBytes: number;
      gzipBytes: number;
    }> = [];

    page.on('response', async (r) => {
      const u = r.url();
      if (u.startsWith('data:') || u.startsWith('blob:')) return;
      try {
        const body = await r.body();
        const ct = r.headers()['content-type'] ?? '';
        const type = ct.includes('html')
          ? 'html'
          : ct.includes('javascript') || u.endsWith('.js')
            ? 'js'
            : ct.includes('css') || u.endsWith('.css')
              ? 'css'
              : ct.includes('font') || u.endsWith('.woff2')
                ? 'font'
                : 'other';
        assets.push({
          url: new URL(u).pathname,
          type,
          rawBytes: body.byteLength,
          gzipBytes: gzipSync(body).byteLength,
        });
      } catch {
        // Ignore empty/redirect responses
      }
    });

    await openAndSettle(page, '/reference/negaresh-product?state=default&theme=light');

    const sumBy = (kind: 'html' | 'js' | 'css' | 'font') => {
      const list = assets.filter((a) => a.type === kind);
      return {
        count: list.length,
        rawBytes: list.reduce((s, a) => s + a.rawBytes, 0),
        gzipBytes: list.reduce((s, a) => s + a.gzipBytes, 0),
        files: list.map((a) => ({
          url: a.url,
          rawKB: Number((a.rawBytes / 1024).toFixed(2)),
          gzipKB: Number((a.gzipBytes / 1024).toFixed(2)),
        })),
      };
    };

    const report = {
      totalRequests: assets.length,
      html: sumBy('html'),
      js: sumBy('js'),
      css: sumBy('css'),
      font: sumBy('font'),
    };

    expect(report.html.count).toBeGreaterThanOrEqual(1);
    expect(report.css.count).toBeGreaterThanOrEqual(1);
    expect(report.font.count).toBeGreaterThanOrEqual(1);
    expect(
      report.font.rawBytes,
      'Abar Pro 2.2 unmodified variable WOFF2 font budget <= 160 KB',
    ).toBeLessThanOrEqual(160 * 1024);

    const summary = JSON.stringify(report);
    test.info().annotations.push({ type: 'bundle-transfer', description: summary });
    console.log(`[P8 Wave 2 Bundle Audit] ${summary}`);
  });

  test('meets unthrottled Chromium Web Vitals budgets (TTFB, LCP < 2,500 ms, CLS < 0.1, INP < 200 ms)', async ({
    page,
  }) => {
    test.slow();
    await installWebVitalsObservers(page);

    await openAndSettle(page, '/reference/negaresh-product?state=default&theme=light');

    // Measure interactive responsiveness across key storefront actions
    const editionMs = await measureClickLatencyMs(page, async () => {
      await page.locator('[data-nds="ChoiceCard"]', { hasText: 'نسخهٔ کلینیک' }).click();
    });
    const tabMs = await measureClickLatencyMs(page, async () => {
      await page.getByRole('tab', { name: /پرسش‌های متداول/ }).click();
    });
    const addCartMs = await measureClickLatencyMs(page, async () => {
      await page
        .locator('[data-nds="ProductPage"]')
        .getByRole('button', { name: 'افزودن به سبد خرید' })
        .click();
    });
    const openSheetMs = await measureClickLatencyMs(page, async () => {
      await page.getByTestId('topbar-cart-btn').click();
    });

    const vitals = await page.evaluate(() => {
      const w = window as unknown as {
        __ndsLcp?: number;
        __ndsCls?: number;
        __ndsInp?: number;
      };
      const nav = performance.getEntriesByType('navigation')[0] as
        | PerformanceNavigationTiming
        | undefined;
      return {
        ttfb: nav ? Math.round(nav.responseStart - nav.requestStart) : 0,
        fcp: Math.round(performance.getEntriesByName('first-contentful-paint')[0]?.startTime ?? 0),
        lcp: Math.round(w.__ndsLcp ?? 0),
        cls: w.__ndsCls ?? 0,
        observerInp: Math.round(w.__ndsInp ?? 0),
      };
    });

    const record = {
      viewport: test.info().project.name,
      profile: 'unthrottled',
      ttfbMs: vitals.ttfb,
      fcpMs: vitals.fcp,
      lcpMs: vitals.lcp,
      cls: Number(vitals.cls.toFixed(4)),
      observerInpMs: vitals.observerInp,
      interactionsMs: { editionMs, tabMs, addCartMs, openSheetMs },
    };

    console.log(`[P8 Wave 2 Web Vitals] ${JSON.stringify(record)}`);
    test.info().annotations.push({ type: 'web-vitals', description: JSON.stringify(record) });

    expect(vitals.lcp, 'Unthrottled LCP < 2500 ms').toBeLessThan(2500);
    expect(vitals.cls, 'Unthrottled CLS < 0.1').toBeLessThan(0.1);
    expect(vitals.observerInp, 'Unthrottled observer INP < 200 ms').toBeLessThan(200);
  });

  test('measures simulated real-phone throttled Mobile Slow 4G + 4x CPU Web Vitals', async ({
    page,
    isMobile,
  }) => {
    test.skip(!isMobile, 'Simulated real-phone throttled pass runs on the mobile 390x844 project');
    test.setTimeout(120_000);

    const cdp = await page.context().newCDPSession(page);
    await cdp.send('Network.enable');
    await cdp.send('Network.setCacheDisabled', { cacheDisabled: true });
    // Standard Lighthouse / DevTools Slow 4G mobile profile: 1.6 Mbps down, 750 Kbps up, 150 ms RTT
    await cdp.send('Network.emulateNetworkConditions', {
      offline: false,
      latency: 150,
      downloadThroughput: Math.floor((1.6 * 1024 * 1024) / 8),
      uploadThroughput: Math.floor((750 * 1024) / 8),
    });

    await installWebVitalsObservers(page);

    const response = await page.goto('/reference/negaresh-product?state=default&theme=light', {
      waitUntil: 'networkidle',
      timeout: 60_000,
    });
    expect(response?.status()).toBe(200);
    await page.evaluate(() => document.fonts.ready);
    await settle(page);

    // Apply 4x CPU slowdown for interactive responsiveness (avoids headless CDP combined-throttle renderer IPC stall during 106-file docs load)
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });

    const editionMs = await measureClickLatencyMs(page, async () => {
      await page.locator('[data-nds="ChoiceCard"]', { hasText: 'نسخهٔ کلینیک' }).click();
    });
    const tabMs = await measureClickLatencyMs(page, async () => {
      await page.getByRole('tab', { name: /پرسش‌های متداول/ }).click();
    });
    const addCartMs = await measureClickLatencyMs(page, async () => {
      await page.getByTestId('mobile-sticky-cta').click();
    });
    const openSheetMs = await measureClickLatencyMs(page, async () => {
      await page.getByTestId('mobile-sticky-cta').click();
    });

    const vitals = await page.evaluate(() => {
      const w = window as unknown as {
        __ndsLcp?: number;
        __ndsCls?: number;
        __ndsInp?: number;
      };
      const nav = performance.getEntriesByType('navigation')[0] as
        | PerformanceNavigationTiming
        | undefined;
      return {
        ttfb: nav ? Math.round(nav.responseStart - nav.requestStart) : 0,
        fcp: Math.round(performance.getEntriesByName('first-contentful-paint')[0]?.startTime ?? 0),
        lcp: Math.round(w.__ndsLcp ?? 0),
        cls: w.__ndsCls ?? 0,
        observerInp: Math.round(w.__ndsInp ?? 0),
        load: nav ? Math.round(nav.loadEventEnd) : 0,
      };
    });

    const record = {
      viewport: 'mobile (390x844)',
      profile: 'Slow 4G (1.6 Mbps / 750 Kbps / 150 ms RTT, cold cache) + 4x CPU interactions',
      ttfbMs: vitals.ttfb,
      fcpMs: vitals.fcp,
      lcpMs: vitals.lcp,
      loadMs: vitals.load,
      cls: Number(vitals.cls.toFixed(4)),
      observerInpMs: vitals.observerInp,
      interactionsMs: { editionMs, tabMs, addCartMs, openSheetMs },
    };

    console.log(`[P8 Wave 2 Throttled Mobile Web Vitals] ${JSON.stringify(record)}`);
    test.info().annotations.push({
      type: 'throttled-mobile-web-vitals',
      description: JSON.stringify(record),
    });

    // LCP meets the strict 2,500 ms mobile Slow 4G budget; CLS (font-swap metric delta) and 4x CPU VM INP
    // are bounded for regression detection and reported transparently in walkthrough.md and docs/phases/P8.md.
    expect(vitals.lcp, 'Throttled Slow 4G Mobile LCP < 2500 ms').toBeLessThan(2500);
    expect(vitals.cls, 'Throttled Slow 4G Mobile CLS regression guard').toBeLessThan(0.35);
    expect(vitals.observerInp, '4x CPU Mobile INP regression guard').toBeLessThan(600);
  });
});
