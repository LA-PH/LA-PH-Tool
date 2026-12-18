import {
  startOfWeek,
  endOfWeek,
  startOfMonth,
  endOfMonth,
  startOfYear,
  endOfYear,
  eachDayOfInterval,
  eachWeekOfInterval,
  eachMonthOfInterval,
  format,
} from "date-fns";

export type PeriodType = "week" | "month" | "year";

export interface PeriodRange {
  start: Date;
  end: Date;
  /** Sub-period boundaries used to build the trend chart (days/weeks/months). */
  buckets: { label: string; start: Date; end: Date }[];
}

/**
 * Builds the start/end range for a given period type and reference date,
 * plus the sub-period buckets used for the trend chart:
 * - week  -> one bucket per day (Mon-Sun)
 * - month -> one bucket per week
 * - year  -> one bucket per month
 */
export function getPeriodRange(type: PeriodType, referenceDate: Date): PeriodRange {
  const weekOptions = { weekStartsOn: 1 as const };

  if (type === "week") {
    const start = startOfWeek(referenceDate, weekOptions);
    const end = endOfWeek(referenceDate, weekOptions);
    const days = eachDayOfInterval({ start, end });
    return {
      start,
      end,
      buckets: days.map((day) => ({
        label: format(day, "EEE d MMM"),
        start: day,
        end: day,
      })),
    };
  }

  if (type === "month") {
    const start = startOfMonth(referenceDate);
    const end = endOfMonth(referenceDate);
    const weeks = eachWeekOfInterval({ start, end }, weekOptions);
    return {
      start,
      end,
      buckets: weeks.map((weekStart) => {
        const weekEnd = endOfWeek(weekStart, weekOptions);
        const bucketStart = weekStart < start ? start : weekStart;
        const bucketEnd = weekEnd > end ? end : weekEnd;
        return {
          label: `${format(bucketStart, "d MMM")} - ${format(bucketEnd, "d MMM")}`,
          start: bucketStart,
          end: bucketEnd,
        };
      }),
    };
  }

  // year
  const start = startOfYear(referenceDate);
  const end = endOfYear(referenceDate);
  const months = eachMonthOfInterval({ start, end });
  return {
    start,
    end,
    buckets: months.map((monthStart) => ({
      label: format(monthStart, "MMM"),
      start: startOfMonth(monthStart),
      end: endOfMonth(monthStart),
    })),
  };
}
