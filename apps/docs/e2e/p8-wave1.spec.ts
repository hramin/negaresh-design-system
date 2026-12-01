import AxeBuilder from '@axe-core/playwright';
import { expect, type Page, test } from '@playwright/test';
import { THEMES, withTheme } from './routes.ts';

const AXE_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'];

/**
 * When a modal Dialog or Sheet is open, React Aria's `ariaHideOutside` marks `<main>` and `<h1>`
 * behind the backdrop as `aria-hidden="true"`. Matches `p4-wave2.spec.ts` and `p7.spec.ts`.
 */
const MODAL_OPEN_DISABLED_RULES = ['landmark-one-main', 'page-has-heading-one'];

const WAVE1_STATES = ['list', 'buy', 'success', 'empty'] as const;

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
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('response', (r) => {
    if (r.status() >= 400) errors.push(`${r.status()} ${r.url()}`);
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

test.describe('P8 Wave 1 · Deterministic URL states (RTL, overflow, 44px targets, axe, D-26/D-86)', () => {
  for (const state of WAVE1_STATES) {
    for (const theme of THEMES) {
      test(`?state=${state} (${theme}) passes RTL, overflow, 44px targets, and WCAG 2.2 AA axe`, async ({
        page,
      }) => {
        const route = `/reference/registry-my-activations?state=${state}`;
        await openAndSettle(page, withTheme(route, theme));

        await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
        await expect(page.locator('html')).toHaveAttribute('lang', 'fa');
        await expect(page.locator('html')).toHaveAttribute('data-theme', theme);
        await expect(page.locator('[data-registry-my-activations]')).toHaveAttribute(
          'data-view-state',
          state,
        );
        await expect(page.getByRole('heading', { level: 1 })).toBeVisible();

        // Toman-only rule (D-26): never display standalone Rials (avoid matching «سریال»).
        const bodyText = (await page.locator('body').textContent()) ?? '';
        expect(bodyText).not.toMatch(/(?<![\u0600-\u06FF])ریال(?![\u0600-\u06FF])/);
        if (state !== 'empty') {
          expect(bodyText).toContain('تومان');
        }

        await expectNoOverflow(page, `${route} (${theme})`);
        await expectTouchTargets44(page, '[data-nds="AccountShell"]', `${route} (${theme})`);
        await expectNoAxe(page);
      });
    }
  }

  test('isolates serials, system codes, activation codes, and tracking IDs as LTR islands (D-86)', async ({
    page,
  }) => {
    await openAndSettle(page, '/reference/registry-my-activations?state=list&theme=light');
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
    expect(codeStats.length).toBeGreaterThanOrEqual(6);
    for (const item of codeStats) {
      expect(item.dir, `LTR direction for ${item.text}`).toBe('ltr');
      expect(item.bidi, `bidi isolate for ${item.text}`).toBe('isolate');
    }

    await openAndSettle(page, '/reference/registry-my-activations?state=success&theme=light');
    await expect(page.locator('[data-nds="PaymentResult"]')).toContainText('REG-1405-48219');
    await expect(page.locator('[data-nds="PaymentResult"]')).toContainText('849201736451');
    await expect(page.locator('[data-nds="CodeDisplay"] code')).toHaveAttribute('dir', 'ltr');
    await expect(page.locator('[data-nds="CodeDisplay"] code')).toContainText('4417 9082 6153');
  });
});

test.describe('P8 Wave 1 · Full interactive flow (list → code sheet → resend → buy +1 dialog → receipt → updated quota)', () => {
  test('completes end-to-end activation inspection, resend, and +1 activation purchase', async ({
    page,
  }) => {
    await openAndSettle(page, '/reference/registry-my-activations?state=list&theme=light');

    // 1. Verify initial limit-reached license N25AG-EMV0K (1 of 1) and FR-23 source note.
    const iqCard = page.getByTestId('license-card-N25AG-EMV0K');
    await expect(iqCard).toContainText('نگارش تست هوش ۴');
    await expect(iqCard).toContainText('سقف پیش‌فرض محصول');
    await expect(iqCard).toContainText('۱ از ۱');

    // 2. Open activation code Sheet, verify CodeDisplay + FR-12 repeat-PC notice + axe.
    await page.getByTestId('view-code-N25AG-EMV0K').click();
    await settle(page);
    const sheet = page.locator('[data-nds="Sheet"]');
    await expect(sheet).toBeVisible();
    await expect(sheet.locator('[data-nds="CodeDisplay"]')).toContainText('4417 9082 6153');
    await expectNoOverflow(page, 'code sheet open');
    await expectNoAxe(page, MODAL_OPEN_DISABLED_RULES);
    await sheet.getByRole('button', { name: 'بستن' }).first().click();
    await settle(page);
    await expect(sheet).toBeHidden();

    // 3. Trigger rate-limited SMS resend in MyActivations and verify countdown + Toast.
    const myActivations = page.locator('[data-nds="MyActivations"]');
    const resendBtn = myActivations.getByRole('button', { name: 'ارسال مجدد کد' }).first();
    await resendBtn.click();
    await settle(page);
    await expect(
      myActivations.getByRole('button', { name: /ارسال مجدد تا ۶۰ ثانیهٔ دیگر/ }),
    ).toBeDisabled();
    await expect(page.locator('[data-nds="Toast"]')).toContainText('کد فعال‌سازی دوباره ارسال شد');

    // 4. Open Buy +1 Activation Dialog from the limit-reached license card.
    await page.getByTestId('buy-extra-N25AG-EMV0K').click();
    await settle(page);
    const dialog = page.locator('[data-nds="Dialog"]');
    await expect(dialog).toBeVisible();
    await expect(dialog.getByRole('radiogroup', { name: 'انتخاب درگاه پرداخت' })).toBeVisible();
    await expect(dialog.getByRole('heading', { name: 'خلاصهٔ سفارش' })).toBeVisible();
    await expect(dialog).toContainText('۹۵٬۰۰۰ تومان');

    // Switch gateway to Zarinpal inside GatewayPicker by clicking the ChoiceCard label.
    await dialog.locator('[data-nds="ChoiceCard"]', { hasText: 'زرین‌پال' }).click();
    await settle(page);
    await expectNoOverflow(page, 'buy +1 dialog open');
    await expectNoAxe(page, MODAL_OPEN_DISABLED_RULES);

    // 5. Confirm payment -> transitions to receipt state with updated quota & Toast.
    await page.getByTestId('confirm-buy-dialog-btn').click();
    await settle(page);
    await expect(dialog).toBeHidden();
    await expect(page.getByTestId('success-receipt-section')).toBeVisible();
    await expect(page.locator('[data-nds="PaymentResult"]')).toContainText('زرین‌پال');
    await expect(page.locator('[data-nds="PaymentResult"]')).toContainText('۹۵٬۰۰۰ تومان');
    await expect(page.getByTestId('success-receipt-section')).toContainText('۱ از ۲');
    await expect(page.locator('[data-nds="Toast"]').last()).toContainText('پرداخت با موفقیت ثبت شد');
    await expectNoOverflow(page, 'post-purchase receipt');
    await expectNoAxe(page);

    // 6. Return to updated list and verify N25AG-EMV0K quota is now 1 of 2 and active.
    await page.getByTestId('return-to-list-btn').click();
    await settle(page);
    const updatedCard = page.getByTestId('license-card-N25AG-EMV0K');
    await expect(updatedCard).toContainText('۱ از ۲');
    await expect(updatedCard).toContainText('فعال‌سازی خریداری‌شده');
    await expectNoAxe(page);
  });

  test('completes standalone ?state=buy checkout flow to receipt', async ({ page }) => {
    await openAndSettle(page, '/reference/registry-my-activations?state=buy&theme=dark');
    await expect(page.getByTestId('buy-flow-section')).toBeVisible();
    await page.locator('[data-nds="ChoiceCard"]', { hasText: 'زیبال' }).click();
    await settle(page);
    await page.getByTestId('confirm-buy-page-btn').click();
    await settle(page);
    await expect(page.getByTestId('success-receipt-section')).toBeVisible();
    await expect(page.locator('[data-nds="PaymentResult"]')).toContainText('زیبال');
    await expectNoAxe(page);
  });

  test('is linked cleanly from /products/registry and /reference/registry-activation', async ({
    page,
  }) => {
    await openAndSettle(page, '/products/registry?theme=light');
    const productLink = page.locator('a[href="/reference/registry-my-activations"]').first();
    await expect(productLink).toBeVisible();

    await openAndSettle(page, '/reference/registry-activation?state=success&theme=light');
    const refLink = page.locator('a[href="/reference/registry-my-activations"]').first();
    await expect(refLink).toBeAttached();
  });
});

test.describe('P8 Wave 1 · Resilience (forced-colors, reduced-motion, JS-disabled SSR, Web Vitals)', () => {
  test('passes forced-colors: active and prefers-reduced-motion: reduce across key states', async ({
    page,
  }) => {
    test.slow();
    await page.emulateMedia({ forcedColors: 'active', reducedMotion: 'reduce' });
    for (const state of ['list', 'buy', 'success'] as const) {
      await openAndSettle(page, `/reference/registry-my-activations?state=${state}&theme=dark`);
      await expectNoOverflow(page, `forced-colors ${state}`);
      // Under simulated forced-colors, axe cannot evaluate OS system color keywords;
      // full color-contrast runs on normal light/dark tests above.
      await expectNoAxe(page, ['color-contrast']);
    }
  });

  test('renders every deterministic state cleanly on SSR with JavaScript disabled', async ({
    browser,
  }) => {
    const context = await browser.newContext({ javaScriptEnabled: false });
    const page = await context.newPage();

    for (const state of WAVE1_STATES) {
      const res = await page.goto(`/reference/registry-my-activations?state=${state}&theme=light`);
      expect(res?.status()).toBe(200);
      await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
      if (state === 'list') {
        await expect(page.locator('body')).toContainText('N25AG-EMV0K');
        await expect(page.locator('body')).toContainText('۹۵٬۰۰۰ تومان');
      } else if (state === 'buy') {
        await expect(page.locator('body')).toContainText('به‌پرداخت ملت');
        await expect(page.locator('body')).toContainText('۹۵٬۰۰۰ تومان');
      } else if (state === 'success') {
        await expect(page.locator('body')).toContainText('REG-1405-48219');
        await expect(page.locator('body')).toContainText('4417 9082 6153');
      } else {
        await expect(page.locator('body')).toContainText('فعال‌سازی نخستین سریال');
      }
    }

    await context.close();
  });

  test('meets Chromium Web Vitals budgets (LCP < 2,500 ms, CLS < 0.1) on desktop and mobile', async ({
    page,
  }) => {
    test.slow();
    const measured: string[] = [];

    for (const state of ['list', 'buy', 'success'] as const) {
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

      const route = `/reference/registry-my-activations?state=${state}&theme=light`;
      await openAndSettle(page, route);
      const vitals = await page.evaluate(() => {
        const w = window as unknown as { __ndsLcp?: number; __ndsCls?: number };
        return { lcp: w.__ndsLcp ?? 0, cls: w.__ndsCls ?? 0 };
      });

      measured.push(
        `${test.info().project.name} state=${state}: LCP=${Math.round(vitals.lcp)}ms CLS=${vitals.cls.toFixed(4)}`,
      );
      expect(vitals.lcp, `${route} LCP ms`).toBeLessThan(2500);
      expect(vitals.cls, `${route} CLS`).toBeLessThan(0.1);
    }

    test.info().annotations.push({
      type: 'web-vitals',
      description: measured.join(' | '),
    });
    console.log(`[P8 Wave 1 Web Vitals] ${measured.join(' | ')}`);
  });
});
