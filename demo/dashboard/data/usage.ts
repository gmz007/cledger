import { load } from '../../shared/loadAndChange';
import { callsByDay } from '../usage/sampleHistory';
import { db } from './database';

export const dailyCallsQuery = load(['daily-calls'], () =>
  callsByDay(db.accounts),
);
