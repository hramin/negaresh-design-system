import { iconCheck, iconChevronDown, iconChevronEnd, iconChevronStart } from '@negaresh/icons';
import {
  type CalendarDate,
  createPersianCalendar,
  getTodayIsoDate,
  isPersianWeekend,
  parseIsoDate,
  TEHRAN,
  toIsoDate,
  toPersianDigits,
} from '@negaresh/utils';
import { type ReactNode, type Ref, useContext, useMemo } from 'react';
import {
  Button,
  CalendarCell,
  CalendarGrid,
  CalendarGridBody,
  CalendarGridHeader,
  CalendarHeaderCell,
  CalendarStateContext,
  Heading,
  type Key,
  ListBox,
  ListBoxItem,
  Popover,
  Calendar as RacCalendar,
  type CalendarProps as RacCalendarProps,
  RangeCalendar as RacRangeCalendar,
  type RangeCalendarProps as RacRangeCalendarProps,
  RangeCalendarStateContext,
  Select,
  SelectValue,
  Text,
} from 'react-aria-components';
import { Icon } from '../Icon/Icon.tsx';
import { cx } from '../internal/cx.ts';
import listboxStyles from '../internal/listbox.module.css';
import { useNdsMessages } from '../ThemeProvider/ThemeProvider.tsx';
import { VisuallyHidden } from '../VisuallyHidden/VisuallyHidden.tsx';
import styles from './Calendar.module.css';

const PERSIAN_MONTH_FMT = new Intl.DateTimeFormat('fa-IR-u-ca-persian', {
  month: 'long',
  timeZone: TEHRAN,
});

/** Earliest Jalali year offered by the year selector when `minValue` is omitted. */
const CALENDAR_DEFAULT_MIN_YEAR = 1320;
/** Years after the current Jalali year offered by the year selector when `maxValue` is omitted. */
const CALENDAR_DEFAULT_YEARS_AHEAD = 10;

interface PickerOption {
  id: number;
  label: string;
}

/** Static 12-month Jalali options (Farvardin … Esfand) formatted via ICU `fa-IR-u-ca-persian`. */
const PERSIAN_MONTHS: readonly PickerOption[] = (() => {
  // 2024-03-20 = 1 Farvardin 1403 (anchor year with all 12 Persian months).
  const anchor = parseIsoDate('2024-03-20');
  if (!anchor) return [];
  const list: PickerOption[] = [];
  for (let month = 1; month <= 12; month++) {
    const first = anchor.set({ month, day: 1 });
    list.push({ id: month, label: PERSIAN_MONTH_FMT.format(first.toDate(TEHRAN)) });
  }
  return list;
})();

/** Converts any CalendarDate to a Jalali CalendarDate for year/month bound checks. */
function toJalaliCalendarDate(date: CalendarDate | undefined): CalendarDate | undefined {
  if (!date) return undefined;
  return parseIsoDate(toIsoDate(date)) ?? date;
}

function useCalendarHeaderState() {
  const calendarState = useContext(CalendarStateContext);
  const rangeState = useContext(RangeCalendarStateContext);
  return calendarState ?? rangeState;
}

function CalendarMonthHeading() {
  const state = useCalendarHeaderState();
  const visibleStart = state?.visibleRange.start;
  if (!visibleStart) return <Heading className={cx(styles.heading)} />;
  const month = PERSIAN_MONTH_FMT.format(visibleStart.toDate(TEHRAN));
  return (
    <Heading className={cx(styles.heading)}>
      {`${month} ${toPersianDigits(visibleStart.year)}`}
    </Heading>
  );
}

