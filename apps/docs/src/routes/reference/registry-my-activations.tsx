/**
 * Phase P8 · Wave 1 Reference Screen:
 * Registry — My Activations + Buy +1 Activation Flow (`/reference/registry-my-activations`).
 *
 * Composed strictly from approved NDS packages (`@negaresh/react`, `@negaresh/patterns`,
 * `@negaresh/icons`, `@negaresh/utils`, `@negaresh/tokens`, `@negaresh/theme-company`).
 * Supports deterministic URL states `?state=list|buy|success|empty` (+ `?theme=light|dark`).
 */
import {
  iconApp,
  iconArrowStart,
  iconCard,
  iconCart,
  iconHelp,
  iconKey,
  iconLock,
  iconPlus,
  iconReceipt,
  iconShield,
  iconSuccess,
} from '@negaresh/icons';
import {
  AccountShell,
  type ActivationRecord,
  CodeDisplay,
  GatewayPicker,
  MyActivations,
  OrderSummary,
  PaymentResult,
} from '@negaresh/patterns';
import {
  Badge,
  Button,
  Code,
  Dialog,
  Heading,
  Icon,
  Inline,
  InlineAlert,
  KeyValueList,
  LinkButton,
  Section,
  Sheet,
  type SideNavGroupData,
  Stack,
  type StatTileProps,
  StatusBadge,
  Surface,
  Text,
  ToastProvider,
  UsageMeter,
  useToast,
} from '@negaresh/react';
import { formatDateTime, formatNumber, formatPrice, maskPhone } from '@negaresh/utils';
import { createFileRoute } from '@tanstack/react-router';
import { useEffect, useState } from 'react';
import {
  CUSTOMER_ACCOUNT,
  DEFAULT_SUCCESS_RECEIPT,
  formatOrderNumberForSerial,
  INITIAL_ACTIVATION_RECORDS,
  INITIAL_LICENSES,
  type PurchaseReceipt,
  REGISTRY_FOOTER_GROUPS,
  REGISTRY_GATEWAYS,
  type RegistryLicense,
  type RegistryMyActivationsState,
} from './-registry-my-activations-data.ts';
import styles from './registry-my-activations.module.css';

const VALID_STATES = new Set<RegistryMyActivationsState>(['list', 'buy', 'success', 'empty']);

function parseState(raw: unknown): RegistryMyActivationsState {
  if (typeof raw === 'string' && VALID_STATES.has(raw as RegistryMyActivationsState)) {
    return raw as RegistryMyActivationsState;
  }
  return 'list';
}

function parseSerial(raw: unknown): string | undefined {
  if (typeof raw === 'string' && raw.trim().length > 0) {
    return raw.trim().toUpperCase();
  }
  return undefined;
}

export const Route = createFileRoute('/reference/registry-my-activations')({
  validateSearch: (
    search: Record<string, unknown>,
  ): { state?: RegistryMyActivationsState; serial?: string } => {
    const out: { state?: RegistryMyActivationsState; serial?: string } = {};
    if (search.state !== undefined) {
      out.state = parseState(search.state);
    }
    const serial = parseSerial(search.serial);
    if (serial !== undefined) {
      out.serial = serial;
    }
    return out;
  },
  head: () => ({
    meta: [{ title: 'فعال‌سازی‌های من و خرید +۱ فعال‌سازی · رجیستری نگرش' }],
  }),
  component: RegistryMyActivationsPage,
});

function buildInitialLicensesForState(state: RegistryMyActivationsState): RegistryLicense[] {
  if (state === 'empty') return [];
  if (state === 'success') {
    return INITIAL_LICENSES.map((lic) =>
      lic.serial === DEFAULT_SUCCESS_RECEIPT.serial
        ? {
            ...lic,
            status: 'active' as const,
            limit: DEFAULT_SUCCESS_RECEIPT.newLimit,
            sourceNote: DEFAULT_SUCCESS_RECEIPT.newSourceNote,
            purchasedExtraSlots: lic.purchasedExtraSlots + 1,
          }
        : { ...lic },
    );
  }
  return INITIAL_LICENSES.map((lic) => ({ ...lic }));
}

