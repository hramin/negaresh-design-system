/**
 * Phase P8 · Wave 4 Reference Screen:
 * Test Platform — Answering Page + Calm Result + A4 PDF (`/reference/test-platform-flow`).
 *
 * Composed strictly from approved NDS packages (`@negaresh/assessment`, `@negaresh/charts`,
 * `@negaresh/react`, `@negaresh/icons`, `@negaresh/utils`, `@negaresh/tokens`,
 * `@negaresh/theme-company`).
 *
 * Deterministic URL query states:
 *   `?state=start|answering|submitted|result|print` (+ global `?theme=light|dark`).
 */
import {
  type AssessmentReportState,
  AnswerPage,
  InterpretationBlock,
  PrintLayout,
  ReportStatus,
  ResultChart,
  ResultSummary,
  ResumeOrRestart,
  ScoreTable,
  StartForm,
  type StartFormValues,
  SubmittedPage,
} from '@negaresh/assessment';
import {
  iconArrowEnd,
  iconArrowStart,
  iconBook,
  iconCart,
  iconCheck,
  iconFile,
  iconKey,
  iconMenu,
  iconPrint,
  iconRefresh,
  iconShare,
  iconTest,
} from '@negaresh/icons';
import {
  Badge,
  Breadcrumbs,
  Button,
  Code,
  Container,
  Footer,
  Heading,
  IconButton,
  KeyValueList,
  LinkButton,
  LogoSlot,
  Section,
  Sheet,
  SheetTrigger,
  SkipLink,
  Stack,
  Stepper,
  type StepperStepData,
  Surface,
  Text,
  ToastProvider,
  TopBar,
  TopBarBrand,
  TopBarNav,
  TopBarNavLink,
  UserMenu,
  useToast,
} from '@negaresh/react';
import { formatDate, formatDateTime, formatNumber, maskPhone } from '@negaresh/utils';
import { createFileRoute } from '@tanstack/react-router';
import { useEffect, useState } from 'react';
import {
  ANSWERING_GUIDANCE_TIPS,
  DEFAULT_START_VALUES,
  FLOW_FOOTER_GROUPS,
  FLOW_LEGAL_LINKS,
  QUESTIONS_PER_PAGE,
  REPORT_LIFECYCLE_META,
  RESUMED_PAGE1_ANSWERS,
  sampleQuestions,
  startFormSchema,
  TAKER_ACCOUNT,
  TOTAL_ANSWER_PAGES,
  type TestPlatformFlowState,
  WELLBEING_UNFINISHED_ATTEMPT,
  wellbeing8Fixture,
} from './-test-platform-flow-data.ts';
import styles from './test-platform-flow.module.css';

function parseFlowState(raw: unknown): TestPlatformFlowState {
  if (
    raw === 'start' ||
    raw === 'answering' ||
    raw === 'submitted' ||
    raw === 'result' ||
    raw === 'print'
  ) {
    return raw;
  }
  return 'answering';
}

export const Route = createFileRoute('/reference/test-platform-flow')({
  validateSearch: (search: Record<string, unknown>): { state?: TestPlatformFlowState } => {
    const out: { state?: TestPlatformFlowState } = {};
    if (search.state !== undefined) {
      out.state = parseFlowState(search.state);
    }
    return out;
  },
  head: () => ({
    meta: [{ title: `${wellbeing8Fixture.testTitle} · پلتفرم آزمون نگرش` }],
  }),
  component: TestPlatformFlowPage,
});

function TestPlatformFlowPage() {
  return (
    <ToastProvider placement="top-end">
      <TestPlatformFlowWorkspace />
    </ToastProvider>
  );
}

function stepNumberFor(stage: TestPlatformFlowState): number {
  switch (stage) {
    case 'start':
      return 1;
    case 'answering':
      return 2;
    case 'submitted':
      return 3;
    case 'result':
    case 'print':
      return 4;
  }
}

