import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { DatePicker, DateRangePicker } from '../DatePicker/DatePicker.tsx';
import { expectNoAxeViolations } from '../test/axe.ts';
import { renderNds } from '../test/render.tsx';
import { Calendar, RangeCalendar } from './Calendar.tsx';

// 2026-11-13 = 22 Aban 1405 (۲۲ آبان ۱۴۰۵)
const ABAN_22_1405 = '2026-11-13';

type User = ReturnType<typeof userEvent.setup>;
type Scope = ReturnType<typeof within> | typeof screen;

const yearTrigger = (scope: Scope = screen) => scope.getByRole('button', { name: /انتخاب سال/ });
const monthTrigger = (scope: Scope = screen) => scope.getByRole('button', { name: /انتخاب ماه/ });

async function pickOption(user: User, trigger: HTMLElement, name: string) {
  await user.click(trigger);
  const listbox = await screen.findByRole('listbox');
  await user.click(within(listbox).getByRole('option', { name }));
  expect(screen.queryByRole('listbox')).toBeNull();
}

/** Asserts the (visually hidden) calendar heading names the given Jalali month and year. */
function expectHeading(month: string, year: string, scope: Scope = screen) {
  const text = scope.getByRole('heading').textContent ?? '';
  expect(text).toContain(month);
  expect(text).toContain(year);
}

