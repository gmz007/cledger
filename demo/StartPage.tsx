import { demos } from './demos';
import { githubIcon } from './shared/icons';

/** Introduces the library and lists the demos. */
export function StartPage() {
  return (
    <div className="start-page">
      <header>
        <div className="start-page-content">
          <div className="start-page-name">cledger</div>
          <h1>React components for dense, data-heavy tools</h1>
          <p>
            For admin dashboards and internal tools. One consistent design that
            looks right without any setup.
          </p>
          <div className="start-page-links">
            <a href="./components/#/getting-started">Getting started</a>
            <a href="https://github.com/gmz007/cledger">{githubIcon} GitHub</a>
          </div>
        </div>
      </header>
      <main className="start-page-content">
        <h2>Demos</h2>
        <ul className="cards">
          {demos.map(({ id, name, summary }) => (
            <li key={id}>
              <a className="card" href={`./${id}/`}>
                <div className="card-name">{name}</div>
                <p>{summary}</p>
              </a>
            </li>
          ))}
        </ul>
      </main>
    </div>
  );
}
