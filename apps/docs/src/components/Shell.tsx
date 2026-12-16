import { iconChevronDown, iconMenu } from '@negaresh/icons';
import {
  Icon,
  IconButton,
  Sheet,
  SkipLink,
  ToggleButton,
  ToggleButtonGroup,
  useTheme,
} from '@negaresh/react';
import { formatNumber } from '@negaresh/utils';
import { Link, useRouterState } from '@tanstack/react-router';
import { type ReactNode, useEffect, useRef, useState } from 'react';
import {
  type Key,
  Button as RacButton,
  Disclosure as RacDisclosure,
  DisclosureGroup as RacDisclosureGroup,
  DisclosurePanel as RacDisclosurePanel,
} from 'react-aria-components';
import { m } from '../lib/messages.ts';
import {
  countNavGroupItems,
  DOCS_NAV,
  type NavGroup,
  resolveActiveNavGroupId,
  resolveNavItemPath,
} from '../lib/nav.ts';
import { THEME_CHOICES } from '../lib/theme.ts';
import { DocsSearch } from './DocsSearch.tsx';
import styles from './Shell.module.css';

/**
 * RTL docs site shell:
 * - Sticky top bar with search trigger, theme controls, and mobile drawer trigger
 * - Cleanly bounded sticky desktop sidebar with collapsible Persian categories
 * - Responsive mobile drawer built on NDS `Sheet` below 900 px (D-90)
 * - Single-scroll main canvas with zero horizontal overflow or scroll chaining
 */
export function Shell({ children }: { children: ReactNode }) {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const activeGroupId = resolveActiveNavGroupId(pathname, DOCS_NAV);

  const [expandedKeys, setExpandedKeys] = useState<Set<Key>>(() => new Set<Key>([activeGroupId]));
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const sidebarRef = useRef<HTMLDivElement>(null);
  const prevPathnameRef = useRef(pathname);

  // Keep the active route's category automatically expanded on navigation.
  useEffect(() => {
    setExpandedKeys((prev) => {
      if (prev.has(activeGroupId)) return prev;
      const next = new Set(prev);
      next.add(activeGroupId);
      return next;
    });
  }, [activeGroupId]);

  // Close mobile drawer on route changes and reveal the active link inside the desktop sidebar
  // without ever scrolling the outer viewport.
  useEffect(() => {
    if (prevPathnameRef.current !== pathname) {
      prevPathnameRef.current = pathname;
      setMobileNavOpen(false);
    }

    const sidebar = sidebarRef.current;
    if (!sidebar) return;
    const frame = window.requestAnimationFrame(() => {
      const activeLink = sidebar.querySelector<HTMLElement>('[aria-current="page"]');
      if (!activeLink) return;
      const sidebarRect = sidebar.getBoundingClientRect();
      const linkRect = activeLink.getBoundingClientRect();
      if (linkRect.top < sidebarRect.top || linkRect.bottom > sidebarRect.bottom) {
        const offsetTop = linkRect.top - sidebarRect.top + sidebar.scrollTop;
        sidebar.scrollTop = Math.max(0, offsetTop - sidebar.clientHeight / 3);
      }
    });
    return () => window.cancelAnimationFrame(frame);
  }, [pathname]);

  // Close mobile drawer automatically when resizing from mobile to desktop.
  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(min-width: 900px)');
    const onChange = (event: MediaQueryListEvent) => {
      if (event.matches) setMobileNavOpen(false);
    };
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  const handleExpandedChange = (keys: Set<Key>) => {
    setExpandedKeys(new Set(keys));
  };

  return (
    <div className={styles.shell}>
      <SkipLink />

      <header className={styles.topbar} data-docs-topbar>
        <div className={styles.topbarStart}>
          <span className={styles.mobileMenuWrap} data-testid="docs-mobile-menu-wrap">
            <IconButton
              icon={iconMenu}
              variant="ghost"
              size="md"
              aria-label={m.navOpenDrawer}
              aria-expanded={mobileNavOpen}
              onPress={() => setMobileNavOpen(true)}
            />
          </span>
          <Link to="/" className={styles.brand}>
            <span className={styles.brandTitle}>{m.siteName}</span>
            <span className={styles.brandLatin} lang="en" dir="ltr">
              {m.siteNameLatin}
            </span>
          </Link>
        </div>

        <div className={styles.topbarActions}>
          <div className={styles.topbarSearch}>
            <DocsSearch />
          </div>
          <div className={styles.topbarTheme}>
            <span className={styles.mobileThemeLabel} aria-hidden="true">
              {m.theme.legend}
            </span>
            <ThemeSwitch />
          </div>
        </div>
      </header>

      <div ref={sidebarRef} className={styles.sidebar} data-docs-sidebar>
        <nav className={styles.nav} aria-label={m.navLabel}>
          <NavTree
            idPrefix="sidebar"
            groups={DOCS_NAV}
            activeGroupId={activeGroupId}
            expandedKeys={expandedKeys}
            onExpandedChange={handleExpandedChange}
          />
        </nav>
      </div>

      <Sheet
        title={m.navLabel}
        description={m.navDrawerDescription}
        side="start"
        size="sm"
        isOpen={mobileNavOpen}
        onOpenChange={setMobileNavOpen}
        className={styles.mobileDrawer}
      >
        {(close) => (
          <nav className={styles.drawerNav} aria-label={m.navLabel} data-docs-mobile-nav>
            <NavTree
              idPrefix="drawer"
              groups={DOCS_NAV}
              activeGroupId={activeGroupId}
              expandedKeys={expandedKeys}
              onExpandedChange={handleExpandedChange}
              onNavigate={close}
            />
          </nav>
        )}
      </Sheet>

      <main id="main" className={styles.main} tabIndex={-1}>
        {children}
      </main>

      <footer className={styles.footer}>
        <code className={styles.build} dir="ltr" data-testid="build-info">
          {m.build(__NDS_BUILD__.branch, __NDS_BUILD__.sha)}
        </code>
      </footer>
    </div>
  );
}

