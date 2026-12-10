/**
 * Phase P8 · Wave 2 Reference Screen:
 * Negaresh Shop — Product Page (Desktop + Mobile) (`/reference/negaresh-product`).
 *
 * Composed strictly from approved NDS packages (`@negaresh/react`, `@negaresh/patterns`,
 * `@negaresh/icons`, `@negaresh/utils`, `@negaresh/tokens`, `@negaresh/theme-company`).
 * Supports deterministic URL states `?state=default|in-cart|out-of-stock` (+ `?theme=light|dark`).
 */
import {
  iconBell,
  iconBook,
  iconCart,
  iconCheck,
  iconFile,
  iconHelp,
  iconKey,
  iconMenu,
  iconMinus,
  iconPlus,
  iconReceipt,
  iconShield,
  iconStar,
  iconTrash,
} from '@negaresh/icons';
import {
  Cart,
  type CartLineItem,
  OrderSummary,
  Price,
  ProductCard,
  type ProductCardItem,
  ProductPage,
  Wishlist,
} from '@negaresh/patterns';
import {
  Accordion,
  AccordionItem,
  Badge,
  Breadcrumbs,
  Button,
  Code,
  Container,
  CopyButton,
  EmptyState,
  Footer,
  Heading,
  IconButton,
  Image,
  Inline,
  InlineAlert,
  type KeyValueEntry,
  KeyValueList,
  Link,
  LinkButton,
  LogoSlot,
  Section,
  SegmentedControl,
  SegmentedControlItem,
  Sheet,
  SheetTrigger,
  SkipLink,
  Stack,
  Surface,
  Tab,
  TabList,
  TabPanel,
  Tabs,
  Text,
  ToastProvider,
  TopBar,
  TopBarBrand,
  TopBarNav,
  TopBarNavLink,
  UserMenu,
  useToast,
  VisuallyHidden,
} from '@negaresh/react';
import { formatDate, formatNumber, formatPrice, maskPhone } from '@negaresh/utils';
import { createFileRoute } from '@tanstack/react-router';
import { useEffect, useState } from 'react';
import type { Key } from 'react-aria-components';
import {
  CUSTOMER_ACCOUNT,
  createInitialCartForState,
  type DeliveryFormat,
  FLAGSHIP_PRODUCT,
  type NegareshProductState,
  PRODUCT_EDITIONS,
  PRODUCT_FAQS,
  PRODUCT_GALLERY,
  RELATED_PRODUCTS,
  SHOP_FOOTER_GROUPS,
  SHOP_LEGAL_LINKS,
  SHOP_MEDIA,
} from './-negaresh-product-data.ts';
import styles from './negaresh-product.module.css';

const VALID_STATES = new Set<NegareshProductState>(['default', 'in-cart', 'out-of-stock']);

function parseState(raw: unknown): NegareshProductState {
  if (typeof raw === 'string' && VALID_STATES.has(raw as NegareshProductState)) {
    return raw as NegareshProductState;
  }
  return 'default';
}

function parseEditionId(raw: unknown): string | undefined {
  if (typeof raw === 'string' && PRODUCT_EDITIONS.some((e) => e.id === raw)) {
    return raw;
  }
  return undefined;
}

export const Route = createFileRoute('/reference/negaresh-product')({
  validateSearch: (
    search: Record<string, unknown>,
  ): { state?: NegareshProductState; edition?: string } => {
    const out: { state?: NegareshProductState; edition?: string } = {};
    if (search.state !== undefined) {
      out.state = parseState(search.state);
    }
    const edition = parseEditionId(search.edition);
    if (edition !== undefined) {
      out.edition = edition;
    }
    return out;
  },
  head: () => ({
    meta: [{ title: 'مجموعه نرم‌افزار روان‌سنجی نگرش ۴ · فروشگاه نگرش' }],
  }),
  component: NegareshProductPage,
});

function NegareshProductPage() {
  return (
    <ToastProvider placement="top-end">
      <NegareshProductWorkspace />
    </ToastProvider>
  );
}

