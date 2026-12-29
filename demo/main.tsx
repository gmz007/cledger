import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
// Only for its styles.
import 'cledger';
import { StartPage } from './StartPage';
import './shared/base.scss';
import './start-page.scss';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <StartPage />
  </StrictMode>,
);
