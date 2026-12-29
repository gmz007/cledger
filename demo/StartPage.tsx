import { demos } from './demos';

/** Where people pick a demo. */
export function StartPage() {
  return (
    <main className="start-page">
      <h1>cledger</h1>
      <p className="lead">React components for dense, data-heavy tools.</p>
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
  );
}