function NegareshProductWorkspace() {
  const { state: searchState = 'default', edition: searchEdition } = Route.useSearch();
  const toast = useToast();

  const initialEditionId = searchEdition ?? PRODUCT_EDITIONS[0]!.id;
  const initialEdition =
    PRODUCT_EDITIONS.find((e) => e.id === initialEditionId) ?? PRODUCT_EDITIONS[0]!;

  const [viewState, setViewState] = useState<NegareshProductState>(searchState);
  const [selectedEditionId, setSelectedEditionId] = useState<string>(initialEdition.id);
  const [deliveryFormat, setDeliveryFormat] = useState<DeliveryFormat>(
    searchState === 'out-of-stock' ? 'physical' : 'digital',
  );
  const [cartItems, setCartItems] = useState<CartLineItem[]>(() =>
    createInitialCartForState(searchState, initialEdition),
  );
  const [cartSheetOpen, setCartSheetOpen] = useState(false);
  const [couponCode, setCouponCode] = useState<string | undefined>(undefined);
  const [couponError, setCouponError] = useState<string | undefined>(undefined);
  const [discount, setDiscount] = useState(0);
  const [activeTab, setActiveTab] = useState<Key>('specs');
  const [wishlistedIds, setWishlistedIds] = useState<Record<string, boolean>>({});
  const [restockNotified, setRestockNotified] = useState(false);

  useEffect(() => {
    const nextEdition =
      PRODUCT_EDITIONS.find((e) => e.id === (searchEdition ?? PRODUCT_EDITIONS[0]!.id)) ??
      PRODUCT_EDITIONS[0]!;
    setViewState(searchState);
    setSelectedEditionId(nextEdition.id);
    setDeliveryFormat(searchState === 'out-of-stock' ? 'physical' : 'digital');
    setCartItems(createInitialCartForState(searchState, nextEdition));
    setCartSheetOpen(false);
    setCouponCode(undefined);
    setCouponError(undefined);
    setDiscount(0);
    setActiveTab('specs');
    setWishlistedIds({});
    setRestockNotified(false);
  }, [searchState, searchEdition]);

  const activeEdition =
    PRODUCT_EDITIONS.find((e) => e.id === selectedEditionId) ?? PRODUCT_EDITIONS[0]!;
  const isOutOfStock = viewState === 'out-of-stock';
  const totalCartQty = cartItems.reduce((sum, item) => sum + item.quantity, 0);
  const cartSubtotal = cartItems.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
  const shippingCost =
    cartItems.length === 0 || deliveryFormat === 'digital'
      ? 0
      : FLAGSHIP_PRODUCT.physicalShippingToman;

  const isFlagshipWishlisted = Boolean(wishlistedIds[FLAGSHIP_PRODUCT.id]);

  const wishlistItems: ProductCardItem[] = [
    ...(isFlagshipWishlisted
      ? [
          {
            id: FLAGSHIP_PRODUCT.id,
            title: FLAGSHIP_PRODUCT.title,
            summary: activeEdition.description,
            category: FLAGSHIP_PRODUCT.category,
            imageSrc: SHOP_MEDIA.suiteOverview,
            imageAlt: PRODUCT_GALLERY[0]!.alt,
            editionCount: PRODUCT_EDITIONS.length,
            price: activeEdition.price,
            originalPrice: activeEdition.originalPrice,
            isWishlisted: true,
          },
        ]
      : []),
    ...RELATED_PRODUCTS.filter((item) => Boolean(wishlistedIds[item.id])).map((item) => ({
      ...item,
      isWishlisted: true,
    })),
  ];

  const editionsForPattern = PRODUCT_EDITIONS.map((edition) => ({
    id: edition.id,
    title: edition.title,
    description: edition.description,
    price: edition.price,
    ...(edition.originalPrice !== undefined ? { originalPrice: edition.originalPrice } : {}),
    ...(edition.badge !== undefined ? { badge: edition.badge } : {}),
    ...(isOutOfStock ? { isDisabled: true } : {}),
  }));

  const handleAddFlagshipToCart = (editionId: string) => {
    if (isOutOfStock) return;
    const chosen = PRODUCT_EDITIONS.find((e) => e.id === editionId) ?? activeEdition;
    const lineId = `${FLAGSHIP_PRODUCT.id}:${chosen.id}`;
    setCartItems((prev) => {
      const existing = prev.find((item) => item.id === lineId);
      if (existing) {
        return prev.map((item) =>
          item.id === lineId
            ? { ...item, quantity: Math.min(item.maxQuantity ?? 10, item.quantity + 1) }
            : item,
        );
      }
      return [
        ...prev,
        {
          id: lineId,
          title: FLAGSHIP_PRODUCT.title,
          edition: chosen.title,
          imageSrc: SHOP_MEDIA.suiteOverview,
          imageAlt: PRODUCT_GALLERY[0]!.alt,
          unitPrice: chosen.price,
          quantity: 1,
          maxQuantity: 10,
        },
      ];
    });
    if (viewState === 'default') {
      setViewState('in-cart');
    }
    toast.add(
      {
        tone: 'success',
        title: 'به سبد خرید اضافه شد',
        description: `${chosen.title} (${formatPrice(chosen.price)}) در سبد خرید ثبت شد.`,
        actionLabel: 'مشاهدهٔ سبد خرید',
        onAction: () => setCartSheetOpen(true),
      },
      { timeout: 5000 },
    );
  };

  const handleAddRelatedToCart = (productId: string) => {
    const product = RELATED_PRODUCTS.find((p) => p.id === productId);
    if (!product) return;
    setCartItems((prev) => {
      const existing = prev.find((item) => item.id === product.id);
      if (existing) {
        return prev.map((item) =>
          item.id === product.id
            ? { ...item, quantity: Math.min(item.maxQuantity ?? 10, item.quantity + 1) }
            : item,
        );
      }
      return [
        ...prev,
        {
          id: product.id,
          title: product.title,
          edition: product.category,
          imageSrc: product.imageSrc,
          imageAlt: product.imageAlt,
          unitPrice: product.price,
          quantity: 1,
          maxQuantity: 10,
        },
      ];
    });
    toast.add(
      {
        tone: 'success',
        title: 'محصول مرتبط به سبد خرید اضافه شد',
        description: `${product.title} (${formatPrice(product.price)})`,
        actionLabel: 'باز کردن سبد خرید',
        onAction: () => setCartSheetOpen(true),
      },
      { timeout: 5000 },
    );
  };

  const handleToggleWishlist = (productId: string, selected: boolean, label: string) => {
    setWishlistedIds((prev) => ({ ...prev, [productId]: selected }));
    toast.add(
      {
        tone: selected ? 'info' : 'neutral',
        title: selected ? 'در فهرست علاقه‌مندی‌ها ذخیره شد' : 'از فهرست علاقه‌مندی‌ها حذف شد',
        description: label,
      },
      { timeout: 3500 },
    );
  };

  const handleMoveWishlistToCart = (productId: string) => {
    if (productId === FLAGSHIP_PRODUCT.id) {
      if (isOutOfStock) {
        toast.add({
          tone: 'warning',
          title: 'این محصول هم‌اکنون ناموجود است',
          description: 'پس از شارژ موجودی از طریق پیامک اطلاع‌رسانی خواهد شد.',
        });
        return;
      }
      handleAddFlagshipToCart(activeEdition.id);
      return;
    }
    handleAddRelatedToCart(productId);
  };

  const handleQuantityChange = (id: string, nextQuantity: number) => {
    setCartItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, quantity: Math.max(1, nextQuantity) } : item)),
    );
  };

  const handleRemoveCartItem = (id: string) => {
    setCartItems((prev) => {
      const next = prev.filter((item) => item.id !== id);
      if (next.length === 0) {
        setCouponCode(undefined);
        setCouponError(undefined);
        setDiscount(0);
      }
      return next;
    });
    toast.add(
      {
        tone: 'neutral',
        title: 'کالا از سبد خرید حذف شد',
      },
      { timeout: 3000 },
    );
  };

  const handleApplyCoupon = (rawCode: string) => {
    const normalized = rawCode.trim().toUpperCase();
    if (normalized === FLAGSHIP_PRODUCT.validCouponCode) {
      setCouponCode(normalized);
      setCouponError(undefined);
      setDiscount(FLAGSHIP_PRODUCT.couponDiscountToman);
      toast.add(
        {
          tone: 'success',
          title: 'کد تخفیف اعمال شد',
          description: `${formatPrice(FLAGSHIP_PRODUCT.couponDiscountToman)} از مبلغ سفارش کسر شد.`,
        },
        { timeout: 4000 },
      );
      return;
    }
    setCouponError('کد تخفیف معتبر نیست. برای آزمایش از کد NEGARESH1405 استفاده کنید.');
  };

  const handleRemoveCoupon = () => {
    setCouponCode(undefined);
    setCouponError(undefined);
    setDiscount(0);
  };

  const handleProceedToCheckout = () => {
    setCartSheetOpen(false);
    toast.add(
      {
        tone: 'success',
        title: 'در حال انتقال به تسویهٔ سفارش',
        description: `مبلغ قابل پرداخت: ${formatPrice(Math.max(0, cartSubtotal - discount + shippingCost))}`,
      },
      { timeout: 4500 },
    );
  };

  const handleRequestRestockAlert = () => {
    setRestockNotified(true);
    toast.add(
      {
        tone: 'info',
        title: 'درخواست اطلاع‌رسانی موجودی ثبت شد',
        description: `به‌محض موجود شدن بسته، به شمارهٔ ${maskPhone(CUSTOMER_ACCOUNT.phone)} پیامک ارسال می‌شود.`,
      },
      { timeout: 5000 },
    );
  };

  const technicalSpecEntries: readonly KeyValueEntry[] = [
    {
      id: 'spec-sku',
      label: 'شناسهٔ کالا (SKU)',
      value: activeEdition.sku,
      code: true,
      copyValue: activeEdition.sku,
      copyLabel: 'کپی شناسهٔ کالا',
    },
    {
      id: 'spec-version',
      label: 'نسخهٔ فعلی نرم‌افزار',
      value: FLAGSHIP_PRODUCT.version,
      code: true,
    },
    {
      id: 'spec-release',
      label: 'تاریخ انتشار نسخه',
      value: formatDate(FLAGSHIP_PRODUCT.releaseDateIso),
    },
    {
      id: 'spec-seats',
      label: 'ظرفیت فعال‌سازی ویرایش انتخابی',
      value: activeEdition.seatsLabel,
    },
    {
      id: 'spec-delivery',
      label: 'شیوهٔ تحویل انتخابی',
      value:
        deliveryFormat === 'digital'
          ? 'تحویل آنی سریال در حساب کاربری و رجیستری (ارسال رایگان)'
          : `ارسال پستی بسته + قفل سخت‌افزاری (${formatPrice(FLAGSHIP_PRODUCT.physicalShippingToman)})`,
    },
    {
      id: 'spec-checksum',
      label: 'اثر انگشت نصاب (SHA-256)',
      value: FLAGSHIP_PRODUCT.checksumPrefix,
      code: true,
      copyValue: FLAGSHIP_PRODUCT.checksumPrefix,
      copyLabel: 'کپی اثر انگشت نصاب',
    },
  ];

  const systemRequirementEntries: readonly KeyValueEntry[] = [
    {
      id: 'req-os',
      label: 'سیستم‌عامل پشتیبانی‌شده',
      value: 'Windows 10 / 11 (64-bit)',
      ltr: true,
    },
    {
      id: 'req-cpu',
      label: 'پردازندهٔ پیشنهادی',
      value: 'Intel Core i3 یا معادل (نسل ۸ به بالا)',
    },
    {
      id: 'req-ram',
      label: 'حافظهٔ رم',
      value: 'حداقل ۴ گیگابایت (پیشنهادی ۸ گیگابایت)',
    },
    {
      id: 'req-disk',
      label: 'فضای خالی دیسک',
      value: '۱٫۵ گیگابایت روی SSD برای پایگاه پرونده‌ها',
    },
    {
      id: 'req-print',
      label: 'خروجی چاپ و گزارش',
      value: 'چاپگر A4 یا خروجی مستقیم PDF با فونت‌های تعبیه‌شده',
    },
    {
      id: 'req-activation',
      label: 'سامانهٔ فعال‌سازی',
      value: 'نیاز به یک‌بار دریافت کد فعال‌سازی از رجیستری نگرش',
    },
  ];

  const formattedReleaseDate = formatDate(FLAGSHIP_PRODUCT.releaseDateIso);
  const formattedRestockDate = formatDate(FLAGSHIP_PRODUCT.restockDateIso);

  return (
    <div
      className={styles.frame}
      data-negaresh-product=""
      data-view-state={viewState}
      data-delivery-format={deliveryFormat}
    >
      <SkipLink target="main-content" />

      <TopBar
        size="wide"
        sticky
        brand={
          <TopBarBrand href="/products/negaresh" aria-label="فروشگاه نگرش">
            <LogoSlot product="فروشگاه نگرش" size="sm" />
          </TopBarBrand>
        }
        nav={
          <TopBarNav aria-label="بخش‌های اصلی فروشگاه نگرش">
            <TopBarNavLink href="#product-hero" isCurrent>
              فروشگاه
            </TopBarNavLink>
            <TopBarNavLink href="/patterns/content-editorial">مجله</TopBarNavLink>
            <TopBarNavLink href="/patterns/courses">دوره‌ها</TopBarNavLink>
            <TopBarNavLink href="/reference/registry-activation">رجیستری</TopBarNavLink>
          </TopBarNav>
        }
        mobileMenu={
          <SheetTrigger>
            <IconButton icon={iconMenu} variant="ghost" aria-label="باز کردن فهرست فروشگاه" />
            <Sheet title="فروشگاه نگرش" description="دسترسی سریع به بخش‌ها" side="start" size="sm">
              {(close) => (
                <ul className={styles.mobileNavList}>
                  <li>
                    <LinkButton href="#product-hero" variant="secondary" fullWidth onPress={close}>
                      فروشگاه و صفحهٔ محصول
                    </LinkButton>
                  </li>
                  <li>
                    <LinkButton
                      href="#product-details"
                      variant="ghost"
                      fullWidth
                      onPress={close}
                    >
                      مشخصات فنی و پرسش‌های متداول
                    </LinkButton>
                  </li>
                  <li>
                    <LinkButton
                      href="/reference/registry-my-activations"
                      variant="ghost"
                      fullWidth
                      onPress={close}
                    >
                      فعال‌سازی‌های من (رجیستری)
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
            <Button
              variant="secondary"
              size="md"
              iconStart={iconCart}
              onPress={() => setCartSheetOpen(true)}
              data-testid="topbar-cart-btn"
            >
              <span className={styles.cartTriggerLabel}>
                <span className={styles.cartTriggerText}>سبد خرید</span>
                <Badge tone={totalCartQty > 0 ? 'accent' : 'neutral'} size="sm">
                  {formatNumber(totalCartQty, { maximumFractionDigits: 0 })}
                </Badge>
                <VisuallyHidden>کالا</VisuallyHidden>
              </span>
            </Button>
            <UserMenu
              label={maskPhone(CUSTOMER_ACCOUNT.phone)}
              ltr
              aria-label={`حساب کاربری ${maskPhone(CUSTOMER_ACCOUNT.phone)}`}
              name={CUSTOMER_ACCOUNT.name}
              subtitle={CUSTOMER_ACCOUNT.roleLabel}
              showThemeToggle
              items={[
                {
                  id: 'orders',
                  label: 'سفارش‌ها و فاکتورها',
                  href: '/patterns/commerce-orders',
                  icon: iconReceipt,
                },
                {
                  id: 'activations',
                  label: 'فعال‌سازی‌های من در رجیستری',
                  href: '/reference/registry-my-activations',
                  icon: iconKey,
                },
                {
                  id: 'wishlist',
                  label: `فهرست علاقه‌مندی‌ها (${formatNumber(wishlistItems.length, { maximumFractionDigits: 0 })})`,
                  icon: iconStar,
                  onAction: () => setActiveTab('wishlist'),
                },
              ]}
            />
          </div>
        }
      />

      <main id="main-content" tabIndex={-1} className={styles.mainLandmark}>
        <Container size="wide">
          <Stack gap="8">
            <Breadcrumbs
              maxItems={3}
              items={[
                { id: 'home', label: 'خانه', href: '/products/negaresh' },
                { id: 'shop', label: 'فروشگاه نگرش', href: '/patterns/commerce-catalog' },
                { id: 'cat', label: 'نرم‌افزارهای روان‌سنجی', href: '#product-hero' },
                { id: 'current', label: FLAGSHIP_PRODUCT.title },
              ]}
            />

            <header className={styles.masthead}>
              <div className={styles.mastheadHeader}>
                <Stack gap="2">
                  <Inline gap="2">
                    <Badge tone={isOutOfStock ? 'warning' : 'success'} size="sm" dot>
                      {isOutOfStock ? 'ناموجود موقت' : 'موجود · تحویل آنی دیجیتال'}
                    </Badge>
                    <Badge tone="neutral" size="sm">
                      {FLAGSHIP_PRODUCT.category}
                    </Badge>
                  </Inline>
                  <Heading level={1}>{FLAGSHIP_PRODUCT.title}</Heading>
                </Stack>

                <CopyButton
                  value={activeEdition.sku}
                  variant="secondary"
                  aria-label={`کپی شناسهٔ کالا ${activeEdition.sku}`}
                >
                  کپی شناسهٔ کالا
                </CopyButton>
              </div>

              <div className={styles.mastheadMeta}>
                <span className={styles.metaItem}>
                  <span>شناسه:</span>
                  <Code>{activeEdition.sku}</Code>
                </span>
                <span className={styles.metaItem}>
                  <span>نسخه:</span>
                  <Code>{FLAGSHIP_PRODUCT.version}</Code>
                </span>
                <span className={styles.metaItem}>
                  <span>آخرین به‌روزرسانی:</span>
                  <Text as="span" size="sm" weight="medium">
                    {formattedReleaseDate}
                  </Text>
                </span>
              </div>
            </header>

            {viewState === 'in-cart' && totalCartQty > 0 && (
              <InlineAlert
                tone="success"
                title="این محصول در سبد خرید شما ثبت شده است"
                actions={
                  <Button
                    variant="secondary"
                    iconStart={iconCart}
                    onPress={() => setCartSheetOpen(true)}
                    data-testid="inline-open-cart-btn"
                  >
                    باز کردن کشوی سبد خرید
                  </Button>
                }
              >
                هم‌اکنون {formatNumber(totalCartQty, { maximumFractionDigits: 0 })} کالا به مبلغ کل{' '}
                {formatPrice(cartSubtotal)} در سبد خرید دارید. می‌توانید کد تخفیف{' '}
                <Code>{FLAGSHIP_PRODUCT.validCouponCode}</Code> را در سبد خرید اعمال کنید.
              </InlineAlert>
            )}

            {isOutOfStock && (
              <InlineAlert
                tone="warning"
                title="بستهٔ فیزیکی و قفل سخت‌افزاری هم‌اکنون ناموجود است"
                actions={
                  <Button
                    variant={restockNotified ? 'secondary' : 'primary'}
                    iconStart={restockNotified ? iconCheck : iconBell}
                    isDisabled={restockNotified}
                    onPress={handleRequestRestockAlert}
                    data-testid="notify-restock-btn"
                  >
                    {restockNotified ? 'اطلاع‌رسانی ثبت شد' : 'اطلاع‌رسانی هنگام موجود شدن'}
                  </Button>
                }
              >
                موجودی تازهٔ قفل سخت‌افزاری تا تاریخ {formattedRestockDate} تأمین می‌شود. برای تهیهٔ
                فوری، نسخهٔ دیجیتال از طریق رجیستری نگرش بدون نیاز به ارسال پستی قابل استفاده است.
              </InlineAlert>
            )}

            <section id="product-hero" aria-label="انتخاب شیوهٔ تحویل و ویرایش محصول">
              <Stack gap="5">
                <div className={styles.deliveryBar}>
                  <div className={styles.deliveryInfo}>
                    <Text weight="semibold">شیوهٔ تحویل مجوز</Text>
                    <Text size="sm" tone="muted">
                      {deliveryFormat === 'digital'
                        ? activeEdition.deliverySummary
                        : isOutOfStock
                          ? `ارسال پستی بسته و قفل سخت‌افزاری موقتاً تا ${formattedRestockDate} ناموجود است.`
                          : `ارسال پستی پیشتاز همراه با قفل سخت‌افزاری (${formatPrice(FLAGSHIP_PRODUCT.physicalShippingToman)})`}
                    </Text>
                  </div>

                  <SegmentedControl
                    aria-label="شیوهٔ تحویل مجوز"
                    value={deliveryFormat}
                    isDisabled={isOutOfStock}
                    onChange={(next) => {
                      const fmt = next === 'physical' ? 'physical' : 'digital';
                      setDeliveryFormat(fmt);
                      toast.add(
                        {
                          tone: 'info',
                          title:
                            fmt === 'digital'
                              ? 'تحویل آنی دیجیتال انتخاب شد'
                              : 'ارسال بستهٔ فیزیکی انتخاب شد',
                          description:
                            fmt === 'digital'
                              ? 'سریال بلافاصله پس از پرداخت در رجیستری صادر می‌شود.'
                              : `هزینهٔ ارسال پیشتاز: ${formatPrice(FLAGSHIP_PRODUCT.physicalShippingToman)}`,
                        },
                        { timeout: 3000 },
                      );
                    }}
                  >
                    <SegmentedControlItem id="digital" icon={iconKey}>
                      مجوز دیجیتال (آنی)
                    </SegmentedControlItem>
                    <SegmentedControlItem id="physical" icon={iconShield}>
                      بستهٔ فیزیکی + قفل
                    </SegmentedControlItem>
                  </SegmentedControl>
                </div>

                <ProductPage
                  title={FLAGSHIP_PRODUCT.heroHeading}
                  summary={FLAGSHIP_PRODUCT.summary}
                  category={activeEdition.seatsLabel}
                  gallery={PRODUCT_GALLERY}
                  editions={editionsForPattern}
                  selectedEditionId={activeEdition.id}
                  onEditionChange={(nextId) => {
                    if (isOutOfStock) return;
                    setSelectedEditionId(nextId);
                  }}
                  isWishlisted={isFlagshipWishlisted}
                  onToggleWishlist={(selected) =>
                    handleToggleWishlist(FLAGSHIP_PRODUCT.id, selected, FLAGSHIP_PRODUCT.title)
                  }
                  onAddToCart={isOutOfStock ? undefined : handleAddFlagshipToCart}
                />

                {isOutOfStock && (
                  <div className={styles.outOfStockActions} data-testid="out-of-stock-bar">
                    <Stack gap="1">
                      <Text weight="semibold">این محصول هم‌اکنون قابل افزودن به سبد خرید نیست</Text>
                      <Text size="sm" tone="muted">
                        تاریخ تقریبی موجودی مجدد: {formattedRestockDate} · قیمت آخرین عرضه:{' '}
                        {formatPrice(activeEdition.price)}
                      </Text>
                    </Stack>
                    <Inline gap="2">
                      <Button variant="secondary" isDisabled>
                        ناموجود
                      </Button>
                      <Button
                        variant="primary"
                        iconStart={restockNotified ? iconCheck : iconBell}
                        isDisabled={restockNotified}
                        onPress={handleRequestRestockAlert}
                      >
                        {restockNotified ? 'در صف اطلاع‌رسانی' : 'خبرم کن'}
                      </Button>
                    </Inline>
                  </div>
                )}
              </Stack>
            </section>

            {viewState === 'in-cart' && (
              <section
                id="inline-cart-section"
                aria-label="سبد خرید فعال"
                data-testid="inline-cart-section"
              >
                <Cart
                  aria-label="سبد خرید صفحهٔ محصول"
                  items={cartItems}
                  discount={discount}
                  shipping={shippingCost}
                  couponCode={couponCode}
                  couponError={couponError}
                  onQuantityChange={handleQuantityChange}
                  onRemoveItem={handleRemoveCartItem}
                  onApplyCoupon={handleApplyCoupon}
                  onRemoveCoupon={handleRemoveCoupon}
                  onProceedToCheckout={handleProceedToCheckout}
                />
              </section>
            )}

            <section id="product-details" aria-label="مشخصات فنی، پرسش‌های متداول و علاقه‌مندی‌ها">
              <Tabs
                variant="underline"
                selectedKey={activeTab}
                onSelectionChange={setActiveTab}
              >
                <TabList aria-label="بخش‌های اطلاعات محصول">
                  <Tab id="specs" icon={iconFile}>
                    مشخصات فنی و سیستم
                  </Tab>
                  <Tab id="faq" icon={iconHelp} badge={PRODUCT_FAQS.length}>
                    پرسش‌های متداول
                  </Tab>
                  <Tab id="wishlist" icon={iconStar} badge={wishlistItems.length}>
                    علاقه‌مندی‌ها
                  </Tab>
                </TabList>

                <TabPanel id="specs">
                  <Stack gap="4">
                    <Heading level={2}>مشخصات فنی و نیازمندی‌های سیستم</Heading>
                    <div className={styles.specsGrid}>
                      <Surface>
                        <Section>
                          <Stack gap="3">
                            <Heading level={3}>شناسهٔ فنی و شرایط مجوز</Heading>
                            <KeyValueList items={technicalSpecEntries} />
                          </Stack>
                        </Section>
                      </Surface>

                      <Surface>
                        <Section>
                          <Stack gap="3">
                            <Heading level={3}>نیازمندی‌های سیستم (ویندوز)</Heading>
                            <KeyValueList items={systemRequirementEntries} />
                            <Inline gap="2">
                              <Link href="/reference/registry-activation" variant="standalone">
                                آشنایی با صفحهٔ فعال‌سازی سریال در رجیستری نگرش
                              </Link>
                            </Inline>
                          </Stack>
                        </Section>
                      </Surface>
                    </div>
                  </Stack>
                </TabPanel>

                <TabPanel id="faq">
                  <Stack gap="4">
                    <Heading level={2}>پرسش‌های متداول</Heading>
                    <Accordion defaultExpandedKeys={[PRODUCT_FAQS[0]!.id]}>
                      {PRODUCT_FAQS.map((faq) => (
                        <AccordionItem key={faq.id} id={faq.id} title={faq.question}>
                          <Text as="p" tone="muted" leading="text">
                            {faq.answer}
                          </Text>
                        </AccordionItem>
                      ))}
                    </Accordion>
                  </Stack>
                </TabPanel>

                <TabPanel id="wishlist">
                  <Wishlist
                    items={wishlistItems}
                    aria-label="فهرست علاقه‌مندی‌های فروشگاه نگرش"
                    onMoveToCart={handleMoveWishlistToCart}
                    onRemove={(id) =>
                      handleToggleWishlist(
                        id,
                        false,
                        id === FLAGSHIP_PRODUCT.id
                          ? FLAGSHIP_PRODUCT.title
                          : (RELATED_PRODUCTS.find((p) => p.id === id)?.title ?? 'محصول'),
                      )
                    }
                  />
                </TabPanel>
              </Tabs>
            </section>

            <section id="related-products" aria-label="محصولات مرتبط فروشگاه نگرش">
              <Stack gap="4">
                <div className={styles.sectionHeader}>
                  <Heading level={2}>محصولات و ماژول‌های مرتبط</Heading>
                  <Link href="/patterns/commerce-catalog" variant="standalone">
                    مشاهدهٔ الگوی کاتالوگ فروشگاه
                  </Link>
                </div>

                <div className={styles.relatedGrid}>
                  {RELATED_PRODUCTS.map((item) => (
                    <ProductCard
                      key={item.id}
                      product={{ ...item, isWishlisted: Boolean(wishlistedIds[item.id]) }}
                      onToggleWishlist={(id, selected) =>
                        handleToggleWishlist(id, selected, item.title)
                      }
                      onAddToCart={handleAddRelatedToCart}
                    />
                  ))}
                </div>
              </Stack>
            </section>
          </Stack>
        </Container>
      </main>

      <section
        aria-label="نوار خرید سریع موبایل"
        className={styles.mobileStickyBar}
        data-testid="mobile-sticky-bar"
      >
        <div className={styles.mobileStickyPrice}>
          <span className={styles.mobileStickyEdition}>{activeEdition.title}</span>
          <Price amount={activeEdition.price} size="sm" />
        </div>

        {isOutOfStock ? (
          <Button
            variant="secondary"
            iconStart={restockNotified ? iconCheck : iconBell}
            isDisabled={restockNotified}
            onPress={handleRequestRestockAlert}
            data-testid="mobile-sticky-cta"
          >
            {restockNotified ? 'ثبت شد' : 'اطلاع‌رسانی'}
          </Button>
        ) : totalCartQty > 0 ? (
          <Button
            variant="primary"
            iconStart={iconCart}
            onPress={() => setCartSheetOpen(true)}
            data-testid="mobile-sticky-cta"
          >
            مشاهدهٔ سبد ({formatNumber(totalCartQty, { maximumFractionDigits: 0 })})
          </Button>
        ) : (
          <Button
            variant="primary"
            iconStart={iconCart}
            onPress={() => handleAddFlagshipToCart(activeEdition.id)}
            data-testid="mobile-sticky-cta"
          >
            افزودن به سبد
          </Button>
        )}
      </section>

      <Footer
        size="wide"
        tone="sunken"
        brand={<LogoSlot product="فروشگاه نگرش" size="sm" />}
        description="مرجع رسمی نرم‌افزارهای روان‌سنجی، آزمون‌های استاندارد بالینی و دوره‌های تخصصی نگرش با قیمت‌گذاری شفاف به تومان و فعال‌سازی آنلاین."
        groups={SHOP_FOOTER_GROUPS}
        legalLinks={SHOP_LEGAL_LINKS}
        copyright="© ۱۴۰۵ نگرش برتر سپاهان · ساخته‌شده با دیزاین سیستم نگرش (NDS)"
      />

      <Sheet
        isOpen={cartSheetOpen}
        onOpenChange={setCartSheetOpen}
        side="end"
        size="lg"
        title="سبد خرید"
        description={
          totalCartQty > 0
            ? `${formatNumber(totalCartQty, { maximumFractionDigits: 0 })} کالا آمادهٔ تسویه`
            : 'سبد خرید شما در حال حاضر خالی است'
        }
      >
        {cartItems.length === 0 ? (
          <EmptyState
            icon={iconCart}
            title="سبد خرید شما خالی است"
            description="برای شروع خرید، ویرایش دلخواه خود از مجموعه نرم‌افزار نگرش ۴ یا یکی از ماژول‌های مرتبط را به سبد اضافه کنید."
            action={
              <Button variant="primary" iconStart={iconBook} onPress={() => setCartSheetOpen(false)}>
                بازگشت به صفحهٔ محصول
              </Button>
            }
          />
        ) : (
          <Stack gap="5">
            <ul className={styles.sheetCartList} aria-label="اقلام سبد خرید">
              {cartItems.map((item) => (
                <li key={item.id} className={styles.sheetCartItem}>
                  <div className={styles.sheetCartThumb}>
                    {item.imageSrc && (
                      <Image src={item.imageSrc} alt={item.imageAlt ?? item.title} ratio="1/1" />
                    )}
                  </div>
                  <div className={styles.sheetCartBody}>
                    <Stack gap="1">
                      <Text weight="semibold" size="sm">
                        {item.title}
                      </Text>
                      {item.edition && (
                        <Text size="xs" tone="muted">
                          {item.edition}
                        </Text>
                      )}
                      <Price amount={item.unitPrice * item.quantity} size="sm" />
                    </Stack>

                    <div className={styles.sheetCartControls}>
                      <div className={styles.qtyStepper}>
                        <IconButton
                          variant="ghost"
                          icon={iconMinus}
                          aria-label={`کاهش تعداد ${item.title}`}
                          isDisabled={item.quantity <= 1}
                          onPress={() => handleQuantityChange(item.id, item.quantity - 1)}
                        />
                        <span className={styles.qtyValue} data-testid={`sheet-qty-${item.id}`}>
                          {formatNumber(item.quantity, { maximumFractionDigits: 0 })}
                        </span>
                        <IconButton
                          variant="ghost"
                          icon={iconPlus}
                          aria-label={`افزایش تعداد ${item.title}`}
                          isDisabled={
                            item.maxQuantity !== undefined && item.quantity >= item.maxQuantity
                          }
                          onPress={() => handleQuantityChange(item.id, item.quantity + 1)}
                        />
                      </div>

                      <IconButton
                        variant="ghost"
                        icon={iconTrash}
                        aria-label={`حذف ${item.title} از سبد خرید`}
                        onPress={() => handleRemoveCartItem(item.id)}
                      />
                    </div>
                  </div>
                </li>
              ))}
            </ul>

            <OrderSummary
              subtotal={cartSubtotal}
              discount={discount}
              shipping={shippingCost}
              couponCode={couponCode}
              couponError={couponError}
              onApplyCoupon={handleApplyCoupon}
              onRemoveCoupon={handleRemoveCoupon}
              action={
                <Button
                  variant="primary"
                  fullWidth
                  onPress={handleProceedToCheckout}
                  data-testid="sheet-checkout-btn"
                >
                  ادامهٔ فرایند خرید
                </Button>
              }
            />
          </Stack>
        )}
      </Sheet>
    </div>
  );
}
