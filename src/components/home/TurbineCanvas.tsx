"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";

interface Palette {
  amber: string;
  cyan: string;
  border: string;
  surface: string;
}

const FALLBACK_PALETTE: Palette = {
  amber: "#FFB547",
  cyan: "#5CC8E8",
  border: "#2A4060",
  surface: "#16263D",
};

function readPalette(): Palette {
  if (typeof window === "undefined") return FALLBACK_PALETTE;
  const styles = getComputedStyle(document.documentElement);
  const read = (name: string, fallback: string) =>
    styles.getPropertyValue(name).trim() || fallback;
  return {
    amber: read("--amber", FALLBACK_PALETTE.amber),
    cyan: read("--cyan", FALLBACK_PALETTE.cyan),
    border: read("--border", FALLBACK_PALETTE.border),
    surface: read("--surface", FALLBACK_PALETTE.surface),
  };
}

function useThemePalette(): Palette {
  const [palette, setPalette] = useState<Palette>(FALLBACK_PALETTE);

  useEffect(() => {
    const update = () => setPalette(readPalette());
    update();
    const observer = new MutationObserver(update);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-theme"],
    });
    return () => observer.disconnect();
  }, []);

  return palette;
}

function ringGeometry(radius: number, z: number, segments = 96) {
  const points: THREE.Vector3[] = [];
  for (let i = 0; i < segments; i += 1) {
    const angle = (i / segments) * Math.PI * 2;
    points.push(new THREE.Vector3(Math.cos(angle) * radius, Math.sin(angle) * radius, z));
  }
  return new THREE.BufferGeometry().setFromPoints(points);
}

