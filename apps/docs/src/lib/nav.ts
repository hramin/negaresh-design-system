import { buildBrandNavGroups } from '../docs/brands/registry.ts';
import {
  ASSESSMENT_CATALOG,
  CHART_CATALOG,
  COMPONENT_CATALOG,
  type CatalogDocItem,
  PATTERN_CATALOG,
} from '../docs/catalog.ts';
import { m } from './messages.ts';

export interface NavItem {
  to: string;
  params?: Record<string, string>;
  label: string;
}

export interface NavSubGroup {
  id: string;
  title?: string;
  items: readonly NavItem[];
}

export interface NavGroup {
  id: string;
  title: string;
  subGroups: readonly NavSubGroup[];
}

const COMPONENT_SUBGROUPS: readonly {
  id: string;
  title: string;
  slugs: readonly string[];
}[] = [
  {
    id: 'primitives',
    title: m.navSubGroups.primitives,
    slugs: [
      'theme-provider',
      'layout',
      'surface',
      'typography',
      'ltr-code',
      'icon',
      'logo-slot',
      'a11y-helpers',
    ],
  },
  {
    id: 'actions',
    title: m.navSubGroups.actions,
    slugs: ['button', 'link', 'button-group', 'toggle-button', 'copy-button', 'menu'],
  },
  {
    id: 'inputs',
    title: m.navSubGroups.inputs,
    slugs: [
      'text-field',
      'text-area',
      'search-field',
      'phone-field',
      'serial-field',
      'password-field',
      'form',
      'select',
      'combobox',
      'checkbox',
      'radio-group',
      'choice-card',
      'segmented-control',
      'switch',
      'tag-group',
      'number-field',
      'slider',
      'date-picker',
      'time-field',
      'otp-field',
      'file-upload',
    ],
  },
  {
    id: 'feedback',
    title: m.navSubGroups.feedback,
    slugs: [
      'inline-alert',
      'banner',
      'toast',
      'badge',
      'status-badge',
      'progress-meter',
      'usage-meter',
      'spinner',
      'skeleton',
      'empty-state',
      'error-page',
    ],
  },
  {
    id: 'overlays',
    title: m.navSubGroups.overlays,
    slugs: ['dialog', 'sheet', 'popover', 'tooltip', 'contextual-help'],
  },
  {
    id: 'navigation',
    title: m.navSubGroups.navigation,
    slugs: [
      'top-bar',
      'account-pill',
      'side-nav',
      'tab-strip',
      'tabs',
      'breadcrumbs',
      'pagination',
      'stepper',
      'disclosure',
      'user-menu',
      'footer',
    ],
  },
  {
    id: 'data-display',
    title: m.navSubGroups.dataDisplay,
    slugs: [
      'avatar',
      'verified-badge',
      'card',
      'image',
      'key-value-list',
      'data-table',
      'filter-bar',
      'bulk-action-bar',
      'list',
      'stat-tile',
      'timeline',
      'diff-view',
    ],
  },
];

function buildComponentSubGroups(catalog: readonly CatalogDocItem[]): NavSubGroup[] {
  const bySlug = new Map(catalog.map((item) => [item.slug, item]));
  const assigned = new Set<string>();

  const groups: NavSubGroup[] = [
    {
      id: 'components-all',
      items: [{ to: '/components', label: m.nav.components }],
    },
  ];

  for (const def of COMPONENT_SUBGROUPS) {
    const items: NavItem[] = [];
    for (const slug of def.slugs) {
      const doc = bySlug.get(slug);
      if (!doc) continue;
      assigned.add(slug);
      items.push({
        to: '/components/$slug',
        params: { slug: doc.slug },
        label: doc.title,
      });
    }
    if (items.length > 0) {
      groups.push({ id: def.id, title: def.title, items });
    }
  }

  const remaining = catalog.filter((doc) => !assigned.has(doc.slug));
  if (remaining.length > 0) {
    groups.push({
      id: 'other-components',
      title: m.navSubGroups.otherComponents,
      items: remaining.map((doc) => ({
        to: '/components/$slug',
        params: { slug: doc.slug },
        label: doc.title,
      })),
    });
  }

  return groups;
}

/**
 * Builds the organized Persian docs navigation tree while preserving 100% of existing
 * routes and dynamically injecting registered `docs.manifest.ts` brand groups.
 */
