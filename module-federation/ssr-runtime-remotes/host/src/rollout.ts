export type Cohort = 'stable' | 'candidate';

export function rolloutPercent(value?: string | null): number {
  const percent = Number(value);
  return Number.isInteger(percent) && percent >= 0 && percent <= 100 ? percent : 0;
}

export function cohortFor(bucket: number, percent: number, preview: boolean): Cohort {
  return preview || bucket < percent ? 'candidate' : 'stable';
}
