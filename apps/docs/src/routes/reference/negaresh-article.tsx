/**
 * Phase P8 · Wave 3 Reference Screen (Part 1 of 2):
 * Negaresh Magazine — Article Page with Structured Blocks (`/reference/negaresh-article`).
 *
 * Composed strictly from approved NDS packages (`@negaresh/react`, `@negaresh/patterns`,
 * `@negaresh/icons`, `@negaresh/utils`, `@negaresh/tokens`, `@negaresh/theme-company`).
 * Supports deterministic URL states `?poll=open|voted` (+ global `?theme=light|dark`).
 */
import { iconArrowEnd, iconBook, iconCalendar, iconClock, iconShare, iconUser } from '@negaresh/icons';
import { ArticlePage, ContentCard, Poll } from '@negaresh/patterns';
import {
  Avatar,
  Badge,
  Breadcrumbs,
  Button,
  CopyButton,
  Heading,
  Icon,
  IconButton,
  Image,
  Inline,
  type KeyValueEntry,
  KeyValueList,
  Link,
  LinkButton,
  Ltr,
  Section,
  Stack,
  Surface,
  Text,
  ToastProvider,
  useToast,
  VerifiedBadge,
} from '@negaresh/react';
import { formatDate, formatDateTime, formatNumber } from '@negaresh/utils';
import { createFileRoute } from '@tanstack/react-router';
import { MagazineChrome } from './-negaresh-magazine-chrome.tsx';
import {
  ARTICLE_AUTHOR,
  ARTICLE_BLOCKS,
  ARTICLE_META,
  ARTICLE_POLL,
  type ArticlePollState,
  CONTENT_BLOCK_SCHEMA_SNIPPET,
  EDITORIAL_CHECKLIST,
  MAGAZINE_EXPERT,
  MAGAZINE_MEDIA,
  RELATED_CONTENT_ITEMS,
} from './-negaresh-magazine-data.ts';
import styles from './negaresh-magazine.module.css';

function parsePollState(raw: unknown): ArticlePollState {
  return raw === 'voted' ? 'voted' : 'open';
}

export const Route = createFileRoute('/reference/negaresh-article')({
  validateSearch: (search: Record<string, unknown>): { poll?: ArticlePollState } => {
    const out: { poll?: ArticlePollState } = {};
    if (search.poll !== undefined) {
      out.poll = parsePollState(search.poll);
    }
    return out;
  },
  head: () => ({
    meta: [{ title: `${ARTICLE_META.headline} · مجلهٔ نگرش` }],
  }),
  component: NegareshArticlePage,
});

function NegareshArticlePage() {
  return (
    <ToastProvider placement="top-end">
      <NegareshArticleWorkspace />
    </ToastProvider>
  );
}

