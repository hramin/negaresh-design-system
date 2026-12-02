import { iconBook, iconCart, iconKey, iconMenu, iconUser } from '@negaresh/icons';
import {
  Container,
  Footer,
  IconButton,
  LinkButton,
  LogoSlot,
  Sheet,
  SheetTrigger,
  SkipLink,
  TopBar,
  TopBarBrand,
  TopBarNav,
  TopBarNavLink,
  UserMenu,
} from '@negaresh/react';
import { maskPhone } from '@negaresh/utils';
import type { ReactNode } from 'react';
import {
  MAGAZINE_FOOTER_GROUPS,
  MAGAZINE_LEGAL_LINKS,
  READER_ACCOUNT,
} from './-negaresh-magazine-data.ts';
import styles from './negaresh-magazine.module.css';

export interface MagazineChromeProps {
  activeNav: 'article' | 'expert';
  rootAttr: 'article' | 'expert';
  dataState?: string | undefined;
  mobileStickyBar?: ReactNode | undefined;
  children: ReactNode;
}

/**
 * Shared full-bleed Negaresh Magazine shell composed strictly from approved NDS chrome
 * (`SkipLink`, `TopBar`, `LogoSlot`, `Sheet`, `UserMenu`, `Container`, `Footer`).
 */
export function MagazineChrome({
  activeNav,
  rootAttr,
  dataState,
  mobileStickyBar,
  children,
}: MagazineChromeProps) {
  return (
    <div
      className={styles.frame}
      data-negaresh-magazine={rootAttr}
      {...(dataState !== undefined ? { 'data-view-state': dataState } : {})}
    >
      <SkipLink target="main-content" />

      <TopBar
        size="wide"
        sticky
        brand={
          <TopBarBrand href="/products/negaresh" aria-label="مجلهٔ نگرش">
            <LogoSlot product="مجلهٔ نگرش" size="sm" />
          </TopBarBrand>
        }
        nav={
          <TopBarNav aria-label="بخش‌های اصلی مجلهٔ نگرش">
            <TopBarNavLink
              href="/reference/negaresh-article"
              isCurrent={activeNav === 'article'}
            >
              مجله و مقالات
            </TopBarNavLink>
            <TopBarNavLink
              href="/reference/negaresh-expert"
              isCurrent={activeNav === 'expert'}
            >
              متخصصان تأییدشده
            </TopBarNavLink>
            <TopBarNavLink href="/reference/negaresh-product">فروشگاه</TopBarNavLink>
            <TopBarNavLink href="/products/negaresh">مستندات محصول</TopBarNavLink>
          </TopBarNav>
        }
        mobileMenu={
          <SheetTrigger>
            <IconButton icon={iconMenu} variant="ghost" aria-label="باز کردن فهرست مجلهٔ نگرش" />
            <Sheet title="مجلهٔ نگرش" description="دسترسی سریع به مقالات و متخصصان" side="start" size="sm">
              {(close) => (
                <ul className={styles.mobileNavList}>
                  <li>
                    <LinkButton
                      href="/reference/negaresh-article"
                      variant={activeNav === 'article' ? 'secondary' : 'ghost'}
                      fullWidth
                      onPress={close}
                    >
                      مقالهٔ بالینی و بلوک‌های محتوا
                    </LinkButton>
                  </li>
                  <li>
                    <LinkButton
                      href="/reference/negaresh-expert"
                      variant={activeNav === 'expert' ? 'secondary' : 'ghost'}
                      fullWidth
                      onPress={close}
                    >
                      پروفایل متخصص (دکتر سارا رضایی)
                    </LinkButton>
                  </li>
                  <li>
                    <LinkButton
                      href="/reference/negaresh-product"
                      variant="ghost"
                      fullWidth
                      onPress={close}
                    >
                      فروشگاه نرم‌افزار روان‌سنجی
                    </LinkButton>
                  </li>
                  <li>
                    <LinkButton href="/products/negaresh" variant="ghost" fullWidth onPress={close}>
                      مستندات سایت اصلی نگرش
                    </LinkButton>
                  </li>
                </ul>
              )}
            </Sheet>
          </SheetTrigger>
        }
        actions={
          <div className={styles.topBarActions}>
            <UserMenu
              label={maskPhone(READER_ACCOUNT.phone)}
              ltr
              aria-label={`حساب کاربری ${maskPhone(READER_ACCOUNT.phone)}`}
              name={READER_ACCOUNT.name}
              subtitle={READER_ACCOUNT.roleLabel}
              showThemeToggle
              items={[
                {
                  id: 'mag-article',
                  label: 'مقالهٔ برگزیدهٔ تحریریه',
                  href: '/reference/negaresh-article',
                  icon: iconBook,
                },
                {
                  id: 'mag-expert',
                  label: 'پروفایل متخصصان',
                  href: '/reference/negaresh-expert',
                  icon: iconUser,
                },
                {
                  id: 'shop',
                  label: 'فروشگاه نگرش',
                  href: '/reference/negaresh-product',
                  icon: iconCart,
                },
                {
                  id: 'registry',
                  label: 'فعال‌سازی‌های من (رجیستری)',
                  href: '/reference/registry-my-activations',
                  icon: iconKey,
                },
              ]}
            />
          </div>
        }
      />

      <main id="main-content" tabIndex={-1} className={styles.mainLandmark}>
        <Container size="wide">{children}</Container>
      </main>

      {mobileStickyBar}

      <Footer
        size="wide"
        tone="sunken"
        brand={<LogoSlot product="مجلهٔ نگرش" size="sm" />}
        description="انتشارات تخصصی روان‌شناسی، روان‌سنجی بالینی و راهنماهای معتبر برای متخصصان و خانواده‌ها."
        groups={MAGAZINE_FOOTER_GROUPS}
        legalLinks={MAGAZINE_LEGAL_LINKS}
        copyright="© ۱۴۰۵ گروه نرم‌افزاری و پژوهشی نگرش — تمام حقوق محفوظ است."
      />
    </div>
  );
}