function buildInitialRecordsForState(state: RegistryMyActivationsState): ActivationRecord[] {
  if (state === 'empty') return [];
  return INITIAL_ACTIVATION_RECORDS.map((rec) => ({ ...rec }));
}

function RegistryMyActivationsPage() {
  return (
    <ToastProvider placement="bottom-center">
      <RegistryMyActivationsWorkspace />
    </ToastProvider>
  );
}

function RegistryMyActivationsWorkspace() {
  const { state: searchState = 'list', serial: searchSerial } = Route.useSearch();
  const toast = useToast();

  const [viewState, setViewState] = useState<RegistryMyActivationsState>(searchState);
  const [licenses, setLicenses] = useState<RegistryLicense[]>(() =>
    buildInitialLicensesForState(searchState),
  );
  const [records, setRecords] = useState<ActivationRecord[]>(() =>
    buildInitialRecordsForState(searchState),
  );
  const [selectedSerial, setSelectedSerial] = useState<string>(
    () => searchSerial ?? INITIAL_LICENSES[0]?.serial ?? 'N25AG-EMV0K',
  );
  const [gatewayId, setGatewayId] = useState<string>(REGISTRY_GATEWAYS[0]?.id ?? 'behpardakht');
  const [buyDialogOpen, setBuyDialogOpen] = useState(false);
  const [codeSheetLicenseId, setCodeSheetLicenseId] = useState<string | null>(null);
  const [receipt, setReceipt] = useState<PurchaseReceipt>(DEFAULT_SUCCESS_RECEIPT);

  useEffect(() => {
    setViewState(searchState);
    setLicenses(buildInitialLicensesForState(searchState));
    setRecords(buildInitialRecordsForState(searchState));
    setBuyDialogOpen(false);
    setCodeSheetLicenseId(null);
    if (searchSerial) {
      setSelectedSerial(searchSerial);
    } else {
      setSelectedSerial(INITIAL_LICENSES[0]?.serial ?? 'N25AG-EMV0K');
    }
    if (searchState === 'success') {
      setReceipt(DEFAULT_SUCCESS_RECEIPT);
    }
  }, [searchState, searchSerial]);

  const targetLicense =
    licenses.find((lic) => lic.serial === selectedSerial) ??
    licenses[0] ??
    INITIAL_LICENSES[0]!;
  const sheetLicense = licenses.find((lic) => lic.id === codeSheetLicenseId) ?? null;

  const totalUsed = licenses.reduce((sum, l) => sum + l.used, 0);
  const totalLimit = licenses.reduce((sum, l) => sum + l.limit, 0);
  const totalExtraPurchased = licenses.reduce((sum, l) => sum + l.purchasedExtraSlots, 0);
  const maskedPhone = maskPhone(CUSTOMER_ACCOUNT.phone);

  const openBuyDialogFor = (serial: string) => {
    setSelectedSerial(serial);
    setBuyDialogOpen(true);
  };

  const handleConfirmPurchase = (licenseToUpgrade: RegistryLicense) => {
    const gateway = REGISTRY_GATEWAYS.find((g) => g.id === gatewayId) ?? REGISTRY_GATEWAYS[0]!;
    const nextLimit = licenseToUpgrade.limit + 1;
    const nextExtraCount = licenseToUpgrade.purchasedExtraSlots + 1;
    const nextSourceNote = `سقف پیش‌فرض محصول + ${formatNumber(nextExtraCount, { maximumFractionDigits: 0 })} فعال‌سازی خریداری‌شده`;

    setLicenses((prev) =>
      prev.map((lic) =>
        lic.id === licenseToUpgrade.id
          ? {
              ...lic,
              status: 'active',
              limit: nextLimit,
              purchasedExtraSlots: nextExtraCount,
              sourceNote: nextSourceNote,
            }
          : lic,
      ),
    );

    const nextReceipt: PurchaseReceipt = {
      orderNumber:
        licenseToUpgrade.serial === DEFAULT_SUCCESS_RECEIPT.serial && nextExtraCount === 1
          ? DEFAULT_SUCCESS_RECEIPT.orderNumber
          : formatOrderNumberForSerial(licenseToUpgrade.serial, nextExtraCount),
      trackingCode: DEFAULT_SUCCESS_RECEIPT.trackingCode,
      serial: licenseToUpgrade.serial,
      productName: licenseToUpgrade.productName,
      gatewayId: gateway.id,
      gatewayName: gateway.name,
      amount: licenseToUpgrade.extraSlotPrice,
      paidAt: DEFAULT_SUCCESS_RECEIPT.paidAt,
      newUsed: licenseToUpgrade.used,
      newLimit: nextLimit,
      newSourceNote: nextSourceNote,
      activationCode: licenseToUpgrade.latestActivationCode,
      systemCode: licenseToUpgrade.latestSystemCode,
    };

    setReceipt(nextReceipt);
    setBuyDialogOpen(false);
    setViewState('success');
    toast.add({
      title: 'پرداخت با موفقیت ثبت شد',
      description: `سقف سریال ${licenseToUpgrade.serial} به ${formatNumber(nextLimit, { maximumFractionDigits: 0 })} رایانه افزایش یافت.`,
      tone: 'success',
      icon: iconSuccess,
    });
  };

  const handleResendCode = (recordId: string) => {
    const target = records.find((r) => r.id === recordId);
    if (!target) return;
    setRecords((prev) =>
      prev.map((r) => (r.id === recordId ? { ...r, resendCooldownSeconds: 60 } : r)),
    );
    toast.add({
      title: 'کد فعال‌سازی دوباره ارسال شد',
      description: `کد فعال‌سازی سریال ${target.serial} به شمارهٔ ${maskedPhone} پیامک شد.`,
      tone: 'success',
      icon: iconSuccess,
    });
  };

  const handleCodeCopied = () => {
    toast.add(
      {
        title: 'کد فعال‌سازی کپی شد',
        description: 'می‌توانید کد را مستقیماً در پنجرهٔ فعال‌سازی برنامه جای‌گذاری کنید.',
        tone: 'neutral',
        icon: iconSuccess,
      },
      { timeout: 2400 },
    );
  };

  const navGroups: SideNavGroupData[] = [
    {
      id: 'registry-account',
      title: 'حساب رجیستری',
      items: [
        {
          id: 'my-activations',
          label: 'فعال‌سازی‌های من',
          icon: iconKey,
          badge: licenses.length,
          isCurrent: viewState === 'list' || viewState === 'empty',
          onPress: () => setViewState(licenses.length === 0 ? 'empty' : 'list'),
        },
        {
          id: 'buy-extra',
          label: 'خرید +۱ فعال‌سازی',
          icon: iconCart,
          isCurrent: viewState === 'buy',
          onPress: () => setViewState('buy'),
        },
        {
          id: 'receipts',
          label: 'رسید خرید ظرفیت',
          icon: iconReceipt,
          badge: totalExtraPurchased,
          isCurrent: viewState === 'success',
          onPress: () => setViewState('success'),
        },
      ],
    },
    {
      id: 'registry-shortcuts',
      title: 'دسترسی سریع',
      items: [
        {
          id: 'activate-new',
          label: 'فعال‌سازی سریال تازه',
          href: '/reference/registry-activation',
          icon: iconShield,
        },
        {
          id: 'product-overview',
          label: 'مستندات محصول رجیستری',
          href: '/products/registry',
          icon: iconHelp,
        },
      ],
    },
  ];

  const stats: StatTileProps[] =
    viewState === 'empty'
      ? [
          {
            label: 'سریال‌های ثبت‌شده',
            value: 0,
            unit: 'سریال',
            helperText: 'هنوز سریالی به این حساب متصل نشده است.',
            icon: iconKey,
          },
          {
            label: 'ظرفیت فعال‌سازی',
            value: '۰ از ۰',
            helperText: 'پس از نخستین فعال‌سازی نمایش داده می‌شود.',
            icon: iconShield,
          },
          {
            label: 'ظرفیت اضافهٔ خریداری‌شده',
            value: 0,
            unit: 'عدد',
            helperText: 'در صورت تکمیل سقف می‌توانید +۱ ظرفیت بخرید.',
            icon: iconCart,
          },
        ]
      : [
          {
            label: 'سریال‌های فعال در حساب',
            value: licenses.length,
            unit: 'سریال',
            helperText: 'متصل به شمارهٔ موبایل تأییدشدهٔ شما',
            icon: iconKey,
          },
          {
            label: 'مجموع ظرفیت مصرف‌شده',
            value: `${formatNumber(totalUsed, { maximumFractionDigits: 0 })} از ${formatNumber(totalLimit, { maximumFractionDigits: 0 })}`,
            helperText: 'نصب دوباره روی همان رایانه رایگان است',
            icon: iconShield,
          },
          {
            label: 'ظرفیت اضافهٔ خریداری‌شده',
            value: totalExtraPurchased,
            unit: 'فعال‌سازی',
            helperText: `تعرفهٔ پایه هر ظرفیت اضافه ${formatPrice(95_000)}`,
            icon: iconCart,
          },
        ];

  const pageTitleMap: Record<RegistryMyActivationsState, string> = {
    list: 'فعال‌سازی‌های من',
    buy: 'خرید +۱ فعال‌سازی اضافه',
    success: 'رسید خرید و افزایش ظرفیت فعال‌سازی',
    empty: 'فعال‌سازی‌های من',
  };

  const pageDescriptionMap: Record<RegistryMyActivationsState, string> = {
    list: 'وضعیت سریال‌ها، سقف فعال‌سازی هر محصول و تاریخچهٔ کدهای ساخته‌شده را در این بخش ببینید یا در صورت نیاز +۱ ظرفیت تازه بخرید.',
    buy: 'با خرید یک فعال‌سازی اضافه، سقف سریال انتخاب‌شده بلافاصله افزایش می‌یابد و می‌توانید نرم‌افزار را روی رایانهٔ تازه فعال کنید.',
    success: 'تراکنش شما با موفقیت تأیید شد، سقف جدید سریال اعمال شده و کد فعال‌سازی آمادهٔ استفاده است.',
    empty: 'مدیریت سریال‌های خریداری‌شده، کدهای فعال‌سازی و افزایش ظرفیت در حساب رجیستری نگرش.',
  };

  const pageActions =
    viewState === 'buy' || viewState === 'success' ? (
      <Button
        variant="secondary"
        iconStart={iconArrowStart}
        onPress={() => setViewState(licenses.length === 0 ? 'empty' : 'list')}
      >
        بازگشت به فعال‌سازی‌های من
      </Button>
    ) : viewState === 'empty' ? (
      <LinkButton href="/reference/registry-activation" variant="primary" iconStart={iconPlus}>
        فعال‌سازی نخستین سریال
      </LinkButton>
    ) : (
      <>
        <LinkButton href="/reference/registry-activation" variant="secondary" iconStart={iconKey}>
          فعال‌سازی تازه
        </LinkButton>
        <Button
          variant="primary"
          iconStart={iconCart}
          onPress={() => openBuyDialogFor(targetLicense.serial)}
          data-testid="header-buy-extra-btn"
        >
          خرید +۱ فعال‌سازی
        </Button>
      </>
    );

  return (
    <div data-registry-my-activations data-view-state={viewState}>
      <AccountShell
        productLabel="رجیستری نگرش"
        pageTitle={pageTitleMap[viewState]}
        pageDescription={pageDescriptionMap[viewState]}
        pageActions={pageActions}
        navLabel="ناوبری حساب رجیستری"
        navGroups={navGroups}
        stats={stats}
        footerGroups={REGISTRY_FOOTER_GROUPS}
        userMenu={{
          label: maskedPhone,
          ltr: true,
          name: CUSTOMER_ACCOUNT.fullName,
          subtitle: maskedPhone,
          ltrSubtitle: true,
          'aria-label': `حساب کاربری ${maskedPhone}`,
          showThemeToggle: true,
          items: [
            {
              id: 'go-activate',
              label: 'صفحهٔ فعال‌سازی نرم‌افزار',
              href: '/reference/registry-activation',
            },
            {
              id: 'go-buy',
              label: 'خرید +۱ فعال‌سازی',
              href: '/reference/registry-my-activations?state=buy',
            },
          ],
          onSignOut: () =>
            toast.add({
              title: 'حالت پیش‌نمایش مرجع',
              description: 'در صفحهٔ مرجع مستندات، خروج واقعی از حساب انجام نمی‌شود.',
              tone: 'info',
            }),
          signOutLabel: 'خروج از حساب',
        }}
      >
        {viewState === 'list' && (
          <Stack gap="6">
            <section aria-labelledby="licenses-heading" data-testid="licenses-section">
              <Stack gap="4">
                <div className={styles.sectionHeader}>
                  <Stack gap="1">
                    <Heading level={2} id="licenses-heading">
                      سریال‌ها و ظرفیت فعال‌سازی
                    </Heading>
                    <Text as="p" size="sm" tone="muted">
                      منبع سقف مؤثر هر سریال نمایش داده می‌شود. نصب دوباره روی همان رایانه رایگان است و ظرفیت مصرف نمی‌کند.
                    </Text>
                  </Stack>
                </div>

                <div className={styles.licenseGrid}>
                  {licenses.map((lic) => {
                    const isFull = lic.used >= lic.limit;
                    return (
                      <Surface
                        key={lic.id}
                        className={styles.licenseCard}
                        data-testid={`license-card-${lic.serial}`}
                      >
                        <Section className={styles.licenseBody}>
                          <Stack gap="4">
                            <div className={styles.licenseHeader}>
                              <div className={styles.licenseIdentity}>
                                <span className={styles.productThumb} aria-hidden="true">
                                  <Icon icon={iconApp} size="md" />
                                </span>
                                <Stack gap="1">
                                  <Heading level={3} size="md">
                                    {lic.productName}
                                  </Heading>
                                  <Text size="xs" tone="subtle">
                                    {lic.platformNote}
                                  </Text>
                                </Stack>
                              </div>
                              <StatusBadge domain="serial" status={lic.status} size="sm" />
                            </div>

                            <KeyValueList
                              density="compact"
                              items={[
                                {
                                  id: `${lic.id}-serial`,
                                  label: 'سریال محصول',
                                  value: lic.serial,
                                  code: true,
                                  copyValue: lic.serial,
                                  onCopy: () =>
                                    toast.add(
                                      { title: 'سریال کپی شد', tone: 'neutral', icon: iconSuccess },
                                      { timeout: 2000 },
                                    ),
                                },
                                {
                                  id: `${lic.id}-edition`,
                                  label: 'ویرایش',
                                  value: lic.editionLabel,
                                },
                                {
                                  id: `${lic.id}-last`,
                                  label: 'آخرین فعال‌سازی',
                                  value: formatDateTime(lic.lastActivatedAt),
                                },
                              ]}
                            />

                            <UsageMeter
                              label="رایانه‌های فعال‌شده"
                              used={lic.used}
                              limit={lic.limit}
                              sourceNote={lic.sourceNote}
                              showFullIndicator={isFull}
                            />

                            {isFull && (
                              <InlineAlert
                                tone="warning"
                                title="سقف این سریال تکمیل شده است"
                              >
                                برای نصب روی رایانهٔ دوم می‌توانید با مبلغ{' '}
                                <strong>{formatPrice(lic.extraSlotPrice)}</strong> یک ظرفیت اضافه بخرید.
                              </InlineAlert>
                            )}
                          </Stack>
                        </Section>

                        <Section tone="sunken">
                          <div className={styles.licenseActions}>
                            <div className={styles.mobileActionRow}>
                              <Button
                                variant={isFull ? 'primary' : 'secondary'}
                                iconStart={iconCart}
                                onPress={() => openBuyDialogFor(lic.serial)}
                                data-testid={`buy-extra-${lic.serial}`}
                              >
                                خرید +۱ فعال‌سازی
                              </Button>
                              <Button
                                variant="ghost"
                                iconStart={iconKey}
                                onPress={() => setCodeSheetLicenseId(lic.id)}
                                data-testid={`view-code-${lic.serial}`}
                              >
                                مشاهدهٔ کد
                              </Button>
                            </div>
                            <span className={styles.priceCaption}>
                              تعرفه: {formatPrice(lic.extraSlotPrice)}
                            </span>
                          </div>
                        </Section>
                      </Surface>
                    );
                  })}
                </div>
              </Stack>
            </section>

            <MyActivations records={records} onResendCode={handleResendCode} />
          </Stack>
        )}

        {viewState === 'buy' && (
          <section aria-labelledby="buy-flow-heading" data-testid="buy-flow-section">
            <div className={styles.checkoutGrid}>
              <Stack gap="5">
                <Surface>
                  <Section>
                    <Stack gap="4">
                      <div className={styles.sectionHeader}>
                        <Heading level={2} id="buy-flow-heading" size="lg">
                          جزئیات سریال و انتخاب درگاه پرداخت
                        </Heading>
                        <StatusBadge domain="serial" status={targetLicense.status} size="sm" />
                      </div>

                      <KeyValueList
                        density="compact"
                        items={[
                          {
                            id: 'buy-product',
                            label: 'محصول',
                            value: targetLicense.productName,
                          },
                          {
                            id: 'buy-serial',
                            label: 'سریال هدف',
                            value: targetLicense.serial,
                            code: true,
                          },
                          {
                            id: 'buy-syscode',
                            label: 'کد سیستم فعلی',
                            value: targetLicense.latestSystemCode,
                            code: true,
                          },
                          {
                            id: 'buy-slot-price',
                            label: 'مبلغ +۱ فعال‌سازی',
                            value: formatPrice(targetLicense.extraSlotPrice),
                          },
                        ]}
                      />

                      <UsageMeter
                        label="ظرفیت فعلی سریال"
                        used={targetLicense.used}
                        limit={targetLicense.limit}
                        sourceNote={`${targetLicense.sourceNote} ← پس از پرداخت: ${formatNumber(targetLicense.limit + 1, { maximumFractionDigits: 0 })} رایانه`}
                        showFullIndicator={targetLicense.used >= targetLicense.limit}
                      />

                      <InlineAlert tone="info" title="افزایش آنی پس از تأیید پرداخت">
                        بلافاصله پس از بازگشت از درگاه بانکی، یک ظرفیت تازه به سریال{' '}
                        <Code>{targetLicense.serial}</Code> اضافه می‌شود و رسید تراکنش در همین صفحه
                        نمایش داده خواهد شد.
                      </InlineAlert>
                    </Stack>
                  </Section>
                </Surface>

                <Surface>
                  <Section>
                    <GatewayPicker
                      gateways={REGISTRY_GATEWAYS}
                      value={gatewayId}
                      onChange={setGatewayId}
                    />
                  </Section>
                </Surface>
              </Stack>

              <div className={styles.stickySummary}>
                <OrderSummary
                  subtotal={targetLicense.extraSlotPrice}
                  shipping={0}
                  action={
                    <Stack gap="3">
                      <Button
                        variant="primary"
                        fullWidth
                        iconStart={iconLock}
                        onPress={() => handleConfirmPurchase(targetLicense)}
                        data-testid="confirm-buy-page-btn"
                      >
                        تأیید و پرداخت {formatPrice(targetLicense.extraSlotPrice)}
                      </Button>
                      <Button
                        variant="ghost"
                        fullWidth
                        onPress={() => setViewState(licenses.length === 0 ? 'empty' : 'list')}
                      >
                        انصراف و بازگشت
                      </Button>
                    </Stack>
                  }
                />
              </div>
            </div>
          </section>
        )}

        {viewState === 'success' && (
          <div data-testid="success-receipt-section">
            <Stack gap="6">
              <PaymentResult
                status="success"
                description={`یک ظرفیت فعال‌سازی تازه به سریال ${receipt.serial} (${receipt.productName}) افزوده شد و از طریق ${receipt.gatewayName} تسویه گردید.`}
                orderNumber={receipt.orderNumber}
                trackingCode={receipt.trackingCode}
                amount={receipt.amount}
              />

              <div className={styles.receiptGrid}>
                <Surface>
                  <Section>
                    <Stack gap="4">
                      <div className={styles.sectionHeader}>
                        <Heading level={2} size="lg">
                          وضعیت به‌روزشدهٔ ظرفیت سریال
                        </Heading>
                        <Inline gap="2">
                          <StatusBadge domain="payment" status="paid" size="sm" />
                          <StatusBadge domain="serial" status="active" size="sm" />
                        </Inline>
                      </div>

                      <UsageMeter
                        label="رایانه‌های فعال‌شده"
                        used={receipt.newUsed}
                        limit={receipt.newLimit}
                        sourceNote={receipt.newSourceNote}
                      />

                      <KeyValueList
                        density="compact"
                        items={[
                          { id: 'rec-product', label: 'محصول', value: receipt.productName },
                          {
                            id: 'rec-serial',
                            label: 'سریال',
                            value: receipt.serial,
                            code: true,
                            copyValue: receipt.serial,
                          },
                          {
                            id: 'rec-gateway',
                            label: 'درگاه پرداخت',
                            value: receipt.gatewayName,
                          },
                          {
                            id: 'rec-paid-at',
                            label: 'زمان ثبت تراکنش',
                            value: formatDateTime(receipt.paidAt),
                          },
                        ]}
                      />
                    </Stack>
                  </Section>

                  <Section tone="sunken">
                    <div className={styles.mobileActionRow}>
                      <Button
                        variant="primary"
                        iconStart={iconArrowStart}
                        onPress={() => setViewState('list')}
                        data-testid="return-to-list-btn"
                      >
                        مشاهدهٔ فهرست به‌روزشدهٔ فعال‌سازی‌ها
                      </Button>
                      <LinkButton href="/reference/registry-activation" variant="secondary">
                        فعال‌سازی رایانهٔ تازه
                      </LinkButton>
                    </div>
                  </Section>
                </Surface>

                <CodeDisplay
                  code={receipt.activationCode}
                  label="آخرین کد فعال‌سازی ثبت‌شده"
                  sentByChannels="پیامک و ایمیل"
                  onCopy={handleCodeCopied}
                />
              </div>
            </Stack>
          </div>
        )}

        {viewState === 'empty' && (
          <div data-testid="empty-activations-section">
            <Stack gap="5">
              <InlineAlert
                tone="info"
                title="راهنمای شروع سریع رجیستری"
                actions={
                  <LinkButton href="/reference/registry-activation" variant="primary" iconStart={iconKey}>
                    رفتن به صفحهٔ فعال‌سازی
                  </LinkButton>
                }
              >
                برای ثبت نخستین سریال، از دکمهٔ «فعال‌سازی آنلاین» داخل نرم‌افزار ویندوزی اقدام کنید یا
                مستقیماً سریال خریداری‌شده را وارد نمایید.
              </InlineAlert>

              <MyActivations records={[]} />
            </Stack>
          </div>
        )}
      </AccountShell>

      <Dialog
        title={`خرید +۱ فعال‌سازی برای ${targetLicense.productName}`}
        description="درگاه پرداخت را انتخاب کنید تا ظرفیت سریال بلافاصله افزایش یابد."
        size="lg"
        isOpen={buyDialogOpen}
        onOpenChange={setBuyDialogOpen}
        footer={(close) => (
          <div className={styles.dialogFooter}>
            <Button variant="secondary" onPress={close}>
              انصراف
            </Button>
            <Button
              variant="primary"
              iconStart={iconCard}
              onPress={() => handleConfirmPurchase(targetLicense)}
              data-testid="confirm-buy-dialog-btn"
            >
              تأیید و پرداخت {formatPrice(targetLicense.extraSlotPrice)}
            </Button>
          </div>
        )}
      >
        <Stack gap="5">
          <KeyValueList
            density="compact"
            items={[
              { id: 'dlg-serial', label: 'سریال محصول', value: targetLicense.serial, code: true },
              {
                id: 'dlg-limit',
                label: 'افزایش سقف',
                value: `${formatNumber(targetLicense.limit, { maximumFractionDigits: 0 })} ← ${formatNumber(targetLicense.limit + 1, { maximumFractionDigits: 0 })} رایانه`,
              },
              {
                id: 'dlg-price',
                label: 'مبلغ قابل پرداخت',
                value: formatPrice(targetLicense.extraSlotPrice),
              },
            ]}
          />

          <UsageMeter
            label="ظرفیت فعلی سریال"
            used={targetLicense.used}
            limit={targetLicense.limit}
            sourceNote={targetLicense.sourceNote}
            showFullIndicator={targetLicense.used >= targetLicense.limit}
          />

          <GatewayPicker
            gateways={REGISTRY_GATEWAYS}
            value={gatewayId}
            onChange={setGatewayId}
          />

          <OrderSummary subtotal={targetLicense.extraSlotPrice} shipping={0} />
        </Stack>
      </Dialog>

      <Sheet
        title={sheetLicense ? `کد فعال‌سازی · ${sheetLicense.productName}` : 'جزئیات کد فعال‌سازی'}
        description="این کد را در پنجرهٔ فعال‌سازی نرم‌افزار وارد کنید."
        side="end"
        size="md"
        isOpen={sheetLicense !== null}
        onOpenChange={(open) => {
          if (!open) setCodeSheetLicenseId(null);
        }}
        footer={(close) => (
          <div className={styles.dialogFooter}>
            {sheetLicense && (
              <Button
                variant="primary"
                iconStart={iconCart}
                onPress={() => {
                  const s = sheetLicense.serial;
                  close();
                  openBuyDialogFor(s);
                }}
              >
                خرید +۱ فعال‌سازی ({formatPrice(sheetLicense.extraSlotPrice)})
              </Button>
            )}
            <Button variant="secondary" onPress={close}>
              بستن
            </Button>
          </div>
        )}
      >
        {sheetLicense && (
          <Stack gap="4">
            <Inline gap="2" align="center">
              <StatusBadge domain="serial" status={sheetLicense.status} size="sm" />
              <Badge tone="neutral" size="sm">
                <Code>{sheetLicense.serial}</Code>
              </Badge>
            </Inline>

            <CodeDisplay
              code={sheetLicense.latestActivationCode}
              sentByChannels="پیامک و ایمیل"
              isRepeatPc={sheetLicense.isRepeatPcEligible}
              onCopy={handleCodeCopied}
            />

            <KeyValueList
              density="compact"
              items={[
                {
                  id: 'sh-sys',
                  label: 'کد سیستم',
                  value: sheetLicense.latestSystemCode,
                  code: true,
                  copyValue: sheetLicense.latestSystemCode,
                },
                {
                  id: 'sh-date',
                  label: 'زمان آخرین فعال‌سازی',
                  value: formatDateTime(sheetLicense.lastActivatedAt),
                },
              ]}
            />

            <UsageMeter
              label="رایانه‌های فعال‌شده"
              used={sheetLicense.used}
              limit={sheetLicense.limit}
              sourceNote={sheetLicense.sourceNote}
              showFullIndicator={sheetLicense.used >= sheetLicense.limit}
            />
          </Stack>
        )}
      </Sheet>
    </div>
  );
}
