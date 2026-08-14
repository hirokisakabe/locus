import { exhibits } from "./exhibits";

function App() {
  return (
    <main className="locus-shell" id="top">
      <header className="site-header">
        <a className="wordmark" href="#top" aria-label="Locus home">locus</a>
      </header>

      <section className="url-collection" aria-label="展示中のURL">
        {exhibits.map((exhibit) => (
          <a
            className="url-item"
            key={exhibit.id}
            href={exhibit.url}
            target="_blank"
            rel="noreferrer"
            aria-label={`${exhibit.title}: ${exhibit.url}`}
          >
            <span className="preview-image">
              <img src={exhibit.image} alt="" />
            </span>
            <span className="preview-meta">
              <strong>{exhibit.title}</strong>
              <span>{new URL(exhibit.url).hostname.replace(/^www\./, "")}</span>
            </span>
          </a>
        ))}
      </section>
    </main>
  );
}

export default App;