function HeaderPicker({
  label,
  options,
  value,
  disabledKeys,
  isDisabled,
  onChange,
  kind,
}: {
  label: string;
  options: readonly PickerOption[];
  value: number;
  disabledKeys: readonly number[];
  isDisabled: boolean;
  onChange: (next: number) => void;
  kind: 'month' | 'year';
}) {
  return (
    <Select
      aria-label={label}
      value={value}
      onChange={(key: Key | null) => {
        if (key != null) onChange(Number(key));
      }}
      disabledKeys={disabledKeys}
      isDisabled={isDisabled}
      data-nds={kind === 'year' ? 'CalendarYearPicker' : 'CalendarMonthPicker'}
      className={cx(styles.picker)}
    >
      <Button className={cx(styles.pickerTrigger)}>
        <SelectValue className={cx(styles.pickerValue)}>
          {({ selectedText }) => selectedText}
        </SelectValue>
        <Icon icon={iconChevronDown} size="sm" className={styles.pickerChevron} />
      </Button>
      <Popover
        placement="bottom"
        data-nds="CalendarPickerPopover"
        className={cx(listboxStyles.popover, styles.pickerPopover)}
      >
        <ListBox items={options} className={cx(listboxStyles.listbox)}>
          {(option) => (
            <ListBoxItem id={option.id} textValue={option.label} className={cx(listboxStyles.item)}>
              {({ isSelected }) => (
                <>
                  <span className={listboxStyles.check} aria-hidden="true">
                    {isSelected && <Icon icon={iconCheck} size="sm" />}
                  </span>
                  <span className={cx(listboxStyles.itemText, styles.pickerItemText)}>
                    {option.label}
                  </span>
                </>
              )}
            </ListBoxItem>
          )}
        </ListBox>
      </Popover>
    </Select>
  );
}

/**
 * Jalali month and year selectors bound to the surrounding React Aria calendar state.
 * Jumps move the focused date (clamped by `minValue` / `maxValue`) without selecting it.
 */
function CalendarMonthYearPickers() {
  const messages = useNdsMessages();
  const state = useCalendarHeaderState();
  const focused = state?.focusedDate;
  const minValue = (state?.minValue ?? undefined) as CalendarDate | undefined;
  const maxValue = (state?.maxValue ?? undefined) as CalendarDate | undefined;
  const focusedYear = focused?.year;
  const focusedMonth = focused?.month;

  const minJalali = useMemo(() => toJalaliCalendarDate(minValue), [minValue]);
  const maxJalali = useMemo(() => toJalaliCalendarDate(maxValue), [maxValue]);

  const { years, disabledYears } = useMemo(() => {
    if (focusedYear === undefined) {
      return { years: [] as PickerOption[], disabledYears: [] as number[] };
    }
    const todayYear = parseIsoDate(getTodayIsoDate())?.year ?? focusedYear;
    const minYear = minJalali?.year;
    const maxYear = maxJalali?.year;
    let start = minYear ?? CALENDAR_DEFAULT_MIN_YEAR;
    let end = maxYear ?? todayYear + CALENDAR_DEFAULT_YEARS_AHEAD;
    if (minYear !== undefined && maxYear === undefined) end = Math.max(end, minYear);
    if (maxYear !== undefined && minYear === undefined) start = Math.min(start, maxYear);
    // Keep the focused year selectable even if it sits outside the default window.
    start = Math.min(start, focusedYear);
    end = Math.max(end, focusedYear);
    const list: PickerOption[] = [];
    const disabled: number[] = [];
    for (let year = start; year <= end; year++) {
      list.push({ id: year, label: toPersianDigits(year) });
      if ((minYear !== undefined && year < minYear) || (maxYear !== undefined && year > maxYear)) {
        disabled.push(year);
      }
    }
    return { years: list, disabledYears: disabled };
  }, [focusedYear, minJalali, maxJalali]);

  const disabledMonths = useMemo(() => {
    if (focusedYear === undefined) return [] as number[];
    const disabled: number[] = [];
    for (let month = 1; month <= 12; month++) {
      const beforeMin =
        minJalali !== undefined &&
        (focusedYear < minJalali.year ||
          (focusedYear === minJalali.year && month < minJalali.month));
      const afterMax =
        maxJalali !== undefined &&
        (focusedYear > maxJalali.year ||
          (focusedYear === maxJalali.year && month > maxJalali.month));
      if (beforeMin || afterMax) disabled.push(month);
    }
    return disabled;
  }, [focusedYear, minJalali, maxJalali]);

  if (!state || !focused || focusedYear === undefined || focusedMonth === undefined) return null;

  return (
    <div className={styles.pickers}>
      <HeaderPicker
        kind="month"
        label={messages.selectMonth}
        options={PERSIAN_MONTHS}
        value={focusedMonth}
        disabledKeys={disabledMonths}
        isDisabled={state.isDisabled}
        onChange={(month) => state.setFocusedDate(state.focusedDate.set({ month }))}
      />
      <HeaderPicker
        kind="year"
        label={messages.selectYear}
        options={years}
        value={focusedYear}
        disabledKeys={disabledYears}
        isDisabled={state.isDisabled}
        onChange={(year) => state.setFocusedDate(state.focusedDate.set({ year }))}
      />
    </div>
  );
}

