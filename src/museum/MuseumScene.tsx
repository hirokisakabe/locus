import { useEffect, useRef, useState } from "react";
import { Html, OrbitControls, RoundedBox } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import type { Mesh } from "three";
import { exhibits, type ExhibitId } from "../exhibits";

type MuseumSceneProps = {
  selectedId: ExhibitId;
  onSelect: (id: ExhibitId) => void;
  onControlsReady: (controls: OrbitControlsImpl | null) => void;
};

type FrameProps = {
  id: ExhibitId;
  position: [number, number, number];
  rotation?: [number, number, number];
  width: number;
  height: number;
  variant: "bookmark" | "slides" | "arch" | "audio";
  selected: boolean;
  onSelect: (id: ExhibitId) => void;
};

const exhibitById = Object.fromEntries(exhibits.map((exhibit) => [exhibit.id, exhibit]));

function ExhibitArtwork({ variant }: Pick<FrameProps, "variant">) {
  return (
    <span className={`artwork artwork--${variant}`} aria-hidden="true">
      {variant === "bookmark" && (
        <>
          <span className="bookmark-dot" />
          <span className="bookmark-line bookmark-line--long" />
          <span className="bookmark-line" />
          <span className="bookmark-fold" />
        </>
      )}
      {variant === "slides" && (
        <>
          <span className="slide slide--back" />
          <span className="slide slide--front">
            <i />
            <i />
            <i />
          </span>
        </>
      )}
      {variant === "arch" && (
        <>
          <span className="arch arch--large" />
          <span className="arch arch--small" />
          <span className="sun-disc" />
        </>
      )}
      {variant === "audio" && (
        <span className="waveform">
          {[18, 36, 58, 30, 70, 46, 24, 52, 34].map((height, index) => (
            <i key={index} style={{ height: `${height}%` }} />
          ))}
        </span>
      )}
    </span>
  );
}

function ExhibitFrame({
  id,
  position,
  rotation = [0, 0, 0],
  width,
  height,
  variant,
  selected,
  onSelect,
}: FrameProps) {
  const exhibit = exhibitById[id];
  const frameDepth = selected ? 0.13 : 0.09;

  return (
    <group position={position} rotation={rotation}>
      <mesh castShadow receiveShadow position={[0, 0, 0]}>
        <boxGeometry args={[width + 0.14, height + 0.14, frameDepth]} />
        <meshStandardMaterial color={selected ? "#d6c590" : "#343c3e"} roughness={0.64} />
      </mesh>
      <mesh position={[0, 0, frameDepth / 2 + 0.008]}>
        <planeGeometry args={[width, height]} />
        <meshStandardMaterial color={exhibit.accent} roughness={0.88} />
      </mesh>
      <Html
        transform
        position={[0, 0, frameDepth / 2 + 0.018]}
        distanceFactor={5.6}
        style={{ width: `${width * 132}px`, height: `${height * 132}px` }}
      >
        <button
          type="button"
          className={`artwork-button${selected ? " is-selected" : ""}`}
          onClick={(event) => {
            event.stopPropagation();
            onSelect(id);
          }}
          aria-label={`${exhibit.title}の展示を見る`}
        >
          <ExhibitArtwork variant={variant} />
        </button>
      </Html>
      <Html
        transform
        position={[-width / 2, -height / 2 - 0.22, 0.025]}
        distanceFactor={6.2}
        style={{ width: `${Math.max(width * 120, 150)}px` }}
      >
        <button className="wall-label" type="button" onClick={() => onSelect(id)}>
          <span>{exhibit.index}</span>
          <span>{exhibit.title}</span>
        </button>
      </Html>
    </group>
  );
}

function StrataSculpture({ selected, onSelect }: { selected: boolean; onSelect: () => void }) {
  const sculpture = useRef<Mesh>(null);
  const [reduceMotion, setReduceMotion] = useState(false);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduceMotion(media.matches);
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);

  useFrame((_, delta) => {
    if (!reduceMotion && sculpture.current) {
      sculpture.current.rotation.y += delta * 0.09;
    }
  });

  return (
    <group position={[0.6, 0, 0.15]}>
      <RoundedBox args={[1.05, 1.15, 1.05]} radius={0.03} smoothness={2} position={[0, 0.575, 0]} receiveShadow castShadow>
        <meshStandardMaterial color="#c6c8c3" roughness={0.92} />
      </RoundedBox>
      <mesh
        ref={sculpture}
        position={[0, 1.55, 0]}
        rotation={[0.24, 0.3, -0.12]}
        castShadow
        onClick={(event) => {
          event.stopPropagation();
          onSelect();
        }}
        onPointerEnter={() => {
          document.body.style.cursor = "pointer";
        }}
        onPointerLeave={() => {
          document.body.style.cursor = "default";
        }}
      >
        <torusKnotGeometry args={[0.43, 0.13, 96, 12, 2, 3]} />
        <meshStandardMaterial
          color={selected ? "#d4c79d" : "#718176"}
          metalness={0.12}
          roughness={0.7}
        />
      </mesh>
      <Html transform position={[-0.48, 0.92, 0.54]} distanceFactor={6.2} style={{ width: "150px" }}>
        <button className="plinth-label" type="button" onClick={onSelect}>
          05 · 地層のかけら
        </button>
      </Html>
    </group>
  );
}

