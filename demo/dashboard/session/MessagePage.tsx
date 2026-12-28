import type { ReactNode } from 'react';

/** A message in place of a whole page, such as "page not found". */
export function MessagePage(props: {
  title: string;
  children: ReactNode;
  actions: ReactNode;
  footnote: string;
}) {
  const { title, children, actions, footnote } = props;
  return (
    <div className="message-page">
      <h1>{title}</h1>
      <p>{children}</p>
      <div className="message-page-actions">{actions}</div>
      <span className="mono">{footnote}</span>
    </div>
  );
}