/** Canonical Gregorian ISO-8601 (`YYYY-MM-DD`) date range emitted and accepted at component edges. */
export interface DateRangeValue {
  /** Range start in ISO `YYYY-MM-DD`. */
  start: string;
  /** Range end in ISO `YYYY-MM-DD`. */
  end: string;
}

interface CalendarSharedProps {
  /** Earliest selectable date in ISO `YYYY-MM-DD`. */
  minValue?: string | undefined;
  /** Latest selectable date in ISO `YYYY-MM-DD`. */
  maxValue?: string | undefined;
  /** Controlled focused date in ISO `YYYY-MM-DD`. */
  focusedValue?: string | undefined;
  /** Initial uncontrolled focused date in ISO `YYYY-MM-DD`. Defaults to Tehran today. */
  defaultFocusedValue?: string | undefined;
  /** Called with ISO `YYYY-MM-DD` when keyboard focus moves to another day. */
  onFocusChange?: ((isoDate: string) => void) | undefined;
  /** Predicate receiving ISO `YYYY-MM-DD`; returning `true` marks the day unavailable. */
  isDateUnavailable?: ((isoDate: string) => boolean) | undefined;
  /** Validation error displayed below the grid when `isInvalid` is true. */
  errorMessage?: ReactNode;
  /** Class applied only to the calendar root. */
  className?: string | undefined;
  /** Ref forwarded to the calendar root element. */
  ref?: Ref<HTMLDivElement> | undefined;
}

export interface CalendarProps
  extends CalendarSharedProps,
    Pick<
      RacCalendarProps<CalendarDate>,
      'isDisabled' | 'isReadOnly' | 'isInvalid' | 'aria-label' | 'aria-labelledby'
    > {
  /** Controlled selected date in ISO `YYYY-MM-DD` or `null`. */
  value?: string | null | undefined;
  /** Initial uncontrolled selected date in ISO `YYYY-MM-DD`. */
  defaultValue?: string | null | undefined;
  /** Called with canonical ISO `YYYY-MM-DD` when the user selects a date. */
  onChange?: ((isoDate: string) => void) | undefined;
}

export interface RangeCalendarProps
  extends CalendarSharedProps,
    Pick<
      RacRangeCalendarProps<CalendarDate>,
      | 'isDisabled'
      | 'isReadOnly'
      | 'isInvalid'
      | 'allowsNonContiguousRanges'
      | 'aria-label'
      | 'aria-labelledby'
    > {
  /** Controlled selected range (`{ start, end }` in ISO `YYYY-MM-DD`) or `null`. */
  value?: DateRangeValue | null | undefined;
  /** Initial uncontrolled selected range (`{ start, end }` in ISO `YYYY-MM-DD`). */
  defaultValue?: DateRangeValue | null | undefined;
  /** Called with canonical ISO `{ start, end }` when a range selection completes. */
  onChange?: ((range: DateRangeValue) => void) | undefined;
}

