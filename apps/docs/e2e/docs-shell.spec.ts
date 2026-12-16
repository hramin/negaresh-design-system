import AxeBuilder from '@axe-core/playwright';
import { expect, type Page, test } from '@playwright/test';
import { THEMES, withTheme } from './routes.ts';

const AXE_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'];
const MODAL_OPEN_DISABLED_RULES = ['landmark-one-main', 'page-has-heading-one'];

const OVERFLOW_ROUTES = [
  '/',
  '/start',
  '/foundations/typography',
  '/tokens',
  '/components/button',
  '/components/date-picker',
  '/components/data-table',
  '/charts/interval-bar',
  '/patterns/commerce-catalog',
  '/playground',
  '/decisions',
] as const;

async function openAndSettle(page: Page, url: string) {
  const response = await page.goto(url);
  expect(response?.status()).toBe(200);
  await page.waitForLoadState('networkidle');
  await page.evaluate(() => document.fonts.ready);
  await page.evaluate(
    () =>
      new Promise<void>((resolve) =>
        requestAnimationFrame(() => requestAnimationFrame(() => resolve())),
      ),
  );
}

test.describe('Docs Shell · Overflow, Bounded Sticky Sidebar & Overscroll Containment', () => {
  for (const theme of THEMES) {
    test(`zero horizontal overflow across key docs routes at 1280px desktop and 390px mobile (${theme})`, async ({
      page,
      isMobile,
    }) => {
      test.slow();
      if (!isMobile) {
        await page.setViewportSize({ width: 1280, height: 800 });
      }
      for (const route of OVERFLOW_ROUTES) {
        await openAndSettle(page, withTheme(route, theme));
        const metrics = await page.evaluate(() => {
          const doc = document.documentElement;
          const docStyle = window.getComputedStyle(doc);
          return {
            scrollWidth: doc.scrollWidth,
            clientWidth: doc.clientWidth,
            overflowInline: docStyle.overflowInline || docStyle.overflowX,
            overscrollBlock: docStyle.overscrollBehaviorBlock || docStyle.overscrollBehaviorY,
          };
        });
        expect(metrics.scrollWidth, `${route} (${theme}) scrollWidth <= clientWidth`).toBeLessThanOrEqual(
          metrics.clientWidth,
        );
        expect(metrics.overflowInline).toBe('clip');
        expect(metrics.overscrollBlock).toBe('none');
      }
    });
  }

  test('desktop sidebar is cleanly bounded, sticky, scrolls independently, and does not stretch short pages', async ({
    page,
    isMobile,
  }) => {
    test.skip(isMobile, 'Desktop sticky sidebar assertions run on desktop viewport');
    await page.setViewportSize({ width: 1280, height: 800 });
    await openAndSettle(page, '/components/button?theme=light');

    const layout = await page.evaluate(() => {
      const topbar = document.querySelector<HTMLElement>('[data-docs-topbar]');
      const sidebar = document.querySelector<HTMLElement>('[data-docs-sidebar]');
      if (!topbar || !sidebar) return null;
      const topbarRect = topbar.getBoundingClientRect();
      const sidebarRect = sidebar.getBoundingClientRect();
      const sidebarStyle = window.getComputedStyle(sidebar);
      return {
        viewportHeight: window.innerHeight,
        topbarHeight: Math.round(topbarRect.height),
        sidebarTop: Math.round(sidebarRect.top),
        sidebarHeight: Math.round(sidebarRect.height),
        sidebarPosition: sidebarStyle.position,
        sidebarOverscroll: sidebarStyle.overscrollBehaviorY || sidebarStyle.overscrollBehavior,
        sidebarScrollable: sidebar.scrollHeight > sidebar.clientHeight,
      };
    });

    expect(layout).not.toBeNull();
    expect(layout?.sidebarPosition).toBe('sticky');
    expect(layout?.sidebarTop).toBe(layout?.topbarHeight);
    expect(layout?.sidebarHeight).toBe(
      (layout?.viewportHeight ?? 800) - (layout?.topbarHeight ?? 64),
    );
    expect(layout?.sidebarOverscroll).toBe('contain');
    // Components group (75 items) is active and expanded, so sidebar scrolls independently.
    expect(layout?.sidebarScrollable).toBe(true);

    // Scrolling the main window keeps both topbar and sidebar pinned cleanly.
    await page.evaluate(() => window.scrollTo(0, 500));
    const afterScroll = await page.evaluate(() => {
      const topbar = document.querySelector<HTMLElement>('[data-docs-topbar]');
      const sidebar = document.querySelector<HTMLElement>('[data-docs-sidebar]');
      return {
        scrollY: window.scrollY,
        topbarTop: topbar ? Math.round(topbar.getBoundingClientRect().top) : -1,
        sidebarTop: sidebar ? Math.round(sidebar.getBoundingClientRect().top) : -1,
      };
    });
    expect(afterScroll.scrollY).toBeGreaterThan(0);
    expect(afterScroll.topbarTop).toBe(0);
    expect(afterScroll.sidebarTop).toBe(layout?.topbarHeight);

    // Short page (/start) must NOT be stretched vertically by the sidebar's collapsed/bounded nav.
    await openAndSettle(page, '/start?theme=light');
    const shortPageHeight = await page.evaluate(() => ({
      docHeight: document.documentElement.scrollHeight,
      mainHeight: document.querySelector('main')?.getBoundingClientRect().height ?? 0,
    }));
    expect(shortPageHeight.docHeight).toBeLessThan(shortPageHeight.mainHeight + 400);
  });

  test('collapsible categories keep active route expanded, support toggling, and highlight active link', async ({
    page,
    isMobile,
  }) => {
    test.skip(isMobile, 'Desktop sidebar interaction test');
    await openAndSettle(page, '/foundations/typography?theme=light');

    const sidebar = page.locator('[data-docs-sidebar]');
    const foundationsGroup = sidebar.locator('[data-nav-group="foundations"]');
    const componentsGroup = sidebar.locator('[data-nav-group="components"]');

    await expect(foundationsGroup).toHaveAttribute('data-expanded', 'true');
    await expect(foundationsGroup).toHaveAttribute('data-active-group', 'true');
    await expect(componentsGroup).not.toHaveAttribute('data-expanded', 'true');

    const activeLink = sidebar.locator('a[aria-current="page"]');
    await expect(activeLink).toHaveText('تایپوگرافی');

    // Expand components group and navigate to DatePicker
    await componentsGroup.getByRole('button', { name: /کامپوننت‌ها/ }).click();
    await expect(componentsGroup).toHaveAttribute('data-expanded', 'true');
    await componentsGroup.getByRole('link', { name: /تقویم و انتخابگر تاریخ جلالی/ }).click();
    await page.waitForURL('**/components/date-picker');

    await expect(componentsGroup).toHaveAttribute('data-active-group', 'true');
    await expect(sidebar.locator('a[aria-current="page"]')).toContainText('تقویم');
  });

  test('mobile drawer opens cleanly, navigates, closes on route change, and passes axe', async ({
    page,
    isMobile,
  }) => {
    test.skip(!isMobile, 'Mobile drawer test runs on mobile viewport');
    await openAndSettle(page, '/?theme=light');

    // Desktop sidebar is hidden on mobile; trigger button is visible in sticky topbar.
    await expect(page.locator('[data-docs-sidebar]')).toBeHidden();
    const menuBtn = page.getByRole('button', { name: 'باز کردن فهرست بخش‌ها' });
    await expect(menuBtn).toBeVisible();

    await menuBtn.click();
    const sheet = page.locator('[data-nds="Sheet"]');
    await expect(sheet).toBeVisible();

    const drawerNav = page.locator('[data-docs-mobile-nav]');
    await expect(drawerNav).toBeVisible();
    await expect(drawerNav.locator('[data-nav-group="start"]')).toHaveAttribute(
      'data-expanded',
      'true',
    );

    // Zero axe violations while mobile drawer is open
    const axe = await new AxeBuilder({ page })
      .withTags(AXE_TAGS)
      .disableRules(MODAL_OPEN_DISABLED_RULES)
      .analyze();
    expect(axe.violations).toEqual([]);

    // Expand foundations and navigate
    await drawerNav.locator('[data-nav-group="foundations"] button').first().click();
    await drawerNav.getByRole('link', { name: 'تایپوگرافی' }).click();
    await page.waitForURL('**/foundations/typography');
    await expect(sheet).toBeHidden();
    await expect(page.getByRole('heading', { level: 1 })).toContainText('تایپوگرافی');
  });
});
