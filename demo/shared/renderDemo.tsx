import { StrictMode, type ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import { ToastProvider } from 'cledger';
import { DemoBar } from './DemoBar';
import './base.scss';

/** Shows a demo below the bar that switches between them. */
export function renderDemo(id: string, demo: ReactNode) {
  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <ToastProvider>
        <DemoBar currentId={id} />
        {demo}
      </ToastProvider>
    </StrictMode>,
  );
}