describe('Calendar year & month selectors', () => {
  it('jumps directly from ۱۴۰۵ to ۱۳۹۰ and between months, with Persian labels, and passes axe', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    const { container } = renderNds(
      <Calendar aria-label="تاریخ" defaultFocusedValue={ABAN_22_1405} onChange={onChange} />,
    );

    expect(yearTrigger().textContent).toContain('۱۴۰۵');
    expect(monthTrigger().textContent).toContain('آبان');
    expectHeading('آبان', '۱۴۰۵');

    await pickOption(user, yearTrigger(), '۱۳۹۰');
    expectHeading('آبان', '۱۳۹۰');
    expect(yearTrigger().textContent).toContain('۱۳۹۰');

    await pickOption(user, monthTrigger(), 'فروردین');
    expectHeading('فروردین', '۱۳۹۰');

    // Jumps move focus without selecting a date.
    expect(onChange).not.toHaveBeenCalled();

    // Selecting a day in the jumped-to month emits canonical Gregorian ISO (1 Farvardin 1390 = 2011-03-21).
    const grid = screen.getByRole('grid');
    const day1 = Array.from(grid.querySelectorAll<HTMLElement>('[role="button"]')).find(
      (el) => el.textContent?.trim() === '۱' && !el.hasAttribute('data-outside-month'),
    );
    expect(day1).toBeTruthy();
    await user.click(day1 as HTMLElement);
    expect(onChange).toHaveBeenCalledWith('2011-03-21');

    await expectNoAxeViolations(container);
  });

  it('defaults the year range to ۱۳۲۰ … current Jalali year + ۱۰ and supports birthdate defaultFocusedValue', async () => {
    const user = userEvent.setup();
    // A ~15-year-old user's birthdate picker opening directly on 1390.
    renderNds(<Calendar aria-label="تاریخ تولد" defaultFocusedValue="2011-06-15" />);
    expectHeading('خرداد', '۱۳۹۰');

    await user.click(yearTrigger());
    const options = within(screen.getByRole('listbox')).getAllByRole('option');
    const first = options[0]?.textContent?.trim();
    const last = options.at(-1)?.textContent?.trim();
    expect(first).toBe('۱۳۲۰');
    const currentJalaliYear = Number(
      new Intl.DateTimeFormat('en-US-u-ca-persian-nu-latn', {
        year: 'numeric',
        timeZone: 'Asia/Tehran',
      })
        .format(new Date())
        .replace(/\D.*$/, ''),
    );
    const expectedLast = new Intl.NumberFormat('fa-IR', { useGrouping: false }).format(
      currentJalaliYear + 10,
    );
    expect(last).toBe(expectedLast);
    const selected = options.find((o) => o.getAttribute('aria-selected') === 'true');
    expect(selected?.textContent?.trim()).toBe('۱۳۹۰');
    await user.keyboard('{Escape}');
  });

  it('supports keyboard-only year and month jumps (Tab / Enter / Arrow keys)', async () => {
    const user = userEvent.setup();
    renderNds(<Calendar aria-label="تاریخ" defaultFocusedValue={ABAN_22_1405} />);

    // Tab order: previous month → month picker → year picker → next month → grid.
    await user.tab();
    expect(document.activeElement?.getAttribute('aria-label')).toBe('ماه قبل');
    await user.tab();
    expect(document.activeElement).toBe(monthTrigger());

    // ArrowDown opens the month listbox focused on the selected month; ArrowDown + Enter picks the next.
    await user.keyboard('{ArrowDown}');
    const monthList = await screen.findByRole('listbox');
    expect(document.activeElement?.textContent).toContain('آبان');
    await user.keyboard('{ArrowDown}{Enter}');
    expect(screen.queryByRole('listbox')).toBeNull();
    expect(monthList.isConnected).toBe(false);
    expectHeading('آذر', '۱۴۰۵');
    expect(document.activeElement).toBe(monthTrigger());

    await user.tab();
    expect(document.activeElement).toBe(yearTrigger());
    await user.keyboard('{Enter}');
    await screen.findByRole('listbox');
    expect(document.activeElement?.textContent).toContain('۱۴۰۵');
    await user.keyboard('{ArrowUp}{ArrowUp}{Enter}');
    expectHeading('آذر', '۱۴۰۳');
  });

  it('clamps year and month choices by minValue / maxValue', async () => {
    const user = userEvent.setup();
    // minValue 2020-05-10 = 21 Ordibehesht 1399; maxValue 2027-01-15 = 25 Dey 1405.
    renderNds(
      <Calendar
        aria-label="تاریخ"
        minValue="2020-05-10"
        maxValue="2027-01-15"
        defaultFocusedValue={ABAN_22_1405}
      />,
    );

    await user.click(yearTrigger());
    const years = within(screen.getByRole('listbox'))
      .getAllByRole('option')
      .map((o) => o.textContent?.trim());
    expect(years).toEqual(['۱۳۹۹', '۱۴۰۰', '۱۴۰۱', '۱۴۰۲', '۱۴۰۳', '۱۴۰۴', '۱۴۰۵']);
    await user.click(within(screen.getByRole('listbox')).getByRole('option', { name: '۱۳۹۹' }));
    // Aban 1399 is in range → stays on Aban.
    expectHeading('آبان', '۱۳۹۹');

    // Farvardin & Khordad... months before Ordibehesht 1399 are disabled.
    await user.click(monthTrigger());
    const listbox = screen.getByRole('listbox');
    const farvardin = within(listbox).getByRole('option', { name: 'فروردین' });
    const ordibehesht = within(listbox).getByRole('option', { name: 'اردیبهشت' });
    expect(farvardin.getAttribute('aria-disabled')).toBe('true');
    expect(ordibehesht.getAttribute('aria-disabled')).toBeNull();
    await user.click(ordibehesht);
    expectHeading('اردیبهشت', '۱۳۹۹');

    // Jump back to 1405 and verify months after Dey are disabled.
    await pickOption(user, yearTrigger(), '۱۴۰۵');
    expectHeading('اردیبهشت', '۱۴۰۵');
    await user.click(monthTrigger());
    const list2 = screen.getByRole('listbox');
    expect(within(list2).getByRole('option', { name: 'بهمن' }).getAttribute('aria-disabled')).toBe(
      'true',
    );
    expect(
      within(list2).getByRole('option', { name: 'دی' }).getAttribute('aria-disabled'),
    ).toBeNull();
    await user.keyboard('{Escape}');
  });

  it('clamps a year jump that lands outside min/max to the nearest allowed date', async () => {
    const user = userEvent.setup();
    // Focused Esfand 1404 (2026-03-01 = 10 Esfand 1404); maxValue 2026-11-13 = 22 Aban 1405.
    renderNds(
      <Calendar aria-label="تاریخ" maxValue={ABAN_22_1405} defaultFocusedValue="2026-03-01" />,
    );
    expectHeading('اسفند', '۱۴۰۴');
    await pickOption(user, yearTrigger(), '۱۴۰۵');
    // Esfand 1405 > maxValue → clamped to Aban 1405.
    expectHeading('آبان', '۱۴۰۵');
  });

  it('disables the selectors when the calendar is disabled', () => {
    renderNds(<Calendar aria-label="تاریخ" isDisabled defaultFocusedValue={ABAN_22_1405} />);
    expect(
      yearTrigger().hasAttribute('disabled') || yearTrigger().getAttribute('aria-disabled'),
    ).toBeTruthy();
    expect(
      monthTrigger().hasAttribute('disabled') || monthTrigger().getAttribute('aria-disabled'),
    ).toBeTruthy();
  });

  it('jumps year and month in RangeCalendar and still selects a range', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    const { container } = renderNds(
      <RangeCalendar aria-label="بازه" defaultFocusedValue={ABAN_22_1405} onChange={onChange} />,
    );
    await pickOption(user, yearTrigger(), '۱۳۹۰');
    await pickOption(user, monthTrigger(), 'مهر');
    expectHeading('مهر', '۱۳۹۰');

    const grid = screen.getByRole('grid');
    const day = (d: string) =>
      Array.from(grid.querySelectorAll<HTMLElement>('[role="button"]')).find(
        (el) => el.textContent?.trim() === d && !el.hasAttribute('data-outside-month'),
      ) as HTMLElement;
    await user.click(day('۱'));
    await user.click(day('۵'));
    // 1 Mehr 1390 = 2011-09-23; 5 Mehr 1390 = 2011-09-27
    expect(onChange).toHaveBeenCalledWith({ start: '2011-09-23', end: '2011-09-27' });

    await expectNoAxeViolations(container);
  });

  it('handles Jalali leap-year Esfand 30 jumps and syncs selectors across year boundaries via prev/next buttons', async () => {
    const user = userEvent.setup();
    // 2025-03-20 = 30 Esfand 1403 (leap year)
    renderNds(<Calendar aria-label="تاریخ" defaultFocusedValue="2025-03-20" />);
    expectHeading('اسفند', '۱۴۰۳');

    // Jumping to non-leap year 1404 clamps 30 Esfand -> 29 Esfand cleanly.
    await pickOption(user, yearTrigger(), '۱۴۰۴');
    expectHeading('اسفند', '۱۴۰۴');
    expect(yearTrigger().textContent).toContain('۱۴۰۴');

    // Advancing with "ماه بعد" crosses into Farvardin 1405 and syncs both triggers.
    await user.click(screen.getByRole('button', { name: 'ماه بعد' }));
    expectHeading('فروردین', '۱۴۰۵');
    expect(monthTrigger().textContent).toContain('فروردین');
    expect(yearTrigger().textContent).toContain('۱۴۰۵');
  });
});

