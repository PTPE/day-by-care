import { timeToMinutes } from './time-range';

type Params = {
  date: string;
  start: string;
  end: string;
};

export function calculateServiceTimeLengthInHours({
  date,
  start,
  end,
}: Params): number {
  if (!date || !start || !end) {
    return 0;
  }

  const startMinutes = timeToMinutes(start);
  const endMinutes = timeToMinutes(end);

  if (startMinutes === null || endMinutes === null) {
    return 0;
  }

  const rawDiffInHours = (endMinutes - startMinutes) / 60;

  const rounded = Math.round(rawDiffInHours * 10) / 10;

  return rounded;
}
