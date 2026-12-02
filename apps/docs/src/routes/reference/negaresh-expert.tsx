/**
 * Phase P8 · Wave 3 Reference Screen (Part 2 of 2):
 * Negaresh Magazine — Verified Expert Profile (`/reference/negaresh-expert`).
 *
 * Composed strictly from approved NDS packages (`@negaresh/react`, `@negaresh/patterns`,
 * `@negaresh/icons`, `@negaresh/utils`, `@negaresh/tokens`, `@negaresh/theme-company`).
 * Supports global `?theme=light|dark` and independent desktop/mobile compositions (D-90).
 */
import { iconArrowStart, iconBook, iconShare } from '@negaresh/icons';
import { ExpertProfile } from '@negaresh/patterns';
import {
  Badge,
  Breadcrumbs,
  Button,
  CopyButton,
  Heading,
  IconButton,
  Inline,
  InlineAlert,
  type KeyValueEntry,
  KeyValueList,
  LinkButton,
  Section,
  Stack,
  Surface,
  Text,
  ToastProvider,
  useToast,
  VerifiedBadge,
} from '@negaresh/react';
import { formatDate, formatNumber, toPersianDigits } from '@negaresh/utils';
import { createFileRoute } from '@tanstack/react-router';
import { MagazineChrome } from './-negaresh-magazine-chrome.tsx';
import { EXPERT_AUTHORED_CONTENT, MAGAZINE_EXPERT } from './-negaresh-magazine-data.ts';
import styles from './negaresh-magazine.module.css';

export const Route = createFileRoute('/reference/negaresh-expert')({
  head: () => ({
    meta: [{ title: `پروفایل تخصصی ${MAGAZINE_EXPERT.name} · مجلهٔ نگرش` }],
  }),
  component: NegareshExpertPage,
});

function NegareshExpertPage() {
  return (
    <ToastProvider placement="top-end">
      <NegareshExpertWorkspace />
    </ToastProvider>
  );
}

