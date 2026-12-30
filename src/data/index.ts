import type { DayContent, MonthDayKey } from '../core/types';
import { MONTH_01_DATA } from './months/month01';
import { MONTH_02_DATA } from './months/month02';
import { MONTH_03_DATA } from './months/month03';
import { MONTH_04_DATA } from './months/month04';
import { MONTH_05_DATA } from './months/month05';
import { MONTH_06_DATA } from './months/month06';
import { MONTH_07_DATA } from './months/month07';
import { MONTH_08_DATA } from './months/month08';
import { MONTH_09_DATA } from './months/month09';
import { MONTH_10_DATA } from './months/month10';
import { MONTH_11_DATA } from './months/month11';
import { MONTH_12_DATA } from './months/month12';

export const ALL_DAYS_CONTENT: Record<MonthDayKey, DayContent> = {
  ...MONTH_01_DATA,
  ...MONTH_02_DATA,
  ...MONTH_03_DATA,
  ...MONTH_04_DATA,
  ...MONTH_05_DATA,
  ...MONTH_06_DATA,
  ...MONTH_07_DATA,
  ...MONTH_08_DATA,
  ...MONTH_09_DATA,
  ...MONTH_10_DATA,
  ...MONTH_11_DATA,
  ...MONTH_12_DATA,
};