export function MuseumScene({ selectedId, onSelect, onControlsReady }: MuseumSceneProps) {
  return (
    <>
      <color attach="background" args={["#1a2730"]} />
      <fog attach="fog" args={["#1a2730", 18, 40]} />
      <hemisphereLight args={["#dce4e3", "#7a807b", 1.65]} />
      <directionalLight
        castShadow
        position={[4.5, 8, 5]}
        intensity={3.1}
        color="#f0eee4"
        shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-7}
        shadow-camera-right={7}
        shadow-camera-top={7}
        shadow-camera-bottom={-7}
      />
      <pointLight position={[-2.2, 2.8, 0.8]} intensity={9} distance={6} color="#9eb8bd" />

      <group position={[0, -0.35, 0]}>
        <mesh receiveShadow position={[0, -0.11, 0]}>
          <boxGeometry args={[6.2, 0.22, 5.2]} />
          <meshStandardMaterial color="#aeb5b3" roughness={0.96} />
        </mesh>
        <mesh receiveShadow position={[0, 1.9, -2.54]}>
          <boxGeometry args={[6.2, 4, 0.18]} />
          <meshStandardMaterial color="#daddd8" roughness={0.98} />
        </mesh>
        <mesh receiveShadow position={[-3.04, 1.9, 0]}>
          <boxGeometry args={[0.18, 4, 5.2]} />
          <meshStandardMaterial color="#c9cfcc" roughness={0.98} />
        </mesh>

        <mesh receiveShadow position={[0.65, 0.013, -0.15]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[2.8, 2.15]} />
          <meshStandardMaterial color="#6e7f83" roughness={1} />
        </mesh>

        <ExhibitFrame
          id="bkmk"
          position={[-1.75, 2.18, -2.42]}
          width={1.6}
          height={1.08}
          variant="bookmark"
          selected={selectedId === "bkmk"}
          onSelect={onSelect}
        />
        <ExhibitFrame
          id="pptx"
          position={[0.15, 2.22, -2.42]}
          width={1.54}
          height={1.08}
          variant="slides"
          selected={selectedId === "pptx"}
          onSelect={onSelect}
        />
        <ExhibitFrame
          id="museum"
          position={[2.03, 2.05, -2.42]}
          width={1.34}
          height={1.62}
          variant="arch"
          selected={selectedId === "museum"}
          onSelect={onSelect}
        />
        <ExhibitFrame
          id="zatsudan"
          position={[-2.92, 1.95, 0.22]}
          rotation={[0, Math.PI / 2, 0]}
          width={1.75}
          height={1.2}
          variant="audio"
          selected={selectedId === "zatsudan"}
          onSelect={onSelect}
        />

        <StrataSculpture selected={selectedId === "strata"} onSelect={() => onSelect("strata")} />

        <RoundedBox args={[1.45, 0.42, 0.48]} radius={0.05} smoothness={3} position={[1.96, 0.22, 1.48]} castShadow receiveShadow>
          <meshStandardMaterial color="#3f5053" roughness={0.85} />
        </RoundedBox>
        <RoundedBox args={[0.12, 0.36, 0.12]} radius={0.02} smoothness={2} position={[1.48, 0.18, 1.48]} castShadow>
          <meshStandardMaterial color="#293638" roughness={0.8} />
        </RoundedBox>
        <RoundedBox args={[0.12, 0.36, 0.12]} radius={0.02} smoothness={2} position={[2.44, 0.18, 1.48]} castShadow>
          <meshStandardMaterial color="#293638" roughness={0.8} />
        </RoundedBox>

        <mesh position={[-1.9, 2.8, -1.8]} rotation={[0.35, 0, 0]}>
          <cylinderGeometry args={[0.08, 0.18, 0.22, 16]} />
          <meshStandardMaterial color="#343c3d" />
        </mesh>
        <spotLight position={[-1.9, 2.7, -1.72]} angle={0.5} intensity={12} distance={4} color="#f0e7cc" />
      </group>

      <OrbitControls
        ref={onControlsReady}
        makeDefault
        target={[0, 1.35, -0.25]}
        enablePan={false}
        enableDamping
        dampingFactor={0.06}
        minDistance={6.6}
        maxDistance={26}
        minPolarAngle={0.62}
        maxPolarAngle={1.38}
        minAzimuthAngle={-0.95}
        maxAzimuthAngle={0.92}
      />
    </>
  );
}
