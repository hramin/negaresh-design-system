import type { ActivationRecord, PaymentGatewayOption } from '@negaresh/patterns';
import type { FooterGroupData, SerialStatus } from '@negaresh/react';

export type RegistryMyActivationsState = 'list' | 'buy' | 'success' | 'empty';

export interface RegistryLicense {
  id: string;
  serial: string;
  productName: string;
  platformNote: string;
  editionLabel: string;
  status: SerialStatus;
  used: number;
  limit: number;
  sourceNote: string;
  extraSlotPrice: number;
  purchasedExtraSlots: number;
  latestSystemCode: string;
  latestActivationCode: string;
  lastActivatedAt: string;
  isRepeatPcEligible?: boolean;
}

export interface PurchaseReceipt {
  orderNumber: string;
  trackingCode: string;
  serial: string;
  productName: string;
  gatewayId: string;
  gatewayName: string;
  amount: number;
  paidAt: string;
  newUsed: number;
  newLimit: number;
  newSourceNote: string;
  activationCode: string;
  systemCode: string;
}

export const CUSTOMER_ACCOUNT = {
  fullName: 'دکتر سارا رضایی',
  phone: '09121234567',
  email: 's.rezaei@clinic-example.ir',
} as const;

export const INITIAL_LICENSES: readonly RegistryLicense[] = [
  {
    id: 'lic-iq4',
    serial: 'N25AG-EMV0K',
    productName: 'نگارش تست هوش ۴',
    platformNote: 'ویندوز · نسخهٔ دانلودی',
    editionLabel: 'تک‌کاربره',
    status: 'limit_reached',
    used: 1,
    limit: 1,
    sourceNote: 'سقف پیش‌فرض محصول',
    extraSlotPrice: 95_000,
    purchasedExtraSlots: 0,
    latestSystemCode: '882859354',
    latestActivationCode: '4417 9082 6153',
    lastActivatedAt: '2026-11-13T13:34:00Z',
    isRepeatPcEligible: true,
  },
  {
    id: 'lic-suite4',
    serial: 'N25PS-8KQ2M',
    productName: 'مجموعه روان‌سنجی نگرش ۴',
    platformNote: 'ویندوز · نسخهٔ کلینیک',
    editionLabel: 'کلینیک',
    status: 'active',
    used: 1,
    limit: 2,
    sourceNote: 'سقف پیش‌فرض محصول + ۱ فعال‌سازی خریداری‌شده',
    extraSlotPrice: 120_000,
    purchasedExtraSlots: 1,
    latestSystemCode: '641920381',
    latestActivationCode: '7930 5124 6608',
    lastActivatedAt: '2026-10-28T09:15:00Z',
  },
  {
    id: 'lic-mmpi',
    serial: 'N25MM-4TR9X',
    productName: 'ماژول تفسیر تخصصی MMPI-2',
    platformNote: 'افزونهٔ ویندوز · نگارش ۴',
    editionLabel: 'افزونهٔ بالینی',
    status: 'active',
    used: 1,
    limit: 2,
    sourceNote: 'سقف اختصاصی مشتری',
    extraSlotPrice: 85_000,
    purchasedExtraSlots: 0,
    latestSystemCode: '882859354',
    latestActivationCode: '3104 8872 5491',
    lastActivatedAt: '2026-10-05T15:48:00Z',
  },
];

export const INITIAL_ACTIVATION_RECORDS: readonly ActivationRecord[] = [
  {
    id: 'act-1',
    serial: 'N25AG-EMV0K',
    productName: 'نگارش تست هوش ۴',
    systemCode: '882859354',
    activationCode: '4417 9082 6153',
    activatedAt: '2026-11-13T13:34:00Z',
    resendCooldownSeconds: 0,
  },
  {
    id: 'act-2',
    serial: 'N25PS-8KQ2M',
    productName: 'مجموعه روان‌سنجی نگرش ۴',
    systemCode: '641920381',
    activationCode: '7930 5124 6608',
    activatedAt: '2026-10-28T09:15:00Z',
    resendCooldownSeconds: 0,
  },
  {
    id: 'act-3',
    serial: 'N25MM-4TR9X',
    productName: 'ماژول تفسیر تخصصی MMPI-2',
    systemCode: '882859354',
    activationCode: '3104 8872 5491',
    activatedAt: '2026-10-05T15:48:00Z',
    resendCooldownSeconds: 45,
  },
];

export const REGISTRY_GATEWAYS: readonly PaymentGatewayOption[] = [
  {
    id: 'behpardakht',
    name: 'به‌پرداخت ملت',
    description: 'پرداخت مستقیم با تمام کارت‌های عضو شتاب و افزایش آنی سقف سریال.',
    badge: 'پیشنهادی',
  },
  {
    id: 'zarinpal',
    name: 'زرین‌پال',
    description: 'تأیید آنی تراکنش و ارسال رسید پیامکی و ایمیلی.',
  },
  {
    id: 'zibal',
    name: 'زیبال',
    description: 'درگاه جایگزین برای پرداخت بدون وقفه روی موبایل و دسکتاپ.',
  },
];

export const DEFAULT_SUCCESS_RECEIPT: PurchaseReceipt = {
  orderNumber: 'REG-1405-48219',
  trackingCode: '849201736451',
  serial: 'N25AG-EMV0K',
  productName: 'نگارش تست هوش ۴',
  gatewayId: 'behpardakht',
  gatewayName: 'به‌پرداخت ملت',
  amount: 95_000,
  paidAt: '2026-11-28T11:20:00Z',
  newUsed: 1,
  newLimit: 2,
  newSourceNote: 'سقف پیش‌فرض محصول + ۱ فعال‌سازی خریداری‌شده',
  activationCode: '4417 9082 6153',
  systemCode: '882859354',
};

export const REGISTRY_FOOTER_GROUPS: readonly FooterGroupData[] = [
  {
    id: 'registry-tools',
    title: 'سامانهٔ رجیستری',
    links: [
      { id: 'activate', label: 'فعال‌سازی نرم‌افزار', href: '/reference/registry-activation' },
      { id: 'my-act', label: 'فعال‌سازی‌های من', href: '/reference/registry-my-activations' },
      { id: 'buy-slot', label: 'خرید +۱ فعال‌سازی', href: '/reference/registry-my-activations?state=buy' },
    ],
  },
  {
    id: 'registry-docs',
    title: 'مستندات NDS',
    links: [
      { id: 'product-doc', label: 'صفحهٔ محصول رجیستری', href: '/products/registry' },
      { id: 'licensing-doc', label: 'الگوی فعال‌سازی و مجوزها', href: '/patterns/licensing-activation' },
      { id: 'admin-ref', label: 'پنل مدیریت سریال‌ها', href: '/reference/admin-serials' },
    ],
  },
];

export function formatOrderNumberForSerial(serial: string, extraCount: number): string {
  const suffix = serial.replaceAll('-', '').slice(-4).toUpperCase();
  const seq = 48219 + extraCount;
  return `REG-1405-${seq}-${suffix}`;
}
