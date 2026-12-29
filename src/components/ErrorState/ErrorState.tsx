import type { ReactNode } from 'react';
import { StateMessage } from '../StateMessage/StateMessage.js';

export interface ErrorStateProps {
  title: ReactNode;
  /** What failed, and what happens to the person's work. */
  description?: ReactNode;
  /** Buttons, such as one that tries again. */
  actions?: ReactNode;
  /** An ID that support can look up, with the time if it helps. */
  trace?: ReactNode;
}

export function ErrorState({ trace, ...message }: ErrorStateProps) {
  return (
    <StateMessage
      kind="error"
      {...message}
      footnote={trace && <>TRACE {trace}</>}
    />
  );
}