function NegareshExpertWorkspace() {
  const toast = useToast();

  const notifyProfileLinkCopied = () => {
    toast.add(
      {
        tone: 'success',
        title: 'پیوند پروفایل متخصص کپی شد',
        description: `نشانی پروفایل ${MAGAZINE_EXPERT.name} آمادهٔ اشتراک‌گذاری است.`,
      },
      { timeout: 4000 },
    );
  };

  const handleShareProfile = () => {
    if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
      void navigator.clipboard.writeText(MAGAZINE_EXPERT.profileUrl).catch(() => {});
    }
    notifyProfileLinkCopied();
  };

  const credentialsEntries: readonly KeyValueEntry[] = [
    {
      id: 'cred-licence',
      label: 'شمارهٔ پروانهٔ نظام روان‌شناسی',
      value: toPersianDigits(MAGAZINE_EXPERT.licenceNumber),
    },
    {
      id: 'cred-verification',
      label: 'شناسهٔ استعلام پروانه',
      value: MAGAZINE_EXPERT.verificationCode,
      code: true,
      copyValue: MAGAZINE_EXPERT.verificationCode,
      copyLabel: 'کپی شناسهٔ استعلام پروانه',
      onCopy: () =>
        toast.add(
          {
            tone: 'info',
            title: 'شناسهٔ استعلام پروانه کپی شد',
            description: MAGAZINE_EXPERT.verificationCode,
          },
          { timeout: 3500 },
        ),
    },
    {
      id: 'cred-experience',
      label: 'سابقهٔ فعالیت بالینی',
      value: `${formatNumber(MAGAZINE_EXPERT.yearsExperience, { maximumFractionDigits: 0 })} سال`,
    },
    {
      id: 'cred-city',
      label: 'شهر و شیوهٔ مشاوره',
      value: `${MAGAZINE_EXPERT.city} · حضوری و آنلاین`,
    },
    {
      id: 'cred-board',
      label: 'عضویت در تحریریهٔ نگرش',
      value: formatDate(MAGAZINE_EXPERT.joinedBoardIso),
    },
    {
      id: 'cred-authored',
      label: 'آثار منتشرشده در مجله',
      value: `${formatNumber(MAGAZINE_EXPERT.authoredCount, { maximumFractionDigits: 0 })} اثر علمی`,
    },
  ];

  const mobileStickyBar = (
    <section
      className={styles.mobileStickyBar}
      data-testid="mobile-expert-bar"
      aria-label="کنش‌های سریع پروفایل متخصص"
    >
      <div className={styles.mobileBarMeta}>
        <VerifiedBadge licenceNumber={MAGAZINE_EXPERT.licenceNumber} size="sm" />
      </div>
      <div className={styles.mobileBarActions}>
        <IconButton
          variant="secondary"
          icon={iconShare}
          aria-label="اشتراک‌گذاری پیوند پروفایل متخصص"
          onPress={handleShareProfile}
          data-testid="mobile-profile-share-btn"
        />
        <LinkButton
          href="/reference/negaresh-article"
          variant="primary"
          iconStart={iconBook}
          data-testid="mobile-back-article-link"
        >
          مقالهٔ برگزیده
        </LinkButton>
      </div>
    </section>
  );

  return (
    <MagazineChrome
      activeNav="expert"
      rootAttr="expert"
      mobileStickyBar={mobileStickyBar}
    >
      <Stack gap="8">
        <Breadcrumbs
          maxItems={3}
          items={[
            { id: 'home', label: 'خانه', href: '/products/negaresh' },
            { id: 'mag', label: 'مجلهٔ نگرش', href: '/reference/negaresh-article' },
            { id: 'experts', label: 'متخصصان تأییدشده', href: '/patterns/content-experts' },
            { id: 'current', label: MAGAZINE_EXPERT.name },
          ]}
        />

        <header className={styles.masthead}>
          <div className={styles.mastheadTop}>
            <div className={styles.mastheadLead}>
              <Inline gap="2">
                <VerifiedBadge licenceNumber={MAGAZINE_EXPERT.licenceNumber} />
                <Badge tone="neutral" size="sm">
                  {MAGAZINE_EXPERT.city}
                </Badge>
                <Badge tone="info" size="sm">
                  هیئت علمی تحریریه
                </Badge>
              </Inline>
              <Heading level={1}>{`پروفایل تخصصی ${MAGAZINE_EXPERT.name}`}</Heading>
              <Text as="p" size="lg" tone="muted" leading="text">
                {MAGAZINE_EXPERT.title} — بازبین علمی گزارش‌های روان‌سنجی و نویسندهٔ راهنماهای
                بالینی کودک و نوجوان در مجلهٔ نگرش.
              </Text>
            </div>

            <div className={styles.mastheadActions}>
              <CopyButton
                value={MAGAZINE_EXPERT.profileUrl}
                variant="secondary"
                aria-label="کپی پیوند پروفایل متخصص"
                onCopy={notifyProfileLinkCopied}
              >
                کپی پیوند پروفایل
              </CopyButton>
              <Button
                variant="ghost"
                iconStart={iconShare}
                onPress={handleShareProfile}
                data-testid="expert-share-btn"
              >
                اشتراک‌گذاری
              </Button>
            </div>
          </div>
        </header>

        <div className={styles.expertWorkspace}>
          <section aria-label="معرفی، سوابق و آثار متخصص">
            <ExpertProfile
              expert={MAGAZINE_EXPERT}
              about={MAGAZINE_EXPERT.about}
              education={MAGAZINE_EXPERT.education}
              authoredContent={EXPERT_AUTHORED_CONTENT}
              bookingAction={
                <Inline gap="2">
                  <Button variant="secondary" isDisabled>
                    رزرو نوبت به‌زودی فعال می‌شود
                  </Button>
                  <LinkButton
                    href="/reference/negaresh-article"
                    variant="primary"
                    iconStart={iconArrowStart}
                    data-testid="expert-featured-article-btn"
                  >
                    مطالعهٔ مقالهٔ برگزیده
                  </LinkButton>
                </Inline>
              }
            />
          </section>

          <aside className={styles.expertSidebar} aria-label="اطلاعات حرفه‌ای و مجوز">
            <Surface>
              <Section>
                <Stack gap="4">
                  <Heading level={2}>اطلاعات حرفه‌ای و مجوز</Heading>
                  <Inline gap="2">
                    <VerifiedBadge licenceNumber={MAGAZINE_EXPERT.licenceNumber} />
                  </Inline>
                  <KeyValueList
                    layout="stacked"
                    density="compact"
                    items={credentialsEntries}
                    aria-label="جزئیات پروانه و سوابق متخصص"
                  />
                  <Stack gap="2">
                    <Text size="sm" weight="semibold">
                      حوزه‌های تخصصی
                    </Text>
                    <Inline gap="2">
                      {MAGAZINE_EXPERT.specialties.map((specialty) => (
                        <Badge key={specialty} tone="accent" size="sm">
                          {specialty}
                        </Badge>
                      ))}
                    </Inline>
                  </Stack>
                </Stack>
              </Section>
            </Surface>

            <InlineAlert tone="info" title="حفظ حریم خصوصی متخصصان">
              مطابق سیاست حریم خصوصی نگرش، شمارهٔ تماس، ایمیل شخصی و نشانی مستقیم متخصصان در
              صفحات عمومی نمایش داده نمی‌شود.
            </InlineAlert>
          </aside>
        </div>
      </Stack>
    </MagazineChrome>
  );
}
