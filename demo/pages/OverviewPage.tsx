import { catalog, type CatalogEntry } from '../catalog';

export function OverviewPage() {
  return (
    <>
      <h1>Components</h1>
      <p className="lead">
        React components for dense, data-heavy tools. They look and behave right
        without any setup.
      </p>
      {catalog.map(({ name, entries }) => (
        <section key={name}>
          <h2>{name}</h2>
          <ul className="cards">
            {entries.map((entry) => (
              <li key={entry.name}>
                <Card {...entry} />
              </li>
            ))}
          </ul>
        </section>
      ))}
    </>
  );
}

function Card({ name, summary, page }: CatalogEntry) {
  if (!page) {
    return (
      <div className="card">
        <div className="card-name">
          {name} <span className="card-planned">Planned</span>
        </div>
        <p>{summary}</p>
      </div>
    );
  }
  return (
    <a className="card" href={`#${page.path}`}>
      <div className="card-name">{name}</div>
      <p>{summary}</p>
    </a>
  );
}