function NegareshArticleWorkspace() {
  const { poll: pollState = 'open' } = Route.useSearch();
  const toast = useToast();

  const publishedDate = formatDate(ARTICLE_META.publishedAt);
  const updatedDateTime = formatDateTime(ARTICLE_META.updatedAt);
  const readingTimeLabel = `${formatNumber(ARTICLE_META.readingMinutes, { maximumFractionDigits: 0 })} دقیقه مطالعه`;

  const notifyLinkCopied = () => {
    toast.add(
      {
        tone: 'success',
        title: 'پیوند مقاله کپی شد',
        description: 'نشانی مقاله آمادهٔ اشتراک‌گذاری با همکاران و خانواده‌ها است.',
      },
      { timeout: 4500 },
    );
  };

  const handleShareArticle = () => {
    if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
      void navigator.clipboard.writeText(ARTICLE_META.shareUrl).catch(() => {});
    }
    notifyLinkCopied();
  };

  const handlePollVote = (selectedIds: string[]) => {
    const chosen = ARTICLE_POLL.options.find((opt) => opt.id === selectedIds[0]);
    toast.add(
      {
        tone: 'success',
        title: 'رأی شما در نظرسنجی ثبت شد',
        description: chosen
          ? `گزینهٔ انتخابی: «${chosen.label}» — یادداشت متخصص اکنون قابل مشاهده است.`
          : 'نتایج به‌روزرسانی شد و یادداشت متخصص نمایش داده شد.',
      },
      { timeout: 5000 },
    );
  };

  const metadataEntries: readonly KeyValueEntry[] = [
    {
      id: 'meta-doi',
      label: 'شناسهٔ استناد (DOI)',
      value: ARTICLE_META.doi,
      code: true,
      copyValue: ARTICLE_META.doi,
      copyLabel: 'کپی شناسهٔ استناد مقاله',
      onCopy: () =>
        toast.add(
          {
            tone: 'info',
            title: 'شناسهٔ استناد کپی شد',
            description: ARTICLE_META.doi,
          },
          { timeout: 3500 },
        ),
    },
    {
      id: 'meta-schema',
      label: 'نسخهٔ ساختار بلوک‌ها',
      value: ARTICLE_META.schemaVersion,
      code: true,
    },
    {
      id: 'meta-published',
      label: 'تاریخ انتشار',
      value: publishedDate,
    },
    {
      id: 'meta-updated',
      label: 'آخرین بازبینی علمی',
      value: updatedDateTime,
    },
    {
      id: 'meta-reviewer',
      label: 'مرجع بازبینی',
      value: ARTICLE_META.reviewedBy,
    },
  ];

  const mobileStickyBar = (
    <section
      className={styles.mobileStickyBar}
      data-testid="mobile-article-bar"
      aria-label="کنش‌های سریع مقاله"
    >
      <div className={styles.mobileBarMeta}>
        <Text size="xs" weight="semibold">
          {MAGAZINE_EXPERT.name}
        </Text>
        <Text size="xs" tone="muted">
          {readingTimeLabel}
        </Text>
      </div>
      <div className={styles.mobileBarActions}>
        <IconButton
          variant="secondary"
          icon={iconShare}
          aria-label="اشتراک‌گذاری پیوند مقاله"
          onPress={handleShareArticle}
          data-testid="mobile-share-btn"
        />
        <LinkButton
          href="/reference/negaresh-expert"
          variant="primary"
          iconStart={iconUser}
          data-testid="mobile-expert-link"
        >
          پروفایل نویسنده
        </LinkButton>
      </div>
    </section>
  );

  return (
    <MagazineChrome
      activeNav="article"
      rootAttr="article"
      dataState={pollState}
      mobileStickyBar={mobileStickyBar}
    >
      <Stack gap="8">
        <Breadcrumbs
          maxItems={3}
          items={[
            { id: 'home', label: 'خانه', href: '/products/negaresh' },
            { id: 'mag', label: 'مجلهٔ نگرش', href: '/patterns/content-editorial' },
            { id: 'cat', label: ARTICLE_META.category, href: '#article-content' },
            { id: 'current', label: ARTICLE_META.headline },
          ]}
        />

        <header className={styles.masthead}>
          <div className={styles.mastheadTop}>
            <div className={styles.mastheadLead}>
              <Inline gap="2">
                <Badge tone="accent" size="sm">
                  {ARTICLE_META.category}
                </Badge>
                {ARTICLE_META.topicBadges.map((topic) => (
                  <Badge key={topic} tone="neutral" size="sm">
                    {topic}
                  </Badge>
                ))}
              </Inline>
              <Heading level={1}>{ARTICLE_META.headline}</Heading>
              <Text as="p" size="lg" tone="muted" leading="text">
                {ARTICLE_META.summary}
              </Text>
            </div>

            <div className={styles.mastheadActions}>
              <CopyButton
                value={ARTICLE_META.shareUrl}
                variant="secondary"
                aria-label="کپی پیوند مقاله"
                onCopy={notifyLinkCopied}
              >
                کپی پیوند
              </CopyButton>
              <Button
                variant="ghost"
                iconStart={iconShare}
                onPress={handleShareArticle}
                data-testid="masthead-share-btn"
              >
                اشتراک‌گذاری
              </Button>
            </div>
          </div>

          <div className={styles.bylineStrip}>
            <div className={styles.bylineIdentity}>
              <Avatar name={MAGAZINE_EXPERT.name} src={MAGAZINE_EXPERT.avatarSrc} size="md" />
              <Stack gap="1">
                <Inline gap="2">
                  <Link href="/reference/negaresh-expert" data-testid="masthead-author-link">
                    {MAGAZINE_EXPERT.name}
                  </Link>
                  <VerifiedBadge licenceNumber={MAGAZINE_EXPERT.licenceNumber} size="sm" />
                </Inline>
                <Text size="xs" tone="muted">
                  {MAGAZINE_EXPERT.title}
                </Text>
              </Stack>
            </div>

            <div className={styles.bylineMeta}>
              <span className={styles.metaItem}>
                <Icon icon={iconCalendar} size="sm" />
                <span>انتشار: {publishedDate}</span>
              </span>
              <span className={styles.metaItem}>
                <Icon icon={iconClock} size="sm" />
                <span>{readingTimeLabel}</span>
              </span>
              <span className={styles.metaItem}>
                <Icon icon={iconBook} size="sm" />
                <span>بازبینی: {ARTICLE_META.reviewedBy}</span>
              </span>
            </div>
          </div>
        </header>

        <div className={styles.heroFigure}>
          <Image
            src={MAGAZINE_MEDIA.articleHero}
            alt="تصویرسازی الگوی گزارش‌دهی دوگانه شامل نمای حرفه‌ای بالینی برای متخصص و نمای آرام برای نوجوان و خانواده"
            ratio="16/9"
            radius="lg"
            loading="eager"
            fetchPriority="high"
            caption="الگوی گزارش‌دهی دوگانه در سامانهٔ روان‌سنجی نگرش — دقت استاندارد بالینی همراه با زبان آرام و حمایتی."
          />
        </div>

        <section id="article-content" aria-label="متن و بلوک‌های مقاله">
          <ArticlePage
            title={ARTICLE_META.sectionLead}
            summary={ARTICLE_META.summary}
            category={ARTICLE_META.category}
            author={ARTICLE_AUTHOR}
            coAuthors={ARTICLE_META.coAuthors}
            reviewedBy={ARTICLE_META.reviewedBy}
            publishedAt={ARTICLE_META.publishedAt}
            updatedAt={ARTICLE_META.updatedAt}
            readingMinutes={ARTICLE_META.readingMinutes}
            shareUrl={ARTICLE_META.shareUrl}
            blocks={ARTICLE_BLOCKS}
            disclaimer={ARTICLE_META.disclaimer}
            onShare={handleShareArticle}
          />
        </section>

        <section aria-labelledby="editorial-checklist-heading">
          <Stack gap="4">
            <Heading level={2} id="editorial-checklist-heading">
              چک‌لیست اجرایی و ساختار بلوک‌های محتوا
            </Heading>
            <div className={styles.referenceGrid}>
              <Surface>
                <Section>
                  <Stack gap="3">
                    <Heading level={3}>چک‌لیست جلسهٔ بازخورد آرام</Heading>
                    <ul className={styles.checklist}>
                      {EDITORIAL_CHECKLIST.map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                  </Stack>
                </Section>
              </Surface>

              <Surface>
                <Section>
                  <Stack gap="4">
                    <Heading level={3}>فرادادهٔ علمی و ساختار JSON بلوک‌ها</Heading>
                    <KeyValueList
                      items={metadataEntries}
                      density="compact"
                      aria-label="فرادادهٔ علمی مقاله"
                    />
                    <section
                      className={styles.codeBlockWrap}
                      dir="ltr"
                      aria-label="نمونهٔ ساختار JSON بلوک‌های محتوا"
                      // biome-ignore lint/a11y/noNoninteractiveTabindex: scrollable code regions must be keyboard-reachable
                      tabIndex={0}
                    >
                      <pre className={styles.codeBlockPre}>
                        <Ltr lang="en">
                          <code>{CONTENT_BLOCK_SCHEMA_SNIPPET}</code>
                        </Ltr>
                      </pre>
                    </section>
                  </Stack>
                </Section>
              </Surface>
            </div>
          </Stack>
        </section>

        <section id="article-poll" aria-labelledby="article-poll-heading" data-testid="article-poll">
          <Stack gap="3">
            <Heading level={2} id="article-poll-heading">
              نظرسنجی تحریریه و بازخورد متخصصان
            </Heading>
            <Poll
              key={pollState}
              question={ARTICLE_POLL.question}
              options={ARTICLE_POLL.options}
              mode="single"
              status="open"
              defaultVotedOptionIds={pollState === 'voted' ? [ARTICLE_POLL.defaultVotedId] : []}
              expertNote={ARTICLE_POLL.expertNote}
              onVote={handlePollVote}
            />
          </Stack>
        </section>

        <section aria-labelledby="author-profile-cta-heading" data-testid="author-profile-card">
          <Surface>
            <Section>
              <Stack gap="4">
                <Heading level={2} id="author-profile-cta-heading">
                  پروفایل کامل و پروانهٔ تخصصی نویسنده
                </Heading>
                <div className={styles.authorCtaGrid}>
                  <div className={styles.authorCtaIdentity}>
                    <Avatar
                      name={MAGAZINE_EXPERT.name}
                      src={MAGAZINE_EXPERT.avatarSrc}
                      size="xl"
                    />
                    <Stack gap="2">
                      <Inline gap="2">
                        <Text weight="semibold" size="lg">
                          {MAGAZINE_EXPERT.name}
                        </Text>
                        <VerifiedBadge licenceNumber={MAGAZINE_EXPERT.licenceNumber} />
                      </Inline>
                      <Text size="sm" tone="muted">
                        {`${MAGAZINE_EXPERT.title} · ${MAGAZINE_EXPERT.city}`}
                      </Text>
                      <Inline gap="2">
                        {MAGAZINE_EXPERT.specialties.map((specialty) => (
                          <Badge key={specialty} tone="neutral" size="sm">
                            {specialty}
                          </Badge>
                        ))}
                      </Inline>
                    </Stack>
                  </div>

                  <LinkButton
                    href="/reference/negaresh-expert"
                    variant="primary"
                    iconEnd={iconArrowEnd}
                    data-testid="author-profile-cta"
                  >
                    مشاهدهٔ پروفایل کامل متخصص
                  </LinkButton>
                </div>
              </Stack>
            </Section>
          </Surface>
        </section>

        <section aria-labelledby="related-articles-heading">
          <Stack gap="4">
            <div className={styles.sectionHeader}>
              <Heading level={2} id="related-articles-heading">
                مطالب مرتبط در مجلهٔ نگرش
              </Heading>
              <Link href="/reference/negaresh-expert">همهٔ آثار {MAGAZINE_EXPERT.name}</Link>
            </div>
            <div className={styles.relatedGrid}>
              {RELATED_CONTENT_ITEMS.map((item) => (
                <ContentCard key={item.id} item={item} />
              ))}
            </div>
          </Stack>
        </section>
      </Stack>
    </MagazineChrome>
  );
}