function CalendarChrome({ errorMessage }: { errorMessage?: ReactNode }) {
  const messages = useNdsMessages();
  return (
    <>
      <div className={styles.header}>
        <Button
          slot="previous"
          aria-label={messages.previousMonth}
          className={cx(styles.navButton)}
        >
          <Icon icon={iconChevronStart} size="sm" />
        </Button>
        <VisuallyHidden as="div">
          <CalendarMonthHeading />
        </VisuallyHidden>
        <CalendarMonthYearPickers />
        <Button slot="next" aria-label={messages.nextMonth} className={cx(styles.navButton)}>
          <Icon icon={iconChevronEnd} size="sm" />
        </Button>
      </div>
      <CalendarGrid weekdayStyle="narrow" className={cx(styles.grid)}>
        <CalendarGridHeader>
          {(day) => (
            <CalendarHeaderCell className={cx(styles.headerCell)}>{day}</CalendarHeaderCell>
          )}
        </CalendarGridHeader>
        <CalendarGridBody>
          {(date) => (
            <CalendarCell
              date={date}
              className={cx(styles.cell)}
              data-weekend={isPersianWeekend(date) ? 'true' : undefined}
            />
          )}
        </CalendarGridBody>
      </CalendarGrid>
      {errorMessage != null && (
        <Text slot="errorMessage" className={cx(styles.error)}>
          <span role="alert">{errorMessage}</span>
        </Text>
      )}
    </>
  );
}

/**
 * Internal Jalali calendar wired to `DatePicker`'s `CalendarContext` inside popovers.
 * @internal
 */
export function PopoverCalendar() {
  return (
    <RacCalendar<CalendarDate>
      createCalendar={createPersianCalendar}
      firstDayOfWeek="sat"
      data-nds="Calendar"
      data-in-popover="true"
      className={cx(styles.root)}
    >
      <CalendarChrome />
    </RacCalendar>
  );
}

/**
 * Internal Jalali range calendar wired to `DateRangePicker`'s `RangeCalendarContext` inside popovers.
 * @internal
 */
export function PopoverRangeCalendar() {
  return (
    <RacRangeCalendar<CalendarDate>
      createCalendar={createPersianCalendar}
      firstDayOfWeek="sat"
      data-nds="RangeCalendar"
      data-range="true"
      data-in-popover="true"
      className={cx(styles.root)}
    >
      <CalendarChrome />
    </RacRangeCalendar>
  );
}

/**
 * Jalali (Solar Hijri) single-date calendar built on React Aria Calendar.
 * Weeks start on Saturday (`ش`) with Friday (`ج`) marked as the weekend, Persian digits
 * with tabular numerals, and canonical Gregorian ISO-8601 (`YYYY-MM-DD`) values at the API edge.
 */
export function Calendar({
  value,
  defaultValue,
  onChange,
  minValue,
  maxValue,
  focusedValue,
  defaultFocusedValue,
  onFocusChange,
  isDateUnavailable,
  errorMessage,
  className,
  ref,
  ...rest
}: CalendarProps) {
  const parsedValue = useMemo(
    () => (value === undefined ? undefined : value === null ? null : parseIsoDate(value)),
    [value],
  );
  const parsedDefault = useMemo(
    () => (defaultValue == null ? undefined : (parseIsoDate(defaultValue) ?? undefined)),
    [defaultValue],
  );
  const parsedMin = useMemo(
    () => (minValue === undefined ? undefined : (parseIsoDate(minValue) ?? undefined)),
    [minValue],
  );
  const parsedMax = useMemo(
    () => (maxValue === undefined ? undefined : (parseIsoDate(maxValue) ?? undefined)),
    [maxValue],
  );
  const parsedFocused = useMemo(
    () => (focusedValue === undefined ? undefined : (parseIsoDate(focusedValue) ?? undefined)),
    [focusedValue],
  );
  const parsedDefaultFocused = useMemo(() => {
    if (defaultFocusedValue !== undefined) return parseIsoDate(defaultFocusedValue) ?? undefined;
    if (focusedValue === undefined && value == null && defaultValue == null) {
      return parseIsoDate(getTodayIsoDate()) ?? undefined;
    }
    return undefined;
  }, [defaultFocusedValue, focusedValue, value, defaultValue]);

  return (
    <RacCalendar<CalendarDate>
      {...rest}
      ref={ref}
      createCalendar={createPersianCalendar}
      firstDayOfWeek="sat"
      {...(parsedValue !== undefined ? { value: parsedValue } : {})}
      {...(parsedDefault !== undefined ? { defaultValue: parsedDefault } : {})}
      {...(parsedMin !== undefined ? { minValue: parsedMin } : {})}
      {...(parsedMax !== undefined ? { maxValue: parsedMax } : {})}
      {...(parsedFocused !== undefined ? { focusedValue: parsedFocused } : {})}
      {...(parsedDefaultFocused !== undefined ? { defaultFocusedValue: parsedDefaultFocused } : {})}
      {...(onChange !== undefined ? { onChange: (next) => onChange(toIsoDate(next)) } : {})}
      {...(onFocusChange !== undefined
        ? { onFocusChange: (next) => onFocusChange(toIsoDate(next)) }
        : {})}
      {...(isDateUnavailable !== undefined
        ? { isDateUnavailable: (date) => isDateUnavailable(toIsoDate(date as CalendarDate)) }
        : {})}
      data-nds="Calendar"
      className={cx(styles.root, className)}
    >
      <CalendarChrome errorMessage={errorMessage} />
    </RacCalendar>
  );
}