describe('DatePicker / DateRangePicker inherit year & month selectors', () => {
  it('DatePicker popover jumps 1405 → 1390 and month without closing, then selects a date', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    renderNds(<DatePicker label="تاریخ تولد" defaultValue={ABAN_22_1405} onChange={onChange} />);

    await user.click(screen.getByRole('button', { name: /باز کردن تقویم/ }));
    const dialog = screen.getByRole('dialog');
    expectHeading('آبان', '۱۴۰۵', within(dialog));

    await pickOption(user, yearTrigger(within(dialog)), '۱۳۹۰');
    expect(screen.getByRole('dialog')).toBe(dialog);
    expectHeading('آبان', '۱۳۹۰', within(dialog));

    await pickOption(user, monthTrigger(within(dialog)), 'تیر');
    expect(screen.getByRole('dialog')).toBe(dialog);
    expectHeading('تیر', '۱۳۹۰', within(dialog));

    await expectNoAxeViolations(document.body);

    const grid = within(dialog).getByRole('grid');
    const day10 = Array.from(grid.querySelectorAll<HTMLElement>('[role="button"]')).find(
      (el) => el.textContent?.trim() === '۱۰' && !el.hasAttribute('data-outside-month'),
    ) as HTMLElement;
    await user.click(day10);
    // 10 Tir 1390 = 2011-07-01
    expect(onChange).toHaveBeenCalledWith('2011-07-01');
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('DatePicker opens directly on placeholderValue target year and Escape closes only the selector listbox', async () => {
    const user = userEvent.setup();
    // Birthdate picker for a ~15-year-old user: 2011-06-15 = 25 Khordad 1390.
    renderNds(<DatePicker label="تاریخ تولد" placeholderValue="2011-06-15" />);

    await user.click(screen.getByRole('button', { name: /باز کردن تقویم/ }));
    const dialog = screen.getByRole('dialog');
    expectHeading('خرداد', '۱۳۹۰', within(dialog));
    expect(yearTrigger(within(dialog)).textContent).toContain('۱۳۹۰');
    expect(monthTrigger(within(dialog)).textContent).toContain('خرداد');

    // Open year listbox then press Escape: closes only the listbox, keeping the DatePicker dialog open.
    await user.click(yearTrigger(within(dialog)));
    expect(await screen.findByRole('listbox')).toBeTruthy();
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('listbox')).toBeNull();
    expect(screen.getByRole('dialog')).toBe(dialog);

    // Second Escape closes the DatePicker dialog.
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('DateRangePicker popover jumps year/month (clamped by min/max) and selects a range', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    renderNds(
      <DateRangePicker
        label="بازه"
        minValue="2019-03-21"
        maxValue={ABAN_22_1405}
        placeholderValue={ABAN_22_1405}
        onChange={onChange}
      />,
    );

    await user.click(screen.getByRole('button', { name: /باز کردن تقویم/ }));
    const dialog = screen.getByRole('dialog');
    expectHeading('آبان', '۱۴۰۵', within(dialog));

    await user.click(yearTrigger(within(dialog)));
    const years = within(screen.getByRole('listbox'))
      .getAllByRole('option')
      .map((o) => o.textContent?.trim());
    // 2019-03-21 = 1 Farvardin 1398
    expect(years[0]).toBe('۱۳۹۸');
    expect(years.at(-1)).toBe('۱۴۰۵');
    await user.click(within(screen.getByRole('listbox')).getByRole('option', { name: '۱۴۰۰' }));
    expectHeading('آبان', '۱۴۰۰', within(dialog));

    await pickOption(user, monthTrigger(within(dialog)), 'خرداد');
    expectHeading('خرداد', '۱۴۰۰', within(dialog));

    const grid = within(dialog).getByRole('grid');
    const day = (d: string) =>
      Array.from(grid.querySelectorAll<HTMLElement>('[role="button"]')).find(
        (el) => el.textContent?.trim() === d && !el.hasAttribute('data-outside-month'),
      ) as HTMLElement;
    await user.click(day('۲'));
    await user.click(day('۴'));
    // 2 Khordad 1400 = 2021-05-23; 4 Khordad 1400 = 2021-05-25
    expect(onChange).toHaveBeenCalledWith({ start: '2021-05-23', end: '2021-05-25' });
  });
});