function TestPlatformFlowWorkspace() {
  const { state: urlState = 'answering' } = Route.useSearch();
  const toast = useToast();

  const [stage, setStage] = useState<TestPlatformFlowState>(urlState);
  const [hasUnfinishedAttempt, setHasUnfinishedAttempt] = useState(true);
  const [startValues, setStartValues] = useState<StartFormValues>(() => ({
    ...DEFAULT_START_VALUES,
  }));
  const [currentPage, setCurrentPage] = useState(1);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [reportState, setReportState] = useState<AssessmentReportState>('ready');

  useEffect(() => {
    setStage(urlState);
  }, [urlState]);

  const pageStart = (currentPage - 1) * QUESTIONS_PER_PAGE;
  const pageQuestions = sampleQuestions.slice(pageStart, pageStart + QUESTIONS_PER_PAGE);
  const answeredCount = sampleQuestions.reduce((acc, q) => (answers[q.id] ? acc + 1 : acc), 0);

  const handleResumeAttempt = () => {
    setAnswers({ ...RESUMED_PAGE1_ANSWERS });
    setCurrentPage(WELLBEING_UNFINISHED_ATTEMPT.currentPage);
    setStage('answering');
    toast.add(
      {
        tone: 'info',
        title: 'تلاش ذخیره\u200cشده بازیابی شد',
        description: `ادامه از صفحهٔ ${formatNumber(WELLBEING_UNFINISHED_ATTEMPT.currentPage)} از ${formatNumber(TOTAL_ANSWER_PAGES)}.`,
      },
      { timeout: 4000 },
    );
  };

  const handleRestartAttempt = () => {
    setHasUnfinishedAttempt(false);
    setAnswers({});
    setCurrentPage(1);
    toast.add(
      {
        tone: 'success',
        title: 'تلاش ناتمام قبلی پاک شد',
        description: 'اکنون می\u200cتوانید با تکمیل مشخصات پایه، ارزیابی تازه را آغاز کنید.',
      },
      { timeout: 4000 },
    );
  };

  const handleStartFormSubmit = (values: StartFormValues) => {
    setStartValues(values);
    setAnswers({});
    setCurrentPage(1);
    setStage('answering');
    toast.add(
      {
        tone: 'success',
        title: 'مشخصات پایه تأیید شد',
        description: 'پاسخ\u200cدهی در محیط متمرکز و با ذخیرهٔ خودکار آغاز شد.',
      },
      { timeout: 4000 },
    );
  };

  const handleAnswerChange = (questionId: string, value: string) => {
    setAnswers((prev) => ({ ...prev, [questionId]: value }));
  };

  const handleNextPage = () => {
    setCurrentPage((p) => Math.min(TOTAL_ANSWER_PAGES, p + 1));
  };

  const handlePreviousPage = () => {
    setCurrentPage((p) => Math.max(1, p - 1));
  };

  const handleFinalSubmit = () => {
    setStage('submitted');
    toast.add(
      {
        tone: 'success',
        title: 'پاسخ\u200cهای آزمون با موفقیت ثبت شد',
        description: 'نتیجهٔ آرام و گزارش چاپی A4 آمادهٔ مشاهده است.',
      },
      { timeout: 4500 },
    );
  };

  const handleShareCalmResult = () => {
    if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
      void navigator.clipboard.writeText(REPORT_LIFECYCLE_META.shareUrl).catch(() => {});
    }
    toast.add(
      {
        tone: 'success',
        title: 'پیوند گزارش آرام کپی شد',
        description: 'می\u200cتوانید این پیوند را برای گفت\u200cوگو با مشاور به اشتراک بگذارید.',
      },
      { timeout: 4000 },
    );
  };

  const handleRefreshPdf = () => {
    setReportState('pending');
    toast.add(
      {
        tone: 'info',
        title: 'در حال به\u200cروزرسانی نسخهٔ PDF',
        description: 'فایل چاپی قطع A4 با فونت وزیرمتن آماده می\u200cشود.',
      },
      { timeout: 3000 },
    );
    window.setTimeout(() => {
      setReportState('ready');
    }, 350);
  };

  // Dedicated A4 Print Stage (`?state=print`): renders PrintLayout directly for real Chromium PDF & print parity.
  if (stage === 'print') {
    return (
      <div
        className={styles.printStage}
        data-test-platform-flow="print"
        data-view-state="print"
      >
        <SkipLink target="main-content" />

        <nav
          className={styles.printToolbar}
          aria-label="ابزارهای پیش\u200cنمایش چاپ A4 و PDF"
          data-print-hidden="true"
        >
          <div className={styles.printToolbarGroup}>
            <Button
              type="button"
              variant="ghost"
              iconStart={iconArrowStart}
              onPress={() => setStage('result')}
            >
              بازگشت به نمای آرام
            </Button>
            <LinkButton
              href={REPORT_LIFECYCLE_META.referencePrintHref}
              variant="secondary"
              iconStart={iconFile}
            >
              صفحهٔ مرجع چاپ A4
            </LinkButton>
          </div>

          <div className={styles.printToolbarGroup}>
            <Badge tone="accent" size="sm">
              قطع A4 · نمای آرام
            </Badge>
            <Button
              type="button"
              variant="primary"
              iconStart={iconPrint}
              onPress={() => window.print()}
            >
              چاپ A4 / ذخیره PDF
            </Button>
          </div>
        </nav>

        <main id="main-content" className={styles.printMain} tabIndex={-1}>
          <PrintLayout
            title={wellbeing8Fixture.testTitle}
            organizationName={wellbeing8Fixture.organizationName}
            productLabel="سامانهٔ آزمون"
            mode="calm"
            takerName={wellbeing8Fixture.takerName}
            issuedAt={wellbeing8Fixture.completedAt}
            referenceId={wellbeing8Fixture.attemptCode}
            normNote={wellbeing8Fixture.normNote}
            footerNote={wellbeing8Fixture.calmDisclaimer}
            headingLevel={1}
            forceLightPaper
          >
            <ResultSummary
              testTitle={wellbeing8Fixture.testTitle}
              kind={wellbeing8Fixture.kind}
              mode="calm"
              headline={wellbeing8Fixture.headline}
              calmHeadline={wellbeing8Fixture.calmHeadline}
              primaryBadge={wellbeing8Fixture.primaryBadge}
              calmPrimaryBadge={wellbeing8Fixture.calmPrimaryBadge}
              indexScore={wellbeing8Fixture.indexScore}
              indexDomain={wellbeing8Fixture.indexDomain}
              overallSeverity={wellbeing8Fixture.overallSeverity}
              themes={wellbeing8Fixture.themes}
              completedAt={wellbeing8Fixture.completedAt}
              attemptCode={wellbeing8Fixture.attemptCode}
              takerName={wellbeing8Fixture.takerName}
              headingLevel={2}
            />

            {wellbeing8Fixture.charts.map((spec) => (
              <ResultChart
                key={spec.id}
                spec={spec}
                mode="calm"
                headingLevel={3}
                tableMode={spec.type === 'radar' ? 'visible' : 'sr-only'}
              />
            ))}

            <ScoreTable
              title="جدول کامل نمرات هشت بُعد بهزیستی"
              items={wellbeing8Fixture.scores}
              mode="calm"
            />

            <InterpretationBlock
              title="تفسیر آرام و پیشنهادهای خودمراقبتی"
              sections={wellbeing8Fixture.interpretations}
              mode="calm"
            />
          </PrintLayout>
        </main>
      </div>
    );
  }

  const journeySteps: readonly StepperStepData[] = [
    {
      id: 'start',
      title: 'شروع و مشخصات',
      description: 'بررسی تلاش ناتمام و اطلاعات پایه',
      onPress: () => setStage('start'),
    },
    {
      id: 'answering',
      title: 'پاسخ\u200cدهی پرسش\u200cها',
      description: `${formatNumber(sampleQuestions.length)} پرسش در ${formatNumber(TOTAL_ANSWER_PAGES)} صفحه`,
      onPress: () => setStage('answering'),
    },
    {
      id: 'submitted',
      title: 'ثبت نهایی',
      description: 'تأیید دریافت و کد پیگیری',
      onPress: () => setStage('submitted'),
    },
    {
      id: 'result',
      title: 'نتیجهٔ آرام و PDF',
      description: 'نمودارهای آرام و چاپ A4',
      onPress: () => setStage('result'),
    },
  ];

  const mastheadTitle =
    stage === 'result'
      ? 'نتیجهٔ آرام ارزیابی بهزیستی روانشناختی (Wellbeing-8)'
      : stage === 'submitted'
        ? 'تأیید ثبت پاسخ\u200cهای ارزیابی بهزیستی (Wellbeing-8)'
        : wellbeing8Fixture.testTitle;

  const mastheadSubtitle =
    stage === 'start'
      ? 'پیش از شروع می\u200cتوانید تلاش ذخیره\u200cشدهٔ قبلی را ادامه دهید یا با تکمیل اطلاعات پایه، اجرای تازه\u200cای را آغاز کنید.'
      : stage === 'answering'
        ? 'محیط آرام و متمرکز پاسخ\u200cدهی با ذخیرهٔ خودکار، پشتیبانی کامل صفحه\u200cکلید و اعلام زندهٔ پیشرفت.'
        : stage === 'submitted'
          ? 'پاسخ\u200cهای شما با کد پیگیری اختصاصی ثبت شد. اکنون می\u200cتوانید نتیجهٔ آرام و نسخهٔ چاپی A4 را مشاهده کنید.'
          : 'گزارش خوانا و حمایتی بدون رنگ\u200cهای هشداردهنده (نمای آرام)، همراه با نمودارهای SVG سرورمحور و خروجی چاپی قطع A4.';

  const attemptMetaEntries = [
    { id: 'code', label: 'کد آزمون', value: wellbeing8Fixture.testCode, ltr: true },
    {
      id: 'attempt',
      label: 'کد پیگیری',
      value: wellbeing8Fixture.attemptCode,
      ltr: true,
      copyValue: wellbeing8Fixture.attemptCode,
    },
    {
      id: 'questions',
      label: 'تعداد پرسش\u200cها',
      value: `${formatNumber(sampleQuestions.length)} پرسش (${formatNumber(TOTAL_ANSWER_PAGES)} صفحه)`,
    },
    {
      id: 'date',
      label: 'تاریخ اجرا',
      value: formatDate(wellbeing8Fixture.completedAt),
    },
    { id: 'audience', label: 'حالت گزارش', value: 'نمای آرام (بدون رنگ هشدار)' },
  ];

  return (
    <div
      className={styles.frame}
      data-test-platform-flow={stage}
      data-view-state={stage}
    >
      <SkipLink target="main-content" />

      <TopBar
        size="wide"
        sticky
        brand={
          <TopBarBrand href="/products/test-platform" aria-label="سامانهٔ آزمون نگرش">
            <LogoSlot product="سامانهٔ آزمون" size="sm" />
          </TopBarBrand>
        }
        nav={
          <TopBarNav aria-label="ناوبری سامانهٔ آزمون نگرش">
            <TopBarNavLink href="/reference/test-platform-flow" isCurrent>
              اجرای آزمون و نتیجهٔ آرام
            </TopBarNavLink>
            <TopBarNavLink href={REPORT_LIFECYCLE_META.referencePrintHref}>
              گزارش چاپی A4
            </TopBarNavLink>
            <TopBarNavLink href="/patterns/test-platform-catalog">کاتالوگ آزمون\u200cها</TopBarNavLink>
            <TopBarNavLink href="/products/test-platform">مستندات محصول</TopBarNavLink>
          </TopBarNav>
        }
        mobileMenu={
          <SheetTrigger>
            <IconButton icon={iconMenu} variant="ghost" aria-label="باز کردن فهرست سامانهٔ آزمون" />
            <Sheet
              title="سامانهٔ آزمون نگرش"
              description="جابه\u200cجایی میان مراحل آزمون و گزارش چاپی"
              side="start"
              size="sm"
            >
              {(close) => (
                <ul className={styles.mobileNavList}>
                  <li>
                    <Button
                      type="button"
                      variant={stage === 'start' ? 'secondary' : 'ghost'}
                      fullWidth
                      onPress={() => {
                        setStage('start');
                        close();
                      }}
                    >
                      ۱. شروع و مشخصات پایه
                    </Button>
                  </li>
                  <li>
                    <Button
                      type="button"
                      variant={stage === 'answering' ? 'secondary' : 'ghost'}
                      fullWidth
                      onPress={() => {
                        setStage('answering');
                        close();
                      }}
                    >
                      ۲. صفحهٔ پاسخ\u200cدهی پرسش\u200cها
                    </Button>
                  </li>
                  <li>
                    <Button
                      type="button"
                      variant={stage === 'submitted' ? 'secondary' : 'ghost'}
                      fullWidth
                      onPress={() => {
                        setStage('submitted');
                        close();
                      }}
                    >
                      ۳. تأیید ثبت پاسخ\u200cها
                    </Button>
                  </li>
                  <li>
                    <Button
                      type="button"
                      variant={stage === 'result' ? 'secondary' : 'ghost'}
                      fullWidth
                      onPress={() => {
                        setStage('result');
                        close();
                      }}
                    >
                      ۴. نتیجهٔ آرام و گزارش PDF
                    </Button>
                  </li>
                  <li>
                    <LinkButton
                      href={REPORT_LIFECYCLE_META.referencePrintHref}
                      variant="ghost"
                      fullWidth
                      onPress={close}
                    >
                      صفحهٔ مرجع چاپ A4
                    </LinkButton>
                  </li>
                  <li>
                    <LinkButton
                      href="/products/test-platform"
                      variant="ghost"
                      fullWidth
                      onPress={close}
                    >
                      مستندات پلتفرم آزمون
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
              label={maskPhone(TAKER_ACCOUNT.phone)}
              ltr
              aria-label={`حساب کاربری ${maskPhone(TAKER_ACCOUNT.phone)}`}
              name={TAKER_ACCOUNT.name}
              subtitle={TAKER_ACCOUNT.roleLabel}
              showThemeToggle
              items={[
                {
                  id: 'tp-flow',
                  label: 'آزمون بهزیستی (Wellbeing-8)',
                  href: '/reference/test-platform-flow',
                  icon: iconTest,
                },
                {
                  id: 'tp-pdf',
                  label: 'گزارش چاپی A4 (آرام)',
                  href: REPORT_LIFECYCLE_META.referencePrintHref,
                  icon: iconFile,
                },
                {
                  id: 'mag',
                  label: 'مجله و متخصصان نگرش',
                  href: '/reference/negaresh-article',
                  icon: iconBook,
                },
                {
                  id: 'shop',
                  label: 'فروشگاه نگرش',
                  href: '/reference/negaresh-product',
                  icon: iconCart,
                },
                {
                  id: 'registry',
                  label: 'فعال\u200cسازی\u200cهای من (رجیستری)',
                  href: '/reference/registry-my-activations',
                  icon: iconKey,
                },
              ]}
            />
          </div>
        }
      />

      <main id="main-content" tabIndex={-1} className={styles.mainLandmark}>
        <Container size="wide">
          <Stack gap="6">
            <header className={styles.masthead}>
              <Breadcrumbs
                items={[
                  { id: 'home', label: 'پلتفرم آزمون', href: '/products/test-platform' },
                  { id: 'catalog', label: 'آزمون\u200cهای بهزیستی', href: '/patterns/test-platform-catalog' },
                  { id: 'current', label: 'Wellbeing-8 (نمای آرام)' },
                ]}
              />

              <div className={styles.mastheadTop}>
                <div className={styles.mastheadLead}>
                  <div>
                    <Badge tone="accent" size="sm">
                      {stage === 'result' ? 'نمای آرام · Wellbeing-8' : 'پلتفرم آزمون نگرش'}
                    </Badge>
                  </div>
                  <Heading level={1}>{mastheadTitle}</Heading>
                  <Text tone="muted">{mastheadSubtitle}</Text>
                </div>

                {stage === 'result' && (
                  <div className={styles.mastheadActions}>
                    <Button
                      type="button"
                      variant="secondary"
                      iconStart={iconShare}
                      data-testid="result-share-btn"
                      onPress={handleShareCalmResult}
                    >
                      کپی پیوند گزارش
                    </Button>
                    <Button
                      type="button"
                      variant="primary"
                      iconStart={iconPrint}
                      data-testid="result-open-print-btn"
                      onPress={() => setStage('print')}
                    >
                      پیش\u200cنمایش چاپ A4 / PDF
                    </Button>
                  </div>
                )}
              </div>

              <div className={styles.stepperSurface}>
                <Stepper
                  asNav
                  orientation="horizontal"
                  aria-label="مراحل اجرای آزمون و مشاهدهٔ نتیجه"
                  currentStep={stepNumberFor(stage)}
                  steps={journeySteps}
                />
              </div>
            </header>

            {stage === 'start' && (
              <div className={styles.focusGrid}>
                <div className={styles.focusPrimary}>
                  {hasUnfinishedAttempt && (
                    <ResumeOrRestart
                      testTitle={WELLBEING_UNFINISHED_ATTEMPT.testTitle}
                      lastSavedAt={WELLBEING_UNFINISHED_ATTEMPT.lastSavedAt}
                      expiresAt={WELLBEING_UNFINISHED_ATTEMPT.expiresAt}
                      answeredCount={WELLBEING_UNFINISHED_ATTEMPT.answeredCount}
                      totalQuestions={WELLBEING_UNFINISHED_ATTEMPT.totalQuestions}
                      currentPage={WELLBEING_UNFINISHED_ATTEMPT.currentPage}
                      totalPages={WELLBEING_UNFINISHED_ATTEMPT.totalPages}
                      onResume={handleResumeAttempt}
                      onRestart={handleRestartAttempt}
                    />
                  )}

                  <StartForm
                    title="مشخصات پایه پیش از شروع آزمون"
                    description="اطلاعات زیر صرفاً برای انتخاب جدول هنجار مناسب و آماده\u200cسازی گزارش آرام شما استفاده می\u200cشود."
                    fields={startFormSchema}
                    values={startValues}
                    onValuesChange={setStartValues}
                    onSubmit={handleStartFormSubmit}
                    submitLabel="شروع پاسخ\u200cدهی آزمون"
                  />
                </div>

                <aside className={styles.focusAside} aria-label="اطلاعات و راهنمای آزمون">
                  <Surface>
                    <Section>
                      <Stack gap="4">
                        <Heading level={2} size="md">
                          مشخصات این ارزیابی
                        </Heading>
                        <KeyValueList items={attemptMetaEntries} />
                      </Stack>
                    </Section>
                  </Surface>

                  <Surface>
                    <Section>
                      <Stack gap="3">
                        <Heading level={2} size="md">
                          راهنمای پاسخ\u200cدهی آرام
                        </Heading>
                        <ul className={styles.tipList}>
                          {ANSWERING_GUIDANCE_TIPS.map((tip) => (
                            <li key={tip}>{tip}</li>
                          ))}
                        </ul>
                      </Stack>
                    </Section>
                  </Surface>
                </aside>
              </div>
            )}

            {stage === 'answering' && (
              <div className={styles.focusGrid}>
                <div className={styles.focusPrimary} data-testid="answering-region">
                  <AnswerPage
                    title="پرسش\u200cهای ارزیابی بهزیستی روانشناختی"
                    questions={pageQuestions}
                    currentPage={currentPage}
                    totalPages={TOTAL_ANSWER_PAGES}
                    answers={answers}
                    onAnswerChange={handleAnswerChange}
                    answeredCount={answeredCount}
                    totalQuestions={sampleQuestions.length}
                    onPreviousPage={currentPage > 1 ? handlePreviousPage : undefined}
                    onNextPage={handleNextPage}
                    onSubmit={handleFinalSubmit}
                    isDraftSaved
                  />
                </div>

                <aside className={styles.focusAside} aria-label="وضعیت جلسه و نکات پاسخ\u200cدهی">
                  <Surface>
                    <Section>
                      <Stack gap="4">
                        <Heading level={2} size="md">
                          مشخصات جلسهٔ پاسخ\u200cدهی
                        </Heading>
                        <KeyValueList
                          items={[
                            ...attemptMetaEntries,
                            {
                              id: 'answered',
                              label: 'پاسخ\u200cهای ثبت\u200cشده',
                              value: `${formatNumber(answeredCount)} از ${formatNumber(sampleQuestions.length)} پرسش`,
                            },
                          ]}
                        />
                      </Stack>
                    </Section>
                  </Surface>

                  <Surface>
                    <Section>
                      <Stack gap="3">
                        <Heading level={2} size="md">
                          راهنمای پاسخ\u200cدهی با صفحه\u200cکلید
                        </Heading>
                        <ul className={styles.tipList}>
                          {ANSWERING_GUIDANCE_TIPS.map((tip) => (
                            <li key={tip}>{tip}</li>
                          ))}
                        </ul>
                      </Stack>
                    </Section>
                  </Surface>
                </aside>
              </div>
            )}

            {stage === 'submitted' && (
              <div className={styles.submittedWrap} data-testid="submitted-region">
                <SubmittedPage
                  headingLevel={2}
                  organizationName={wellbeing8Fixture.organizationName}
                  testTitle={wellbeing8Fixture.testTitle}
                  submittedAt={wellbeing8Fixture.completedAt}
                  trackingCode={wellbeing8Fixture.attemptCode}
                  actions={
                    <>
                      <Button
                        type="button"
                        variant="primary"
                        iconEnd={iconArrowEnd}
                        data-testid="submitted-to-result-btn"
                        onPress={() => setStage('result')}
                      >
                        مشاهدهٔ نتیجهٔ آرام
                      </Button>
                      <Button
                        type="button"
                        variant="secondary"
                        iconStart={iconPrint}
                        onPress={() => setStage('print')}
                      >
                        پیش\u200cنمایش چاپ A4 / PDF
                      </Button>
                    </>
                  }
                />

                <Surface>
                  <Section>
                    <Stack gap="3">
                      <Heading level={2} size="md">
                        خلاصهٔ ثبت جلسه
                      </Heading>
                      <KeyValueList
                        items={[
                          { id: 'taker', label: 'آزمون\u200cدهنده', value: TAKER_ACCOUNT.name },
                          {
                            id: 'submitted-at',
                            label: 'زمان ثبت (تهران)',
                            value: formatDateTime(wellbeing8Fixture.completedAt),
                          },
                          {
                            id: 'tracking',
                            label: 'کد پیگیری',
                            value: wellbeing8Fixture.attemptCode,
                            ltr: true,
                            copyValue: wellbeing8Fixture.attemptCode,
                          },
                          { id: 'view-mode', label: 'قالب نمایش آماده', value: 'نمای آرام + چاپ A4' },
                        ]}
                      />
                    </Stack>
                  </Section>
                </Surface>
              </div>
            )}

            {stage === 'result' && (
              <div className={styles.resultLayout} data-testid="calm-result-region">
                <div className={styles.resultMain}>
                  <ResultSummary
                    testTitle={wellbeing8Fixture.testTitle}
                    kind={wellbeing8Fixture.kind}
                    mode="calm"
                    headline={wellbeing8Fixture.headline}
                    calmHeadline={wellbeing8Fixture.calmHeadline}
                    primaryBadge={wellbeing8Fixture.primaryBadge}
                    calmPrimaryBadge={wellbeing8Fixture.calmPrimaryBadge}
                    indexScore={wellbeing8Fixture.indexScore}
                    indexDomain={wellbeing8Fixture.indexDomain}
                    overallSeverity={wellbeing8Fixture.overallSeverity}
                    themes={wellbeing8Fixture.themes}
                    completedAt={wellbeing8Fixture.completedAt}
                    attemptCode={wellbeing8Fixture.attemptCode}
                    takerName={wellbeing8Fixture.takerName}
                    headingLevel={2}
                  />

                  <Stack gap="5">
                    <Heading level={2} size="lg">
                      نمودارها و جزئیات نمرات (نمای آرام)
                    </Heading>

                    <div className={styles.chartsStack}>
                      {wellbeing8Fixture.charts.map((spec) => (
                        <ResultChart
                          key={spec.id}
                          spec={spec}
                          mode="calm"
                          headingLevel={3}
                          tableMode={spec.type === 'radar' ? 'visible' : 'toggle'}
                        />
                      ))}
                    </div>

                    <ScoreTable
                      title="جدول کامل نمرات هشت بُعد بهزیستی"
                      items={wellbeing8Fixture.scores}
                      mode="calm"
                    />

                    <InterpretationBlock
                      title="تفسیر آرام و پیشنهادهای خودمراقبتی"
                      sections={wellbeing8Fixture.interpretations}
                      mode="calm"
                    />
                  </Stack>
                </div>

                <aside className={styles.resultRail} aria-label="وضعیت گزارش PDF و اقدامات تکمیلی">
                  <Heading level={2} size="md">
                    گزارش چاپی A4 و راهنمای همراه
                  </Heading>

                  <ReportStatus
                    status={reportState}
                    title="فایل گزارش چاپی (PDF قطع A4)"
                    generatedAt={REPORT_LIFECYCLE_META.generatedAt}
                    expiresAt={REPORT_LIFECYCLE_META.expiresAt}
                    downloadHref={REPORT_LIFECYCLE_META.referencePrintHref}
                    onPrint={() => setStage('print')}
                  />

                  <div className={styles.calmAssuranceBox} role="note">
                    <p className={styles.calmAssuranceTitle}>تضمین طراحی نمای آرام</p>
                    <p className={styles.calmAssuranceBody}>
                      در این نما هیچ رنگ هشداردهنده (رز/قرمز) یا برچسب تشخیصی سنگین نمایش داده
                      نمی\u200cشود. نمودار رادار همیشه همراه با جدول دادهٔ خوانا (D-67) و الگوهای
                      خطی سازگار با چاپ سیاه\u200cوسفید ارائه شده است.
                    </p>
                  </div>

                  <Surface>
                    <Section>
                      <Stack gap="3">
                        <Text size="sm" weight="semibold">
                          اقدامات سریع گزارش
                        </Text>
                        <div className={styles.railActions}>
                          <Button
                            type="button"
                            variant="primary"
                            iconStart={iconPrint}
                            fullWidth
                            onPress={() => setStage('print')}
                          >
                            باز کردن پیش\u200cنمایش چاپ A4
                          </Button>
                          <LinkButton
                            href={REPORT_LIFECYCLE_META.referencePrintHref}
                            variant="secondary"
                            iconStart={iconFile}
                            fullWidth
                            data-testid="rail-reference-print-link"
                          >
                            گزارش مرجع A4 (Wellbeing-8)
                          </LinkButton>
                          <Button
                            type="button"
                            variant="ghost"
                            iconStart={iconRefresh}
                            fullWidth
                            isPending={reportState === 'pending'}
                            onPress={handleRefreshPdf}
                          >
                            تولید مجدد فایل PDF
                          </Button>
                        </div>
                        <p className={styles.disclaimerNote}>
                          کد پیگیری: <Code>{wellbeing8Fixture.attemptCode}</Code> ·{' '}
                          {wellbeing8Fixture.calmDisclaimer}
                        </p>
                      </Stack>
                    </Section>
                  </Surface>
                </aside>
              </div>
            )}
          </Stack>
        </Container>
      </main>

      {stage === 'result' && (
        <div
          className={styles.mobileStickyBar}
          data-testid="mobile-result-bar"
          data-print-hidden="true"
        >
          <div className={styles.mobileBarMeta}>
            <Text size="xs" tone="muted">
              شاخص بهزیستی · نمای آرام
            </Text>
            <Text size="sm" weight="bold">
              {formatNumber(wellbeing8Fixture.indexScore ?? 72)} از {formatNumber(100)} · در بازهٔ
              معمول
            </Text>
          </div>
          <div className={styles.mobileBarActions}>
            <Button
              type="button"
              variant="secondary"
              iconStart={iconCheck}
              data-testid="mobile-share-btn"
              onPress={handleShareCalmResult}
            >
              اشتراک
            </Button>
            <Button
              type="button"
              variant="primary"
              iconStart={iconPrint}
              data-testid="mobile-print-btn"
              onPress={() => setStage('print')}
            >
              چاپ A4
            </Button>
          </div>
        </div>
      )}

      <Footer
        size="wide"
        tone="sunken"
        brand={<LogoSlot product="سامانهٔ آزمون" size="sm" />}
        description="سامانهٔ اجرای آزمون\u200cهای روان‌شناختی نگرش با گزارش\u200cدهی دوگانه (حرفه\u200cای و آرام) و هم\u200cارزی کامل چاپ قطع A4."
        groups={FLOW_FOOTER_GROUPS}
        legalLinks={FLOW_LEGAL_LINKS}
        copyright="© ۱۴۰۵ گروه نرم\u200cافزاری و پژوهشی نگرش — تمام حقوق محفوظ است."
      />
    </div>
  );
}
