import AxeBuilder from '@axe-core/playwright';
import { expect, type Page, test } from '@playwright/test';
import pixelmatch from 'pixelmatch';
import { PNG } from 'pngjs';
import { THEMES, withTheme } from './routes.ts';

const AXE_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'];

const WAVE4_STATES = [
  {
    name: 'start',
    path: '/reference/test-platform-flow?state=start',
    rootSelector: '[data-test-platform-flow="start"]',
  },
  {
    name: 'answering',
    path: '/reference/test-platform-flow',
    rootSelector: '[data-test-platform-flow="answering"]',
  },
  {
    name: 'submitted',
    path: '/reference/test-platform-flow?state=submitted',
    rootSelector: '[data-test-platform-flow="submitted"]',
  },
  {
    name: 'result',
    path: '/reference/test-platform-flow?state=result',
    rootSelector: '[data-test-platform-flow="result"]',
  },
  {
    name: 'print',
    path: '/reference/test-platform-flow?state=print',
    rootSelector: '[data-test-platform-flow="print"]',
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
      // SVG chart vertex markers are SVG <g role="button"> data-inspection points, not HTML touch controls.
      if (el instanceof SVGElement) return false;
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

async function expectZeroCalmDanger(page: Page, label: string) {
  await expect(page.locator('[data-tone="danger"]'), `${label}: zero data-tone="danger"`).toHaveCount(0);
  await expect(page.locator('[data-tone="severe"]'), `${label}: zero data-tone="severe"`).toHaveCount(0);
  await expect(
    page.locator('[data-accent="danger"]'),
    `${label}: zero data-accent="danger"`,
  ).toHaveCount(0);
}

interface ParsedPdfSummary {
  headerOk: boolean;
  eofOk: boolean;
  byteLength: number;
  pageCount: number;
  mediaBoxA4: boolean;
  hasEmbeddedVazirmatn: boolean;
}

function inspectPdfBuffer(buf: Buffer): ParsedPdfSummary {
  const latin = buf.toString('latin1');
  const headerOk = latin.startsWith('%PDF-1.');
  const eofOk = latin.trimEnd().endsWith('%%EOF');
  const pageMatches = latin.match(/\/Type\s*\/Page\b(?!s)/g) ?? [];
  const mediaBoxMatch = latin.match(
    /\/MediaBox\s*\[\s*0\s+0\s+(\d+(?:\.\d+)?)\s+(\d+(?:\.\d+)?)\s*\]/,
  );
  const wPt = mediaBoxMatch ? Number.parseFloat(mediaBoxMatch[1] ?? '0') : 0;
  const hPt = mediaBoxMatch ? Number.parseFloat(mediaBoxMatch[2] ?? '0') : 0;
  const mediaBoxA4 = Math.abs(wPt - 595.28) <= 2 && Math.abs(hPt - 841.89) <= 2;
  const hasEmbeddedVazirmatn = /Vazirmatn/i.test(latin);

  return {
    headerOk,
    eofOk,
    byteLength: buf.byteLength,
    pageCount: pageMatches.length,
    mediaBoxA4,
    hasEmbeddedVazirmatn,
  };
}

function comparePngBuffers(aBuf: Buffer, bBuf: Buffer): { ratio: number; diffPixels: number } {
  const a = PNG.sync.read(aBuf);
  const b = PNG.sync.read(bBuf);
  expect(Math.abs(a.width - b.width), `width ${a.width} vs ${b.width}`).toBeLessThanOrEqual(1);
  expect(Math.abs(a.height - b.height), `height ${a.height} vs ${b.height}`).toBeLessThanOrEqual(
    1,
  );
  const width = Math.min(a.width, b.width);
  const height = Math.min(a.height, b.height);
  const crop = (src: PNG) => {
    if (src.width === width && src.height === height) return src;
    const out = new PNG({ width, height });
    PNG.bitblt(src, out, 0, 0, width, height, 0, 0);
    return out;
  };
  const diff = new PNG({ width, height });
  const diffPixels = pixelmatch(crop(a).data, crop(b).data, diff.data, width, height, {
    threshold: 0.1,
  });
  return { ratio: diffPixels / (width * height), diffPixels };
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

test.describe('P8 Wave 4 · Test platform (answering page + calm result + PDF)', () => {
  test('full end-to-end journey: StartForm/ResumeOrRestart -> keyboard AnswerPage -> SubmittedPage -> calm result (zero danger)', async ({
    page,
    isMobile,
  }) => {
    await openAndSettle(page, '/reference/test-platform-flow?state=start&theme=light');

    // 1. ResumeOrRestart guarded AlertDialog restart
    await expect(page.locator('[data-nds="ResumeOrRestart"]')).toBeVisible();
    await page.getByRole('button', { name: 'شروع دوباره' }).click();
    await settle(page);
    const alertDialog = page.getByRole('alertdialog');
    await expect(alertDialog).toBeVisible();
    await alertDialog.getByRole('button', { name: 'پاک کردن و شروع دوباره' }).click();
    await settle(page);
    await expect(page.locator('[data-nds="ResumeOrRestart"]')).toHaveCount(0);
    await expect(page.locator('[data-nds="ToastRegion"]')).toContainText('تلاش ناتمام قبلی پاک شد');

    // 2. StartForm validation triggers FormErrorSummary, then submits cleanly into Answering page 1
    const startForm = page.locator('[data-nds="StartForm"]');
    await startForm.getByRole('button', { name: 'شروع پاسخ‌دهی آزمون' }).click();
    await settle(page);
    await expect(startForm.locator('[data-nds="FormErrorSummary"]')).toBeVisible();

    await startForm.getByLabel(/شناسهٔ شرکت‌کننده/).fill('SCH-1405-042');
    await startForm.getByRole('button', { name: 'شروع پاسخ‌دهی آزمون' }).click();
    await settle(page);

    // 3. Answering page 1: trigger unanswered FormErrorSummary, verify focus jumps to first radio, answer via keyboard
    const answerRegion = page.getByTestId('answering-region');
    await expect(answerRegion).toBeVisible();
    const questions = answerRegion.locator('[data-nds="QuestionItem"]');
    await expect(questions).toHaveCount(2);
    await expect(questions.first().locator('legend')).toContainText('پرسش ۱');

    await answerRegion.getByRole('button', { name: 'صفحهٔ بعدی' }).click();
    await settle(page);
    const errorSummary = answerRegion.locator('[data-nds="FormErrorSummary"]');
    await expect(errorSummary).toBeVisible();
    await expect(errorSummary).toContainText('۲ پرسش در این صفحه بدون پاسخ مانده است');

    const activeEl = await page.evaluate(() => ({
      tag: document.activeElement?.tagName,
      type: (document.activeElement as HTMLInputElement | null)?.type,
    }));
    expect(activeEl).toEqual({ tag: 'INPUT', type: 'radio' });

    // Answer page 1 via keyboard Space + ArrowLeft
    await page.keyboard.press('Space');
    const q2Radio = questions.nth(1).locator('input[type="radio"]').first();
    await q2Radio.focus();
    await page.keyboard.press('Space');
    await page.keyboard.press('ArrowLeft');

    await answerRegion.getByRole('button', { name: 'صفحهٔ بعدی' }).click();
    await settle(page);

    // Page 2 (forced-choice + 4-option) announced live via AnswerProgress
    const progress = answerRegion.locator('[data-nds="AnswerProgress"]');
    await expect(progress).toContainText('صفحهٔ ۲ از ۳');
    await expect(progress.locator('[role="status"]')).toContainText('صفحهٔ ۲ از ۳');

    for (const idx of [0, 1]) {
      await answerRegion.locator('[data-nds="QuestionItem"]').nth(idx).locator('label').first().click();
    }
    await answerRegion.getByRole('button', { name: 'صفحهٔ بعدی' }).click();
    await settle(page);

    // Page 3 (7-point Likert + inline-SVG image options)
    await expect(progress).toContainText('صفحهٔ ۳ از ۳');
    for (const idx of [0, 1]) {
      await answerRegion.locator('[data-nds="QuestionItem"]').nth(idx).locator('label').first().click();
    }
    await answerRegion.getByRole('button', { name: 'ثبت نهایی پاسخ‌ها' }).click();
    await settle(page);

    // 4. SubmittedPage confirmation -> transition cleanly to calm result
    const submitted = page.locator('[data-nds="SubmittedPage"]');
    await expect(submitted).toBeVisible();
    await expect(submitted).toContainText('می‌توانید این صفحه را ببندید');
    await expect(submitted).toContainText('ATT-2026-9104');
    await expect(submitted).toContainText('۱۴۰۵');
    await expectNoAxe(page);

    await page.getByTestId('submitted-to-result-btn').click();
    await settle(page);

    // 5. Calm result verification: ResultSummary, Gauge, IntervalBar, Radar + visible table (D-67), ScoreTable, InterpretationBlock, ReportStatus
    const resultRegion = page.getByTestId('calm-result-region');
    await expect(resultRegion).toBeVisible();
    await expect(resultRegion.locator('[data-nds="ResultSummary"]')).toHaveAttribute('data-mode', 'calm');
    await expect(resultRegion.locator('[data-nds="Gauge"]')).toBeVisible();
    await expect(resultRegion.locator('[data-nds="IntervalBar"]')).toBeVisible();
    await expect(resultRegion.locator('[data-nds="Radar"]')).toBeVisible();

    // D-67: Radar must have a visible (non-collapsed) data table
    const radarFrame = resultRegion.locator('[data-nds="ChartFrame"]').filter({
      has: page.locator('[data-nds="Radar"]'),
    });
    await expect(radarFrame.locator('table')).toBeVisible();

    await expect(resultRegion.locator('[data-nds="ScoreTable"]')).toHaveAttribute('data-mode', 'calm');
    await expect(resultRegion.locator('[data-nds="InterpretationBlock"]')).toHaveAttribute(
      'data-mode',
      'calm',
    );
    await expect(resultRegion.locator('[data-nds="ReportStatus"]')).toHaveAttribute(
      'data-status',
      'ready',
    );

    // Strictly ZERO rose/danger tones anywhere in calm mode
    await expectZeroCalmDanger(page, 'interactive-calm-result');

    // Share link triggers Toast
    const shareBtn = isMobile
      ? page.getByTestId('mobile-share-btn')
      : page.getByTestId('result-share-btn');
    await shareBtn.click();
    await expect(page.locator('[data-nds="ToastRegion"]')).toContainText('پیوند گزارش آرام کپی شد');

    await expectNoOverflow(page, 'calm-result-after-flow');
    await expectNoAxe(page);
  });

  test('ResumeOrRestart resumes directly onto page 2 with saved page-1 answers', async ({
    page,
  }) => {
    await openAndSettle(page, '/reference/test-platform-flow?state=start&theme=light');
    await page.getByRole('button', { name: 'ادامهٔ آزمون' }).click();
    await settle(page);

    const progress = page.locator('[data-nds="AnswerProgress"]');
    await expect(progress).toContainText('صفحهٔ ۲ از ۳');
    await expect(page.locator('[data-nds="ToastRegion"]')).toContainText('تلاش ذخیره‌شده بازیابی شد');
    await expectNoAxe(page);
  });

  test('A4 PDF binary output, greyscale-safe chart cues, break-inside: avoid, and screen-vs-print parity', async ({
    page,
    isMobile,
  }, testInfo) => {
    test.skip(isMobile, 'A4 PDF binary and screen-vs-print parity run on desktop Chromium');

    await page.setViewportSize({ width: 794, height: 1123 });

    const targets = [
      {
        name: 'test-platform-flow-print-calm',
        url: '/reference/test-platform-flow?state=print&theme=light',
      },
      {
        name: 'assessment-report-wellbeing-8-calm',
        url: '/reference/assessment-report?fixture=wellbeing-8&mode=calm',
      },
    ] as const;

    for (const target of targets) {
      await page.emulateMedia({ media: 'screen' });
      await openAndSettle(page, target.url);

      const sheet = page.locator('[data-nds="PrintLayout"]');
      await expect(sheet).toBeVisible();
      await expectZeroCalmDanger(page, target.name);

      // Verify break-inside: avoid on summary, charts, and interpretation cards
      const breakRules = await sheet.evaluate((root) => {
        const selectors = [
          '[data-nds="ResultSummary"]',
          '[data-nds="ChartFrame"]',
          '[data-nds="InterpretationSection"]',
        ];
        return selectors.every((sel) => {
          const el = root.querySelector(sel);
          return el !== null && getComputedStyle(el).breakInside === 'avoid';
        });
      });
      expect(breakRules, `${target.name}: break-inside: avoid`).toBe(true);

      // Verify greyscale-safe chart encodings (Radar dashed stroke + non-diamond markers + visible table; Gauge band word)
      const greyscaleCues = await sheet.evaluate((root) => {
        const radarSvg = root.querySelector('[data-nds="Radar"] svg');
        const dashedPaths = radarSvg
          ? Array.from(radarSvg.querySelectorAll('path[stroke-dasharray]')).length
          : 0;
        const markerShapes = radarSvg
          ? Array.from(radarSvg.querySelectorAll('g[role="button"] circle, g[role="button"] rect, g[role="button"] polygon')).length
          : 0;
        const radarFrame = root
          .querySelector('[data-nds="Radar"]')
          ?.closest('[data-nds="ChartFrame"]');
        const radarTableVisible = Boolean(
          radarFrame?.querySelector('table') &&
            getComputedStyle(radarFrame.querySelector('table') as HTMLElement).display !== 'none',
        );
        const gaugeHasBandText = Boolean(
          root.querySelector('[data-nds="Gauge"]')?.textContent?.includes('در بازهٔ معمول'),
        );
        return { dashedPaths, markerShapes, radarTableVisible, gaugeHasBandText };
      });
      expect(greyscaleCues.dashedPaths, `${target.name}: Radar dashed comparison stroke`).toBeGreaterThanOrEqual(1);
      expect(greyscaleCues.markerShapes, `${target.name}: Radar non-diamond point markers`).toBeGreaterThanOrEqual(8);
      expect(greyscaleCues.radarTableVisible, `${target.name}: Radar visible table (D-67)`).toBe(true);
      expect(greyscaleCues.gaugeHasBandText, `${target.name}: Gauge calm band word`).toBe(true);

      await expectNoAxe(page);

      // Screen vs print parity on [data-nds="PrintLayout"]
      const screenPng = await sheet.screenshot({ animations: 'disabled', caret: 'hide' });
      await page.emulateMedia({ media: 'print' });
      await settle(page);
      await expect(page.locator('[data-print-hidden="true"]').first()).toBeHidden();
      const printPng = await sheet.screenshot({ animations: 'disabled', caret: 'hide' });

      const { ratio, diffPixels } = comparePngBuffers(screenPng, printPng);
      testInfo.annotations.push({
        type: 'print-parity',
        description: `${target.name}: ${(ratio * 100).toFixed(3)}% (${diffPixels} px)`,
      });
      console.log(
        `[P8-Wave4-PrintParity] ${target.name}: ${(ratio * 100).toFixed(3)}% (${diffPixels} px)`,
      );
      expect(ratio, `${target.name}: screen-vs-print diff <= 0.5%`).toBeLessThanOrEqual(0.005);

      // Generate real A4 PDF binary via Chromium print engine
      const pdfBuf = await page.pdf({
        format: 'A4',
        printBackground: true,
        preferCSSPageSize: true,
      });
      const meta = inspectPdfBuffer(pdfBuf);
      testInfo.annotations.push({
        type: 'pdf-meta',
        description: `${target.name}: ${meta.byteLength} bytes, ${meta.pageCount} pages, A4=${meta.mediaBoxA4}, Vazirmatn=${meta.hasEmbeddedVazirmatn}`,
      });
      console.log(
        `[P8-Wave4-PDF] ${target.name}: bytes=${meta.byteLength} pages=${meta.pageCount} A4=${meta.mediaBoxA4} Vazirmatn=${meta.hasEmbeddedVazirmatn}`,
      );

      expect(meta.headerOk, `${target.name} valid %PDF-1. header`).toBe(true);
      expect(meta.eofOk, `${target.name} valid %%EOF trailer`).toBe(true);
      expect(meta.byteLength, `${target.name} PDF > 20KB`).toBeGreaterThan(20_000);
      expect(meta.mediaBoxA4, `${target.name} exact A4 MediaBox (595x842 pt)`).toBe(true);
      expect(meta.pageCount, `${target.name} bounded page count (1..6)`).toBeGreaterThanOrEqual(1);
      expect(meta.pageCount, `${target.name} bounded page count (1..6)`).toBeLessThanOrEqual(6);
      expect(meta.hasEmbeddedVazirmatn, `${target.name} embeds self-hosted Vazirmatn`).toBe(true);

      await page.emulateMedia({ media: 'screen' });
    }
  });

  test('cross-links from /products/test-platform and Persian search return /reference/test-platform-flow', async ({
    page,
  }) => {
    await openAndSettle(page, '/products/test-platform?theme=light');
    await expect(page.locator('a[href="/reference/test-platform-flow"]').first()).toBeVisible();
    await expect(
      page.locator('a[href="/reference/assessment-report?fixture=wellbeing-8&mode=calm"]').first(),
    ).toBeVisible();

    // Persian search for «پاسخ‌دهی» and «نتیجه آرام»
    await openAndSettle(
      page,
      `/search?q=${encodeURIComponent('پاسخ‌دهی')}&theme=light`,
    );
    await expect(page.locator('a[href="/reference/test-platform-flow"]').first()).toBeVisible();

    await openAndSettle(
      page,
      `/search?q=${encodeURIComponent('نتیجه آرام')}&theme=light`,
    );
    await expect(page.locator('a[href="/reference/test-platform-flow"]').first()).toBeVisible();
  });

  for (const state of WAVE4_STATES) {
    for (const theme of THEMES) {
      test(`${state.name} (${theme}): RTL, zero overflow, >=44px targets, calm invariants, and 0 axe violations`, async ({
        page,
      }) => {
        await openAndSettle(page, withTheme(state.path, theme));
        const html = page.locator('html');
        await expect(html).toHaveAttribute('dir', 'rtl');
        await expect(html).toHaveAttribute('lang', 'fa');
        await expect(html).toHaveAttribute('data-theme', theme);
        await expectNoOverflow(page, `${state.name}-${theme}`);
        await expectTouchTargets44(page, state.rootSelector, `${state.name}-${theme}`);
        if (state.name === 'result' || state.name === 'print') {
          await expectZeroCalmDanger(page, `${state.name}-${theme}`);
        }
        await expectNoAxe(page);
      });
    }
  }

  test('forced-colors: active and prefers-reduced-motion: reduce pass cleanly across all states', async ({
    page,
  }) => {
    await page.emulateMedia({ forcedColors: 'active', reducedMotion: 'reduce' });
    for (const state of WAVE4_STATES) {
      await openAndSettle(page, withTheme(state.path, 'light'));
      await expectNoOverflow(page, `${state.name}-forced-colors`);
      await expectNoAxe(page, ['color-contrast']);
    }
  });

  test('SSR completeness with JavaScript disabled across start, answering, submitted, result, and print', async ({
    browser,
  }) => {
    const context = await browser.newContext({ javaScriptEnabled: false });
    const page = await context.newPage();

    // Answering page renders real fieldset/legend/radios without JS
    const ansResp = await page.goto('/reference/test-platform-flow?theme=light');
    expect(ansResp?.status()).toBe(200);
    await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    const firstQ = page.locator('[data-nds="QuestionItem"]').first();
    await expect(firstQ.locator('legend')).toContainText('پرسش ۱');
    expect(await firstQ.locator('input[type="radio"]').count()).toBeGreaterThanOrEqual(2);

    // Calm result renders full SSR SVG charts, visible Radar table, ScoreTable, and zero danger without JS
    const resResp = await page.goto('/reference/test-platform-flow?state=result&theme=light');
    expect(resResp?.status()).toBe(200);
    await expect(page.locator('[data-nds="Gauge"] svg')).toBeVisible();
    await expect(page.locator('[data-nds="IntervalBar"] svg').first()).toBeVisible();
    await expect(page.locator('[data-nds="Radar"] svg')).toBeVisible();
    await expect(page.locator('[data-nds="ScoreTable"] table')).toBeVisible();
    await expectZeroCalmDanger(page, 'ssr-calm-result');

    // Print state renders PrintLayout with SVG charts without JS
    const printResp = await page.goto('/reference/test-platform-flow?state=print&theme=light');
    expect(printResp?.status()).toBe(200);
    await expect(page.locator('[data-nds="PrintLayout"]')).toBeVisible();
    expect(await page.locator('[data-nds="PrintLayout"] svg').count()).toBeGreaterThan(0);

    await context.close();
  });

  test('Chromium Web Vitals meet LCP < 2500 ms and CLS < 0.1 budgets on answering and calm result', async ({
    page,
    isMobile,
  }) => {
    const label = isMobile ? 'mobile-390x844' : 'desktop-1440x900';

    for (const target of [
      { id: 'answering', url: '/reference/test-platform-flow?theme=light' },
      { id: 'result', url: '/reference/test-platform-flow?state=result&theme=light' },
    ] as const) {
      await installWebVitalsObservers(page);
      await openAndSettle(page, target.url);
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
        `[P8-Wave4-Vitals] ${label} ${target.id}: TTFB=${metrics.ttfb}ms LCP=${metrics.lcp}ms CLS=${metrics.cls}`,
      );
      expect(metrics.lcp, `${label} ${target.id} LCP < 2500ms`).toBeLessThan(2500);
      expect(metrics.cls, `${label} ${target.id} CLS < 0.1`).toBeLessThan(0.1);
    }
  });
});