export function buildDocsNav(): readonly NavGroup[] {
  const brandSubGroups: NavSubGroup[] = buildBrandNavGroups().map((brandGroup, idx) => ({
    id: `brand-manifest-${idx}`,
    title: brandGroup.title,
    items: brandGroup.items,
  }));

  return [
    {
      id: 'start',
      title: m.navGroups.start,
      subGroups: [
        {
          id: 'start-primary',
          items: [
            { to: '/', label: m.nav.overview },
            { to: '/start', label: m.nav.start },
            { to: '/playground', label: m.nav.playground },
            { to: '/guides/tanstack-form-zod', label: m.nav.formAdapter },
          ],
        },
        {
          id: 'start-resources',
          title: m.navSubGroups.resources,
          items: [
            { to: '/search', label: m.nav.search },
            { to: '/decisions', label: m.nav.decisions },
            { to: '/changelog', label: m.nav.changelog },
          ],
        },
      ],
    },
    {
      id: 'foundations',
      title: m.navGroups.foundations,
      subGroups: [
        {
          id: 'foundations-list',
          items: [
            { to: '/foundations/color', label: m.nav.color },
            { to: '/foundations/typography', label: m.nav.typography },
            { to: '/foundations/layout', label: m.nav.layout },
            { to: '/foundations/motion', label: m.nav.motion },
            { to: '/foundations/icons', label: m.nav.icons },
            { to: '/foundations/localization', label: m.nav.localization },
            { to: '/foundations/accessibility', label: m.nav.accessibility },
            { to: '/foundations/content', label: m.nav.content },
            { to: '/foundations/data-viz', label: m.nav.dataViz },
            { to: '/tokens', label: m.nav.tokens },
          ],
        },
      ],
    },
    {
      id: 'components',
      title: m.navGroups.components,
      subGroups: buildComponentSubGroups(COMPONENT_CATALOG),
    },
    {
      id: 'charts-assessment',
      title: m.navGroups.chartsAssessment,
      subGroups: [
        {
          id: 'charts',
          title: m.navSubGroups.charts,
          items: [
            { to: '/charts', label: m.nav.charts },
            ...CHART_CATALOG.map((d) => ({
              to: '/charts/$slug',
              params: { slug: d.slug },
              label: d.title,
            })),
          ],
        },
        {
          id: 'assessment',
          title: m.navSubGroups.assessment,
          items: [
            { to: '/assessment', label: m.nav.assessment },
            ...ASSESSMENT_CATALOG.map((d) => ({
              to: '/assessment/$slug',
              params: { slug: d.slug },
              label: d.title,
            })),
          ],
        },
      ],
    },
    {
      id: 'patterns',
      title: m.navGroups.patterns,
      subGroups: [
        {
          id: 'patterns-list',
          items: [
            { to: '/patterns', label: m.nav.patterns },
            ...PATTERN_CATALOG.map((d) => ({
              to: '/patterns/$slug',
              params: { slug: d.slug },
              label: d.title,
            })),
          ],
        },
      ],
    },
    {
      id: 'products-brands',
      title: m.navGroups.productsBrands,
      subGroups: [
        {
          id: 'products',
          title: m.navSubGroups.products,
          items: [
            { to: '/products', label: m.nav.products },
            { to: '/products/registry', label: m.nav.productRegistry },
            { to: '/products/negaresh', label: m.nav.productNegaresh },
            { to: '/products/test-platform', label: m.nav.productTestPlatform },
            { to: '/products/ravanma', label: m.nav.productRavanma },
          ],
        },
        {
          id: 'brands',
          title: m.navSubGroups.brands,
          items: [{ to: '/brands', label: m.nav.brands }],
        },
        ...brandSubGroups,
      ],
    },
    {
      id: 'reference',
      title: m.navGroups.reference,
      subGroups: [
        {
          id: 'reference-list',
          items: [
            { to: '/reference/registry-activation', label: m.nav.reference },
            { to: '/reference/registry-my-activations', label: m.nav.registryMyActivations },
            { to: '/reference/negaresh-product', label: m.nav.negareshProduct },
            { to: '/reference/negaresh-article', label: m.nav.negareshArticle },
            { to: '/reference/negaresh-expert', label: m.nav.negareshExpert },
            { to: '/reference/test-platform-flow', label: m.nav.testPlatformFlow },
            { to: '/reference/admin-serials', label: m.nav.adminSerialsList },
            {
              to: '/reference/admin-serials/$serial',
              params: { serial: 'N25AG-EMV0K' },
              label: m.nav.adminSerialDetail,
            },
            { to: '/reference/assessment-report', label: m.nav.assessmentReport },
            { to: '/reference/keycloak-login', label: m.nav.keycloakLogin },
          ],
        },
      ],
    },
  ];
}

export const DOCS_NAV: readonly NavGroup[] = buildDocsNav();

/** Resolves a TanStack Router template path + params into its concrete URL pathname. */
export function resolveNavItemPath(item: NavItem): string {
  if (!item.params) return item.to;
  let path = item.to;
  for (const [key, value] of Object.entries(item.params)) {
    path = path.replace(`$${key}`, value);
  }
  return path;
}

/** Counts total links inside a top-level navigation group. */
export function countNavGroupItems(group: NavGroup): number {
  return group.subGroups.reduce((sum, sub) => sum + sub.items.length, 0);
}

/** Resolves the collapsible sidebar group ID that owns `pathname`. */
export function resolveActiveNavGroupId(
  pathname: string,
  groups: readonly NavGroup[] = DOCS_NAV,
): string {
  const normalized = pathname.length > 1 ? pathname.replace(/\/+$/, '') : pathname;

  for (const group of groups) {
    for (const sub of group.subGroups) {
      for (const item of sub.items) {
        if (resolveNavItemPath(item) === normalized) {
          return group.id;
        }
      }
    }
  }

  if (normalized.startsWith('/foundations') || normalized.startsWith('/tokens')) {
    return 'foundations';
  }
  if (normalized.startsWith('/components')) {
    return 'components';
  }
  if (normalized.startsWith('/charts') || normalized.startsWith('/assessment')) {
    return 'charts-assessment';
  }
  if (normalized.startsWith('/patterns')) {
    return 'patterns';
  }
  if (normalized.startsWith('/products') || normalized.startsWith('/brands')) {
    return 'products-brands';
  }
  if (normalized.startsWith('/reference')) {
    return 'reference';
  }
  return 'start';
}
