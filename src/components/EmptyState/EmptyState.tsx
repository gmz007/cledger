import type { ReactNode } from 'react';
import { StateMessage } from '../StateMessage/StateMessage.js';

export interface EmptyStateProps {
  /**
   * `empty` is for a list that has no records yet. `no-results` is for one
   * whose filters match nothing.
   */
  kind?: 'empty' | 'no-results';
  title: ReactNode;
  /** What belongs here, or which filters are on. */
  description?: ReactNode;
  /** Buttons, such as one that adds the first record or clears the filters. */
  actions?: ReactNode;
}

export function EmptyState({ kind = 'empty', ...message }: EmptyStateProps) {
  return <StateMessage kind={kind} {...message} />;
}
