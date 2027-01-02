import {
  totalRevenue,
  type Account,
  type MonthlyRevenue,
} from '../accounts/accounts';
import { addMonths } from '../../shared/dates';
import { today } from '../shared/today';
import { totalCalls, type DailyCalls } from './usage';
import { initialAccounts } from '../accounts/sampleAccounts';

const thisMonth = `${today.slice(0, 7)}-01`;

/** The eleven months that are over. What happens now doesn't change them. */
export const closedMonths: MonthlyRevenue[] = Array.from(
  { length: 11 },
  (_, index) => {
    const month = addMonths(thisMonth, index - 11);
    const accounts = initialAccounts.filter(
      ({ since }) => since.slice(0, 7) <= month.slice(0, 7),
    );
    return { month, revenue: totalRevenue(accounts) };
  },
);

/**
 * How busy each day of August was. Fewer inspections happen at weekends, and
 * the last day is only half over.
 */
const dayShares = [
  41, 34, 88, 92, 94, 93, 86, 43, 35, 90, 95, 97, 95, 89, 44, 37, 93, 98, 101,
  99, 92, 46, 38, 97, 102, 104, 103, 95, 47, 39, 58,
];

/** Spreads the calls of the month over its days. */
export function callsByDay(accounts: Account[]): DailyCalls[] {
  const callsPerShare =
    totalCalls(accounts) / dayShares.reduce((total, share) => total + share);
  return dayShares.map((share, index) => ({
    date: `2026-08-${String(index + 1).padStart(2, '0')}`,
    calls: Math.round(share * callsPerShare),
  }));
}
