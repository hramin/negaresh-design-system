import AxeBuilder from '@axe-core/playwright';
import { expect, type Page, test } from '@playwright/test';
import { THEMES, withTheme } from './routes.ts';

const AXE_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'];

const WAVE3_ROUTES = [
  {
    name: 'article-open',
    path: '/reference/negaresh-article',
    rootSelector: '[data-negaresh-magazine="article"]',
  },
  {
    name: 'article-voted',
    path: '/reference/negaresh-article?poll=voted',
    rootSelector: '[data-negaresh-magazine="article"]',
  },
  {
    name: 'expert-profile',
    path: '/reference/negaresh-expert',
    rootSelector: '[data-negaresh-magazine="expert"]',
  },
] as const;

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
    const w = window as unknown as { __ndsLcp?: number; __ndsCls?: number };
    w.__ndsLcp = 0;
    w.__ndsCls = 0;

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
  });
}

test.describe('P8 Wave 3 · Negaresh Magazine (article + expert profile)', () => {
  test('interactive article flow: poll voting, FAQ accordion, copy/share toast, and navigation to expert profile', async ({
    page,
    isMobile,
  }) => {
    await openAndSettle(page, '/reference/negaresh-article?theme=light');

    // Verify rich editorial structure: heading, Jalali dates, Persian reading time, VerifiedBadge with Persian licence number.
    await expect(page.getByRole('heading', { level: 1 })).toContainText('گزارش‌دهی دوگانه');
    await expect(page.locator('[data-nds="ArticlePage"]')).toBeVisible();
    await expect(page.locator('[data-nds="ContentBlocks"]')).toBeVisible();
    await expect(page.locator('[data-nds="VerifiedBadge"]').first()).toContainText('۱۸۴۹۲');
    await expect(page.getByText(/دقیقه مطالعه/).first()).toBeVisible();
    await expect(page.getByText(/۱۴۰۵/).first()).toBeVisible();

    // 1. Copy/share triggers Toast confirmation.
    const shareTrigger = isMobile
      ? page.getByTestId('mobile-share-btn')
      : page.getByTestId('masthead-share-btn');
    await shareTrigger.click();
    const toastRegion = page.locator('[data-nds="ToastRegion"]');
    await expect(toastRegion).toContainText('پیوند مقاله کپی شد');
    await expectNoAxe(page);

    // 2. Expand FAQ Accordion inside ContentBlocks.
    const faqButton = page
      .locator('[data-nds="ContentBlocks"] [data-nds="Accordion"]')
      .getByRole('button')
      .first();
    await faqButton.click();
    await expect(faqButton).toHaveAttribute('aria-expanded', 'true');

    // 3. Interactive inline Poll voting reveals Persian percentages, clinical expert note, live status, and Toast.
    const pollRegion = page.getByTestId('article-poll');
    const voteBtn = pollRegion.getByRole('button', { name: 'ثبت رأی' });
    await expect(voteBtn).toBeDisabled();
    await pollRegion.locator('label', { hasText: /نمودار بازه‌ای/ }).click();
    await expect(voteBtn).toBeEnabled();
    await voteBtn.click();

    await expect(pollRegion.getByText('رأی شما با موفقیت ثبت شد.')).toBeVisible();
    await expect(pollRegion.getByText('توضیح متخصص')).toBeVisible();
    await expect(pollRegion.getByText(/٪/).first()).toBeVisible();
    await expect(toastRegion).toContainText('رأی شما در نظرسنجی ثبت شد');
    await expectNoOverflow(page, 'article-after-poll-vote');
    await expectNoAxe(page);

    // 4. Navigate from verified author card to expert profile.
    await page.getByTestId('author-profile-cta').click();
    await expect(page).toHaveURL(/\/reference\/negaresh-expert/);
    await page.waitForLoadState('networkidle');
    await settle(page);

    await expect(page.getByRole('heading', { level: 1 })).toContainText('دکتر سارا رضایی');
    await expect(page.locator('[data-nds="ExpertProfile"]')).toBeVisible();
    await expect(page.locator('[data-nds="VerifiedBadge"]').first()).toContainText('۱۸۴۹۲');
    await expectNoOverflow(page, 'expert-profile-navigated');
    await expectNoAxe(page);
  });

  test('interactive expert profile flow: credentials, privacy, authored tabs, share toast, and navigation back to article', async ({
    page,
    isMobile,
  }) => {
    await openAndSettle(page, '/reference/negaresh-expert?theme=light');

    // Verify ExpertProfile, VerifiedBadge with Persian licence number, KeyValueList credentials, and privacy notice.
    await expect(page.locator('[data-nds="ExpertProfile"]')).toBeVisible();
    await expect(page.locator('[data-nds="VerifiedBadge"]').first()).toContainText('۱۸۴۹۲');
    await expect(page.locator('[data-nds="KeyValueList"]')).toContainText('PCO-IR-18492');
    await expect(page.getByText('حفظ حریم خصوصی متخصصان')).toBeVisible();

    // Ensure no public private contact details appear in the expert profile content.
    const expertBodyText = (await page.locator('main').textContent()) ?? '';
    expect(expertBodyText).not.toMatch(/\+98\d{10}|09\d{9}|@[\w.-]+\.\w+/);

    // Switch authored content tabs: همهٔ انواع → یادداشت (1) → مقاله (3).
    const tabList = page.locator('[data-nds="ExpertProfile"] [role="tablist"]');
    const visiblePanelCards = page.locator(
      '[data-nds="ExpertProfile"] [role="tabpanel"] [data-nds="Card"]',
    );
    await expect(visiblePanelCards).toHaveCount(4);

    await tabList.getByRole('tab', { name: /یادداشت/ }).click();
    await expect(visiblePanelCards).toHaveCount(1);

    await tabList.getByRole('tab', { name: /مقاله/ }).click();
    await expect(visiblePanelCards).toHaveCount(3);

    // Share profile link triggers Toast.
    const shareBtn = isMobile
      ? page.getByTestId('mobile-profile-share-btn')
      : page.getByTestId('expert-share-btn');
    await shareBtn.click();
    await expect(page.locator('[data-nds="ToastRegion"]')).toContainText(
      'پیوند پروفایل متخصص کپی شد',
    );
    await expectNoAxe(page);

    // Navigate from flagship authored article card back to /reference/negaresh-article.
    await visiblePanelCards.first().getByRole('link').click();
    await expect(page).toHaveURL(/\/reference\/negaresh-article/);
    await page.waitForLoadState('networkidle');
    await settle(page);
    await expect(page.locator('[data-nds="ArticlePage"]')).toBeVisible();
  });

  test('cross-links from /products/negaresh and Persian docs search return both Wave 3 routes', async ({
    page,
  }) => {
    await openAndSettle(page, '/products/negaresh?theme=light');
    await expect(page.locator('a[href="/reference/negaresh-article"]').first()).toBeVisible();
    await expect(page.locator('a[href="/reference/negaresh-expert"]').first()).toBeVisible();

    await openAndSettle(page, '/search?q=%D9%85%D9%82%D8%A7%D9%84%D9%87&theme=light');
    await expect(page.locator('a[href="/reference/negaresh-article"]').first()).toBeVisible();

    await openAndSettle(page, '/search?q=%D9%BE%D8%B1%D9%88%D9%81%D8%A7%DB%8C%D9%84&theme=light');
    await expect(page.locator('a[href="/reference/negaresh-expert"]').first()).toBeVisible();
  });

  for (const route of WAVE3_ROUTES) {
    for (const theme of THEMES) {
      test(`${route.name} (${theme}): RTL, zero overflow, >=44px targets, and 0 axe violations`, async ({
        page,
      }) => {
        await openAndSettle(page, withTheme(route.path, theme));
        const html = page.locator('html');
        await expect(html).toHaveAttribute('dir', 'rtl');
        await expect(html).toHaveAttribute('lang', 'fa');
        await expect(html).toHaveAttribute('data-theme', theme);
        await expectNoOverflow(page, `${route.name}-${theme}`);
        await expectTouchTargets44(page, route.rootSelector, `${route.name}-${theme}`);
        await expectNoAxe(page);
      });
    }
  }

  test('forced-colors: active and prefers-reduced-motion: reduce pass cleanly on both routes', async ({
    page,
  }) => {
    await page.emulateMedia({ forcedColors: 'active', reducedMotion: 'reduce' });
    for (const route of WAVE3_ROUTES) {
      await openAndSettle(page, withTheme(route.path, 'light'));
      await expectNoOverflow(page, `${route.name}-forced-colors`);
      // Under simulated forced-colors: active, axe cannot evaluate OS system color keywords.
      await expectNoAxe(page, ['color-contrast']);
    }
  });

  test('SSR completeness with JavaScript disabled on both routes', async ({ browser }) => {
    const context = await browser.newContext({ javaScriptEnabled: false });
    const page = await context.newPage();

    const articleResp = await page.goto('/reference/negaresh-article?poll=voted&theme=light');
    expect(articleResp?.status()).toBe(200);
    await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
    await expect(page.getByRole('heading', { level: 1 })).toContainText('گزارش‌دهی دوگانه');
    await expect(page.locator('[data-nds="ContentBlocks"] table')).toBeVisible();
    await expect(page.locator('[data-nds="Poll"]')).toContainText('توضیح متخصص');
    await expect(page.locator('[data-nds="VerifiedBadge"]').first()).toContainText('۱۸۴۹۲');

    const expertResp = await page.goto('/reference/negaresh-expert?theme=light');
    expect(expertResp?.status()).toBe(200);
    await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
    await expect(page.getByRole('heading', { level: 1 })).toContainText('دکتر سارا رضایی');
    await expect(page.locator('[data-nds="KeyValueList"]')).toContainText('PCO-IR-18492');
    await expect(
      page.locator('[data-nds="ExpertProfile"] [data-nds="Card"]').first(),
    ).toBeVisible();

    await context.close();
  });

  test('Chromium Web Vitals meet LCP < 2500 ms and CLS < 0.1 budgets on both routes', async ({
    page,
    isMobile,
  }) => {
    const label = isMobile ? 'mobile-390x844' : 'desktop-1440x900';

    for (const route of [
      { id: 'article', url: '/reference/negaresh-article?theme=light' },
      { id: 'expert', url: '/reference/negaresh-expert?theme=light' },
    ] as const) {
      await installWebVitalsObservers(page);
      await openAndSettle(page, route.url);
      await page.waitForTimeout(250);
      const metrics = await page.evaluate(() => {
        const w = window as unknown as { __ndsLcp?: number; __ndsCls?: number };
        const nav = performance.getEntriesByType('navigation')[0] as
          | PerformanceNavigationTiming
          | undefined;
        return {
          lcp: Math.round(w.__ndsLcp ?? 0),
          cls: Number((w.__ndsCls ?? 0).toFixed(4)),
          ttfb: Math.round(nav ? nav.responseStart - nav.requestStart : 0),
        };
      });
      console.log(
        `[P8-Wave3-Vitals] ${label} ${route.id}: TTFB=${metrics.ttfb}ms LCP=${metrics.lcp}ms CLS=${metrics.cls}`,
      );
      expect(metrics.lcp, `${label} ${route.id} LCP < 2500ms`).toBeLessThan(2500);
      expect(metrics.cls, `${label} ${route.id} CLS < 0.1`).toBeLessThan(0.1);
    }
  });
});