function parseRange(range: DateRangeValue | null | undefined) {
  if (range == null) return undefined;
  const start = parseIsoDate(range.start);
  const end = parseIsoDate(range.end);
  if (!start || !end) return undefined;
  return { start, end };
}

/**
 * Jalali (Solar Hijri) date-range calendar built on React Aria RangeCalendar.
 * Uses logical start/end range caps for RTL, Saturday-first weeks, Friday weekends,
 * and canonical Gregorian ISO-8601 (`{ start, end }`) values at the API edge.
 */
export function RangeCalendar({
  value,
  defaultValue,
  onChange,
  minValue,
  maxValue,
  focusedValue,
  defaultFocusedValue,
  onFocusChange,
  isDateUnavailable,
  errorMessage,
  className,
  ref,
  ...rest
}: RangeCalendarProps) {
  const parsedValue = useMemo(
    () => (value === undefined ? undefined : value === null ? null : (parseRange(value) ?? null)),
    [value],
  );
  const parsedDefault = useMemo(() => parseRange(defaultValue), [defaultValue]);
  const parsedMin = useMemo(
    () => (minValue === undefined ? undefined : (parseIsoDate(minValue) ?? undefined)),
    [minValue],
  );
  const parsedMax = useMemo(
    () => (maxValue === undefined ? undefined : (parseIsoDate(maxValue) ?? undefined)),
    [maxValue],
  );
  const parsedFocused = useMemo(
    () => (focusedValue === undefined ? undefined : (parseIsoDate(focusedValue) ?? undefined)),
    [focusedValue],
  );
  const parsedDefaultFocused = useMemo(() => {
    if (defaultFocusedValue !== undefined) return parseIsoDate(defaultFocusedValue) ?? undefined;
    if (focusedValue === undefined && value == null && defaultValue == null) {
      return parseIsoDate(getTodayIsoDate()) ?? undefined;
    }
    return undefined;
  }, [defaultFocusedValue, focusedValue, value, defaultValue]);

  return (
    <RacRangeCalendar<CalendarDate>
      {...rest}
      ref={ref}
      createCalendar={createPersianCalendar}
      firstDayOfWeek="sat"
      {...(parsedValue !== undefined ? { value: parsedValue } : {})}
      {...(parsedDefault !== undefined ? { defaultValue: parsedDefault } : {})}
      {...(parsedMin !== undefined ? { minValue: parsedMin } : {})}
      {...(parsedMax !== undefined ? { maxValue: parsedMax } : {})}
      {...(parsedFocused !== undefined ? { focusedValue: parsedFocused } : {})}
      {...(parsedDefaultFocused !== undefined ? { defaultFocusedValue: parsedDefaultFocused } : {})}
      {...(onChange !== undefined
        ? {
            onChange: (next) =>
              onChange({ start: toIsoDate(next.start), end: toIsoDate(next.end) }),
          }
        : {})}
      {...(onFocusChange !== undefined
        ? { onFocusChange: (next) => onFocusChange(toIsoDate(next)) }
        : {})}
      {...(isDateUnavailable !== undefined
        ? { isDateUnavailable: (date) => isDateUnavailable(toIsoDate(date as CalendarDate)) }
        : {})}
      data-nds="RangeCalendar"
      data-range="true"
      className={cx(styles.root, className)}
    >
      <CalendarChrome errorMessage={errorMessage} />
    </RacRangeCalendar>
  );
}