interface NavTreeProps {
  idPrefix: string;
  groups: readonly NavGroup[];
  activeGroupId: string;
  expandedKeys: Set<Key>;
  onExpandedChange: (keys: Set<Key>) => void;
  onNavigate?: (() => void) | undefined;
}

function NavTree({
  idPrefix,
  groups,
  activeGroupId,
  expandedKeys,
  onExpandedChange,
  onNavigate,
}: NavTreeProps) {
  return (
    <RacDisclosureGroup
      allowsMultipleExpanded
      expandedKeys={expandedKeys}
      onExpandedChange={onExpandedChange}
      className={styles.navGroups ?? ''}
    >
      {groups.map((group) => {
        const isActiveGroup = group.id === activeGroupId;
        const isExpanded = expandedKeys.has(group.id);
        const totalItems = countNavGroupItems(group);

        return (
          <RacDisclosure
            key={group.id}
            id={group.id}
            className={styles.navGroup ?? ''}
            data-nav-group={group.id}
            data-active-group={isActiveGroup ? 'true' : undefined}
          >
            <RacButton slot="trigger" className={styles.groupTrigger ?? ''}>
              <span className={styles.groupTitle}>{group.title}</span>
              <span className={styles.groupMeta}>
                <span className={styles.groupCount} aria-hidden="true">
                  {formatNumber(totalItems)}
                </span>
                <span className={styles.groupChevron} aria-hidden="true">
                  <Icon icon={iconChevronDown} size="sm" />
                </span>
              </span>
            </RacButton>

            <RacDisclosurePanel className={styles.groupPanel ?? ''}>
              {isExpanded && (
                <div className={styles.groupPanelInner}>
                  {group.subGroups.map((sub) => {
                    const subHeadingId = sub.title
                      ? `${idPrefix}-nav-${group.id}-${sub.id}`
                      : undefined;

                    return (
                      <div key={sub.id} className={styles.subGroup}>
                        {sub.title && (
                          <p id={subHeadingId} className={styles.subGroupTitle}>
                            {sub.title}
                          </p>
                        )}
                        <ul className={styles.navList} aria-labelledby={subHeadingId}>
                          {sub.items.map((item) => (
                            <li key={resolveNavItemPath(item)} className={styles.navItem}>
                              <Link
                                to={item.to}
                                {...(item.params ? { params: item.params } : {})}
                                className={styles.navLink}
                                activeOptions={{ exact: true, includeSearch: false }}
                                activeProps={{ 'aria-current': 'page' }}
                                {...(onNavigate ? { onClick: onNavigate } : {})}
                              >
                                {item.label}
                              </Link>
                            </li>
                          ))}
                        </ul>
                      </div>
                    );
                  })}
                </div>
              )}
            </RacDisclosurePanel>
          </RacDisclosure>
        );
      })}
    </RacDisclosureGroup>
  );
}

function ThemeSwitch() {
  const { theme, setTheme } = useTheme();
  return (
    <ToggleButtonGroup
      aria-label={m.theme.legend}
      selectedKeys={[theme]}
      disallowEmptySelection
      onSelectionChange={(keys) => {
        const [next] = [...keys];
        if (next === 'light' || next === 'dark' || next === 'system') setTheme(next);
      }}
    >
      {THEME_CHOICES.map((choice) => (
        <ToggleButton key={choice} id={choice} size="sm">
          {m.theme[choice]}
        </ToggleButton>
      ))}
    </ToggleButtonGroup>
  );
}
