import { Suspense, useCallback, useEffect, useState } from "react";
import { Canvas } from "@react-three/fiber";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import { MuseumScene } from "./museum/MuseumScene";
import { exhibits, getExhibit, type ExhibitId } from "./exhibits";

function App() {
  const [selectedId, setSelectedId] = useState<ExhibitId>("museum");
  const [controls, setControls] = useState<OrbitControlsImpl | null>(null);
  const [compact, setCompact] = useState(() => window.matchMedia("(max-width: 700px)").matches);
  const selected = getExhibit(selectedId);

  useEffect(() => {
    const media = window.matchMedia("(max-width: 700px)");
    const update = () => setCompact(media.matches);
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);

  const resetView = useCallback(() => {
    controls?.reset();
  }, [controls]);

  return (
    <main className="museum-shell">
      <div className="ambient-grain" aria-hidden="true" />

      <header className="site-header">
        <a className="wordmark" href="#top" aria-label="Locus home">
          locus
        </a>
        <p className="site-thesis">みんなの小さな美術館</p>
        <p className="room-number">ROOM 01 / いま、手元にあるもの</p>
      </header>

      <section className="scene-wrap" id="top" aria-label="3D exhibition room">
        <Canvas
          key={compact ? "compact" : "wide"}
          shadows="basic"
          dpr={[1, 2]}
          camera={{
            position: compact ? [9, 7, 14] : [8.5, 6.2, 10.5],
            fov: compact ? 50 : 35,
            near: 0.1,
            far: 100,
          }}
          onCreated={({ camera }) => camera.lookAt(0, 1.35, -0.25)}
          gl={{ antialias: true, alpha: true }}
        >
          <Suspense fallback={null}>
            <MuseumScene
              selectedId={selectedId}
              onSelect={setSelectedId}
              onControlsReady={setControls}
            />
          </Suspense>
        </Canvas>
      </section>

      <section className="room-intro" aria-labelledby="room-title">
        <p className="eyebrow">HIROKI’S ROOM · AUGUST 2026</p>
        <h1 id="room-title">
          いま、手元にある
          <br />
          もの
        </h1>
        <p>最近作ったものと、持ち帰った感覚を一つの部屋に置きました。</p>
      </section>

      <aside className="exhibit-note" aria-live="polite">
        <div className="note-heading">
          <span>{selected.index}</span>
          <span>{selected.kind}</span>
        </div>
        <h2>{selected.title}</h2>
        <p className="caption">{selected.caption}</p>
        <p className="curator-note">{selected.note}</p>
        <div className="note-actions">
          <button type="button" onClick={resetView}>
            全体を見渡す
          </button>
          <span aria-hidden="true">↗</span>
        </div>
      </aside>

      <nav className="exhibit-index" aria-label="展示物一覧">
        {exhibits.map((exhibit) => (
          <button
            type="button"
            key={exhibit.id}
            className={selectedId === exhibit.id ? "is-current" : undefined}
            onClick={() => setSelectedId(exhibit.id)}
            aria-pressed={selectedId === exhibit.id}
          >
            <span>{exhibit.index}</span>
            <span>{exhibit.title}</span>
          </button>
        ))}
      </nav>

      <div className="interaction-hint" aria-hidden="true">
        <span className="drag-mark">↔</span>
        ドラッグして見渡す · スクロールして近づく
      </div>
    </main>
  );
}

export default App;