function buildGeometry() {
  const BLADES = 16;
  const SEGMENTS = 8;
  const positions: number[] = [];

  const bladePoint = (angle: number, t: number, side: number, z: number) => {
    // Curved, tapered fan blade surface: hub (t=0) to tip (t=1).
    const radius = 0.3 + t * 1.16;
    const twist = 0.12 + Math.sin(t * Math.PI * 0.9) * 0.36;
    const width = Math.sin(Math.PI * Math.min(1, t + 0.12)) * 0.11 * (1 - t * 0.55);
    const baseAngle = angle + twist + side * width * 0.9;
    return new THREE.Vector3(
      Math.cos(baseAngle) * radius,
      Math.sin(baseAngle) * radius,
      z + side * width * 0.8,
    );
  };

  for (let blade = 0; blade < BLADES; blade += 1) {
    const angle = (blade / BLADES) * Math.PI * 2;
    for (let segment = 0; segment < SEGMENTS; segment += 1) {
      const t0 = segment / SEGMENTS;
      const t1 = (segment + 1) / SEGMENTS;

      const l0 = bladePoint(angle, t0, -1, 0);
      const l1 = bladePoint(angle, t1, -1, 0);
      const r0 = bladePoint(angle, t0, 1, 0);
      const r1 = bladePoint(angle, t1, 1, 0);

      // leading edge, trailing edge, and two cross ribs per segment
      positions.push(l0.x, l0.y, l0.z, l1.x, l1.y, l1.z);
      positions.push(r0.x, r0.y, r0.z, r1.x, r1.y, r1.z);
      if (segment === 0 || segment === SEGMENTS - 1 || segment === 3 || segment === 6) {
        positions.push(l0.x, l0.y, l0.z, r0.x, r0.y, r0.z);
        positions.push(l1.x, l1.y, l1.z, r1.x, r1.y, r1.z);
      }
    }
  }

  // Stator vanes behind the fan rotor.
  const STATORS = 12;
  for (let vane = 0; vane < STATORS; vane += 1) {
    const angle = (vane / STATORS) * Math.PI * 2 + 0.2;
    const inner = 0.42;
    const outer = 1.24;
    positions.push(
      Math.cos(angle) * inner,
      Math.sin(angle) * inner,
      -0.42,
      Math.cos(angle + 0.16) * outer,
      Math.sin(angle + 0.16) * outer,
      -0.42,
    );
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  return geometry;
}

function Turbine({
  throttle,
  palette,
}: {
  throttle: number;
  palette: Palette;
}) {
  const tiltRef = useRef<THREE.Group>(null);
  const rotorRef = useRef<THREE.Group>(null);
  const speedRef = useRef(throttle);

  const geometry = useMemo(() => {
    const rings = {
      nacelleOuter: ringGeometry(1.62, 0.05),
      nacelleInner: ringGeometry(1.46, 0.05),
      duct: ringGeometry(1.24, -0.4),
      fanTip: ringGeometry(1.5, 0.06),
      midGuide: ringGeometry(0.86, -0.18),
      hub: ringGeometry(0.3, 0.16),
      hubInner: ringGeometry(0.16, 0.24),
      exhaust: ringGeometry(1.06, -0.86),
      exhaustInner: ringGeometry(0.64, -1.1),
      core: ringGeometry(0.3, -1.2),
    };
    const blades = buildGeometry();

    const shaftPoints = [
      new THREE.Vector3(0, 0, 0.3),
      new THREE.Vector3(0, 0, -1.32),
    ];

    return {
      rings,
      blades,
      shaft: new THREE.BufferGeometry().setFromPoints(shaftPoints),
      spokes: (() => {
        const pts: number[] = [];
        for (let i = 0; i < 6; i += 1) {
          const angle = (i / 6) * Math.PI * 2;
          pts.push(
            Math.cos(angle) * 0.3,
            Math.sin(angle) * 0.3,
            0.16,
            Math.cos(angle) * 0.46,
            Math.sin(angle) * 0.46,
            0.1,
          );
        }
        const g = new THREE.BufferGeometry();
        g.setAttribute("position", new THREE.Float32BufferAttribute(pts, 3));
        return g;
      })(),
    };
  }, []);

  useEffect(() => {
    return () => {
      Object.values(geometry.rings).forEach((g) => g.dispose());
      geometry.blades.dispose();
      geometry.shaft.dispose();
      geometry.spokes.dispose();
    };
  }, [geometry]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const target = throttle;
    speedRef.current += (target - speedRef.current) * Math.min(1, dt * 4.2);

    const rotor = rotorRef.current;
    if (rotor) {
      const angularSpeed = 0.16 + (speedRef.current / 100) * 4.6;
      rotor.rotation.z -= dt * angularSpeed;
    }

    const tilt = tiltRef.current;
    if (tilt) {
      const t = state.clock.elapsedTime;
      tilt.rotation.x = 0.36 + Math.sin(t * 0.32) * 0.045;
      tilt.rotation.y = -0.2 + Math.sin(t * 0.24) * 0.12;
    }
  });

  const r = geometry.rings;
  const amber = palette.amber;
  const cyan = palette.cyan;
  const dim = palette.border;

  return (
    <group ref={tiltRef} rotation={[0.36, -0.2, 0.08]} position={[0, 0, 0]}>
      {/* static housing */}
      <lineLoop geometry={r.nacelleOuter}>
        <lineBasicMaterial color={cyan} transparent opacity={0.85} />
      </lineLoop>
      <lineLoop geometry={r.nacelleInner}>
        <lineBasicMaterial color={cyan} transparent opacity={0.35} />
      </lineLoop>
      <lineLoop geometry={r.duct}>
        <lineBasicMaterial color={dim} transparent opacity={0.85} />
      </lineLoop>
      <lineLoop geometry={r.exhaust}>
        <lineBasicMaterial color={cyan} transparent opacity={0.28} />
      </lineLoop>
      <lineLoop geometry={r.exhaustInner}>
        <lineBasicMaterial color={dim} transparent opacity={0.55} />
      </lineLoop>
      <lineLoop geometry={r.core}>
        <lineBasicMaterial color={amber} transparent opacity={0.34} />
      </lineLoop>
      <lineSegments geometry={geometry.shaft}>
        <lineBasicMaterial color={cyan} transparent opacity={0.3} />
      </lineSegments>

      {/* rotating fan stage */}
      <group ref={rotorRef}>
        <lineSegments geometry={geometry.blades}>
          <lineBasicMaterial color={amber} transparent opacity={0.88} />
        </lineSegments>
        <lineLoop geometry={r.fanTip}>
          <lineBasicMaterial color={amber} transparent opacity={0.5} />
        </lineLoop>
        <lineLoop geometry={r.midGuide}>
          <lineBasicMaterial color={amber} transparent opacity={0.22} />
        </lineLoop>
        <lineLoop geometry={r.hub}>
          <lineBasicMaterial color={amber} transparent opacity={0.95} />
        </lineLoop>
        <lineLoop geometry={r.hubInner}>
          <lineBasicMaterial color={amber} transparent opacity={0.55} />
        </lineLoop>
        <lineSegments geometry={geometry.spokes}>
          <lineBasicMaterial color={amber} transparent opacity={0.5} />
        </lineSegments>
        <mesh position={[0, 0, 0.12]} rotation={[Math.PI / 2, 0, 0]}>
          <coneGeometry args={[0.28, 0.52, 24, 1, true]} />
          <meshBasicMaterial
            color={amber}
            transparent
            opacity={0.14}
            side={THREE.DoubleSide}
            depthWrite={false}
          />
        </mesh>
      </group>
    </group>
  );
}

export interface TurbineCanvasProps {
  throttle: number;
  /** When false the render loop is paused (canvas is offscreen). */
  active: boolean;
  onReady: () => void;
}

export default function TurbineCanvas({
  throttle,
  active,
  onReady,
}: TurbineCanvasProps) {
  const palette = useThemePalette();
  const readyRef = useRef(false);

  return (
    <Canvas
      dpr={[1, 1.5]}
      frameloop={active ? "always" : "never"}
      camera={{ position: [0, 0.12, 4.7], fov: 36 }}
      gl={{ antialias: true, alpha: true, powerPreference: "low-power" }}
      style={{ position: "absolute", inset: 0 }}
      onCreated={({ gl }) => {
        gl.setClearColor(0x000000, 0);
        if (!readyRef.current) {
          readyRef.current = true;
          onReady();
        }
      }}
      aria-hidden="true"
    >
      <Turbine throttle={throttle} palette={palette} />
    </Canvas>
  );
}
