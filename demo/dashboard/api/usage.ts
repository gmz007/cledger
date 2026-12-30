import { simulateLoad } from '../../shared/connection';
import type { DailyCalls } from '../usage/usage';
import { callsByDay } from '../usage/sampleHistory';
import { db } from './database';

export async function getDailyCalls(): Promise<DailyCalls[]> {
  await simulateLoad();
  return callsByDay(db.accounts);
}
