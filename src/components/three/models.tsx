"use client";

import { forwardRef, useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { RoundedBox, useTexture } from "@react-three/drei";

/* ───────────── shared materials (tuned for the studio HDRI in public/hdri) ───────────── */
export function useMaterials() {
  return useMemo(() => {
    // no transmission: it re-renders the whole scene every frame. A clear-coated transparent shell reads as glass for a fraction of the cost.
    const glass = (tint: string, opacity: number) =>
      new THREE.MeshPhysicalMaterial({ color: tint, metalness: 0, roughness: 0.04, transparent: true, opacity, clearcoat: 1, clearcoatRoughness: 0.02, envMapIntensity: 1.6, depthWrite: false, side: THREE.DoubleSide });
    return {
      lacquer: new THREE.MeshPhysicalMaterial({ color: "#0a4a94", metalness: 0.45, roughness: 0.16, clearcoat: 1, clearcoatRoughness: 0.03 }),
      navy: new THREE.MeshPhysicalMaterial({ color: "#0b1f3a", metalness: 0.3, roughness: 0.25, clearcoat: 1, clearcoatRoughness: 0.08 }),
      chrome: new THREE.MeshStandardMaterial({ color: "#ffffff", metalness: 1, roughness: 0.045 }),
      brushed: new THREE.MeshPhysicalMaterial({ color: "#d9dde2", metalness: 1, roughness: 0.26, anisotropy: 0.75, anisotropyRotation: Math.PI / 2 }),
      satin: new THREE.MeshPhysicalMaterial({ color: "#c3c8ce", metalness: 0.95, roughness: 0.34 }),
      darkSteel: new THREE.MeshStandardMaterial({ color: "#2b2e34", metalness: 0.85, roughness: 0.32 }),
      gloss: new THREE.MeshPhysicalMaterial({ color: "#111317", metalness: 0.2, roughness: 0.12, clearcoat: 1, clearcoatRoughness: 0.02 }),
      rubber: new THREE.MeshStandardMaterial({ color: "#141518", metalness: 0, roughness: 0.6 }),
      ceramic: new THREE.MeshPhysicalMaterial({ color: "#fbfaf7", roughness: 0.12, clearcoat: 1, clearcoatRoughness: 0.03, side: THREE.DoubleSide }),
      led: new THREE.MeshStandardMaterial({ color: "#d9eefc", emissive: "#8fc3ea", emissiveIntensity: 3 }),
      glass: glass("#ffffff", 0.2),
      smoke: glass("#e6ebf0", 0.22),
      bean: new THREE.MeshPhysicalMaterial({ color: "#4a2a17", roughness: 0.38, clearcoat: 0.35, clearcoatRoughness: 0.35 }),
      // white base so per-instance roast colours show through unchanged
      beanTinted: new THREE.MeshPhysicalMaterial({ color: "#ffffff", roughness: 0.38, clearcoat: 0.35, clearcoatRoughness: 0.35 }),
      beanFill: new THREE.MeshStandardMaterial({ color: "#3a2213", roughness: 0.55 }),
    };
  }, []);
}
export type Mats = ReturnType<typeof useMaterials>;

/** Canvas texture drawn once (no font or network fetch). */
function useCanvas(w: number, h: number, draw: (g: CanvasRenderingContext2D) => void, deps: unknown[]) {
  return useMemo(() => {
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    draw(c.getContext("2d")!);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
    return t;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
}

/** Text shrunk to fit the label width. */
function fitText(g: CanvasRenderingContext2D, text: string, font: (px: number) => string, px: number, maxW: number) {
  g.font = font(px);
  while (g.measureText(text).width > maxW && px > 8) g.font = font((px -= 2));
}

/** One instanced draw call for a row of identical parts (grill slats, knurls). */
function Repeat({ positions, rotationsY, material, children }: { positions: [number, number, number][]; rotationsY?: number[]; material: THREE.Material; children: React.ReactNode }) {
  const ref = useRef<THREE.InstancedMesh>(null);
  useLayoutEffect(() => {
    const o = new THREE.Object3D();
    positions.forEach((p, i) => {
      o.position.set(...p);
      o.rotation.set(0, rotationsY?.[i] ?? 0, 0);
      o.updateMatrix();
      ref.current?.setMatrixAt(i, o.matrix);
    });
    if (ref.current) ref.current.instanceMatrix.needsUpdate = true;
  }, [positions, rotationsY]);
  return (
    <instancedMesh ref={ref} args={[undefined, material, positions.length]}>
      {children}
    </instancedMesh>
  );
}

/** Soft baked floor shadow — a gradient texture instead of a per-frame shadow render. */
let shadowTex: THREE.Texture | null = null;
export function BlobShadow({ w, d, opacity = 0.5, y = 0.003 }: { w: number; d: number; opacity?: number; y?: number }) {
  if (!shadowTex && typeof document !== "undefined") {
    const c = document.createElement("canvas");
    c.width = c.height = 128;
    const g = c.getContext("2d")!;
    const r = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    r.addColorStop(0, "rgba(9,29,53,0.9)");
    r.addColorStop(0.45, "rgba(9,29,53,0.45)");
    r.addColorStop(1, "rgba(9,29,53,0)");
    g.fillStyle = r;
    g.fillRect(0, 0, 128, 128);
    shadowTex = new THREE.CanvasTexture(c);
  }
  return (
    <mesh position={[0, y, 0]} rotation={[-Math.PI / 2, 0, 0]} renderOrder={-1}>
      <planeGeometry args={[w, d]} />
      <meshBasicMaterial map={shadowTex} transparent opacity={opacity} depthWrite={false} />
    </mesh>
  );
}

/* ───────────── coffee bean geometry ───────────── */
export function makeBeanGeometry() {
  const g = new THREE.SphereGeometry(1, 18, 14);
  const p = g.attributes.position as THREE.BufferAttribute;
  const v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    if (v.z > 0) v.z *= 0.48; // flat face
    const s = v.x + Math.sin(v.y * 2.6) * 0.06; // the cut wanders slightly, like a real bean
    v.z -= Math.exp(-(s * s) / 0.01) * Math.max(0, v.z + 0.05) * 1.25;
    v.set(v.x * 0.64, v.y * 0.94, v.z * 0.54);
    p.setXYZ(i, v.x, v.y, v.z);
  }
  g.computeVertexNormals();
  return g;
}

/* ───────────── cup with real crema ───────────── */
export function Cup({ m, ...props }: { m: Mats } & React.ComponentProps<"group">) {
  const [body, saucer] = useMemo(() => {
    const outer = [
      [0, 0],
      [0.085, 0],
      [0.1, 0.012],
      [0.118, 0.06],
      [0.135, 0.13],
      [0.142, 0.17],
      [0.132, 0.172],
      [0.124, 0.13],
      [0.108, 0.065],
      [0.09, 0.03],
      [0, 0.028],
    ].map(([x, y]) => new THREE.Vector2(x, y));
    const s = [
      [0, 0],
      [0.2, 0],
      [0.25, 0.018],
      [0.255, 0.026],
      [0.24, 0.024],
      [0.18, 0.012],
      [0, 0.014],
    ].map(([x, y]) => new THREE.Vector2(x, y));
    return [new THREE.LatheGeometry(outer, 48), new THREE.LatheGeometry(s, 48)];
  }, []);
  const crema = useCanvas(
    256,
    256,
    (g) => {
      const r = g.createRadialGradient(128, 128, 4, 128, 128, 128);
      r.addColorStop(0, "#d9a56a");
      r.addColorStop(0.45, "#c48a50");
      r.addColorStop(0.8, "#8c5a2f");
      r.addColorStop(1, "#4a2a14");
      g.fillStyle = r;
      g.fillRect(0, 0, 256, 256);
      // tiger-striping in the crema (seeded so every cup is identical)
      let s = 3;
      const rnd = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
      for (let i = 0; i < 260; i++) {
        const a = rnd() * Math.PI * 2;
        const d = 20 + rnd() * 100;
        g.fillStyle = `rgba(${rnd() > 0.5 ? "120,70,30" : "235,190,135"},${0.08 + rnd() * 0.1})`;
        g.beginPath();
        g.ellipse(128 + Math.cos(a) * d, 128 + Math.sin(a) * d, 2 + rnd() * 5, 1 + rnd() * 2, a, 0, Math.PI * 2);
        g.fill();
      }
    },
    [],
  );
  return (
    <group {...props}>
      <BlobShadow w={0.62} d={0.62} opacity={0.45} y={0.001} />
      <mesh geometry={saucer} material={m.ceramic} castShadow />
      <group position={[0, 0.02, 0]}>
        <mesh geometry={body} material={m.ceramic} castShadow />
        <mesh position={[0, 0.171, 0]} rotation={[Math.PI / 2, 0, 0]} material={m.ceramic}>
          <torusGeometry args={[0.137, 0.006, 8, 72]} />
        </mesh>
        <mesh position={[0, 0.152, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[0.127, 48]} />
          <meshStandardMaterial map={crema} roughness={0.35} />
        </mesh>
        <mesh position={[0.145, 0.1, 0]} rotation={[0, 0, Math.PI / 2]} material={m.ceramic}>
          <torusGeometry args={[0.04, 0.011, 10, 24, Math.PI]} />
        </mesh>
      </group>
    </group>
  );
}

/** The real Smith's wordmark on a navy enamel plate. */
function Badge({ m, w = 0.6, ...props }: { m: Mats; w?: number } & React.ComponentProps<"group">) {
  const logo = useTexture("/brand/smiths-logo-white.png");
  logo.colorSpace = THREE.SRGBColorSpace;
  logo.anisotropy = 8;
  const h = w / (1300 / 572);
  return (
    <group {...props}>
      <RoundedBox args={[w + 0.08, h + 0.05, 0.012]} radius={0.006} material={m.navy} />
      <mesh position={[0, 0, 0.0075]}>
        <planeGeometry args={[w, h]} />
        <meshStandardMaterial map={logo} transparent alphaTest={0.02} metalness={0.7} roughness={0.2} color="#ffffff" />
      </mesh>
    </group>
  );
}

function Gauge({ m, ...props }: { m: Mats } & React.ComponentProps<"group">) {
  const dial = useCanvas(
    256,
    256,
    (g) => {
      g.fillStyle = "#f6f4ef";
      g.fillRect(0, 0, 256, 256);
      g.translate(128, 128);
      g.strokeStyle = "#1c1f24";
      for (let i = 0; i <= 30; i++) {
        const a = Math.PI * 0.75 + (i / 30) * Math.PI * 1.5;
        g.lineWidth = i % 5 ? 2 : 4;
        const r0 = i % 5 ? 96 : 86;
        g.beginPath();
        g.moveTo(Math.cos(a) * r0, Math.sin(a) * r0);
        g.lineTo(Math.cos(a) * 108, Math.sin(a) * 108);
        g.stroke();
      }
      g.strokeStyle = "#0d54a1";
      g.lineWidth = 8;
      g.beginPath();
      g.arc(0, 0, 112, Math.PI * 1.55, Math.PI * 1.95);
      g.stroke();
      g.fillStyle = "#1c1f24";
      g.font = "600 22px monospace";
      g.textAlign = "center";
      g.fillText("BAR", 0, 52);
    },
    [],
  );
  return (
    <group {...props}>
      <mesh rotation={[Math.PI / 2, 0, 0]} material={m.chrome}>
        <cylinderGeometry args={[0.105, 0.11, 0.035, 64]} />
      </mesh>
      <mesh position={[0, 0, 0.0185]}>
        <circleGeometry args={[0.09, 64]} />
        <meshStandardMaterial map={dial} roughness={0.4} />
      </mesh>
      <mesh position={[0, 0, 0.022]} rotation={[0, 0, -0.75]}>
        <boxGeometry args={[0.005, 0.075, 0.002]} />
        <meshStandardMaterial color="#c0262d" />
      </mesh>
      <mesh position={[0, 0, 0.024]} material={m.chrome}>
        <cylinderGeometry args={[0.008, 0.008, 0.006, 16]} />
      </mesh>
    </group>
  );
}

/* ───────────── two-group espresso machine (Smith's blue edition) ───────────── */
export const EspressoMachine = forwardRef<THREE.Group, { m: Mats; portafilter?: React.RefObject<THREE.Group | null> } & React.ComponentProps<"group">>(
  function EspressoMachine({ m, portafilter, ...props }, ref) {
    const wand = useMemo(() => {
      const c = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, 0, 0),
        new THREE.Vector3(0, -0.1, 0.02),
        new THREE.Vector3(0.015, -0.38, 0.1),
        new THREE.Vector3(0.02, -0.5, 0.11),
      ]);
      return new THREE.TubeGeometry(c, 48, 0.016, 16, false);
    }, []);
    const bell = useMemo(
      () =>
        new THREE.LatheGeometry(
          [
            [0, 0],
            [0.15, 0],
            [0.17, 0.02],
            [0.19, 0.08],
            [0.2, 0.14],
            [0.16, 0.18],
            [0, 0.18],
          ].map(([x, y]) => new THREE.Vector2(x, y)),
          64,
        ),
      [],
    );
    const screen = useCanvas(
      256,
      96,
      (g) => {
        g.fillStyle = "#05070a";
        g.fillRect(0, 0, 256, 96);
        g.fillStyle = "#8fc3ea";
        g.font = "600 44px monospace";
        g.textAlign = "center";
        g.textBaseline = "middle";
        g.fillText("93.5°", 128, 44);
        g.font = "500 16px monospace";
        g.fillStyle = "#cfe6f7";
        g.fillText("SHOT 00:27", 128, 80);
      },
      [],
    );
    const slats = Array.from({ length: 31 }, (_, i) => -0.96 + i * 0.064);
    const groups = [-0.55, 0.55];
    return (
      <group ref={ref} {...props}>
        {/* feet */}
        {[-1.05, 1.05].flatMap((x) =>
          [-0.42, 0.42].map((z) => (
            <group key={x + ":" + z} position={[x, 0, z]}>
              <mesh position={[0, 0.06, 0]} material={m.chrome}>
                <cylinderGeometry args={[0.045, 0.06, 0.12, 32]} />
              </mesh>
              <mesh position={[0, 0.005, 0]} material={m.rubber}>
                <cylinderGeometry args={[0.065, 0.065, 0.01, 32]} />
              </mesh>
            </group>
          )),
        )}
        <BlobShadow w={3.4} d={1.9} opacity={0.55} />
        {/* plinth */}
        <RoundedBox args={[2.4, 0.22, 1.1]} radius={0.05} smoothness={8} position={[0, 0.23, 0]} material={m.lacquer} castShadow />
        <mesh position={[0, 0.125, 0.5]} material={m.chrome}>
          <boxGeometry args={[2.34, 0.012, 0.02]} />
        </mesh>
        <Badge m={m} w={0.46} position={[0, 0.23, 0.556]} />

        {/* drip tray: steel pan with a fine grill */}
        <RoundedBox args={[2.08, 0.05, 0.66]} radius={0.015} position={[0, 0.365, 0.2]} material={m.brushed} />
        <mesh position={[0, 0.381, 0.2]} material={m.darkSteel}>
          <boxGeometry args={[2.0, 0.03, 0.58]} />
        </mesh>
        <Repeat positions={slats.map((x) => [x, 0.398, 0.2] as [number, number, number])} material={m.brushed}>
          <boxGeometry args={[0.022, 0.006, 0.57]} />
        </Repeat>

        {/* workspace */}
        <mesh position={[0, 0.69, -0.32]} material={m.brushed}>
          <boxGeometry args={[1.8, 0.62, 0.02]} />
        </mesh>
        <RoundedBox args={[2.4, 0.66, 0.38]} radius={0.03} position={[0, 0.68, -0.52]} material={m.lacquer} />
        {[-1.04, 1.04].map((x) => (
          <RoundedBox key={x} args={[0.32, 0.66, 1.1]} radius={0.05} smoothness={8} position={[x, 0.68, 0]} material={m.lacquer} castShadow />
        ))}

        {/* upper body */}
        <RoundedBox args={[2.4, 0.56, 1.1]} radius={0.06} smoothness={8} position={[0, 1.29, 0]} material={m.lacquer} castShadow />
        <RoundedBox args={[2.12, 0.4, 0.03]} radius={0.014} smoothness={6} position={[0, 1.3, 0.55]} material={m.brushed} />
        <mesh position={[0, 1.035, 0.553]} material={m.chrome}>
          <boxGeometry args={[2.36, 0.045, 0.02]} />
        </mesh>
        <mesh position={[0, 1.003, 0.3]} rotation={[Math.PI / 2, 0, 0]} material={m.led}>
          <planeGeometry args={[1.86, 0.016]} />
        </mesh>
        {groups.map((gx) => (
          <group key={gx} position={[gx, 1.36, 0.568]}>
            {[-0.13, -0.043, 0.043, 0.13].map((dx, k) => (
              <group key={dx} position={[dx, 0, 0]}>
                <RoundedBox args={[0.072, 0.072, 0.016]} radius={0.012} smoothness={4} material={m.gloss} />
                <mesh position={[0, 0, 0.009]} material={k === 0 ? m.led : m.chrome}>
                  <circleGeometry args={[k === 0 ? 0.008 : 0.012, 20]} />
                </mesh>
              </group>
            ))}
            <mesh position={[0, -0.1, 0.003]}>
              <planeGeometry args={[0.2, 0.075]} />
              <meshStandardMaterial map={screen} emissive="#ffffff" emissiveMap={screen} emissiveIntensity={0.8} />
            </mesh>
          </group>
        ))}
        <Gauge m={m} position={[0, 1.3, 0.568]} />

        {/* cup tray, rail and cups */}
        <mesh position={[0, 1.575, 0]} material={m.brushed}>
          <boxGeometry args={[2.3, 0.025, 1.0]} />
        </mesh>
        {[
          [0, 0.5, 2.24, 0],
          [0, -0.5, 2.24, 0],
          [1.12, 0, 1.0, Math.PI / 2],
          [-1.12, 0, 1.0, Math.PI / 2],
        ].map(([x, z, len, ry], i) => (
          <mesh key={i} position={[x, 1.66, z]} rotation={[0, ry, Math.PI / 2]} material={m.chrome}>
            <cylinderGeometry args={[0.016, 0.016, len, 20]} />
          </mesh>
        ))}
        {[-1.12, 1.12].flatMap((x) =>
          [-0.5, 0.5].map((z) => (
            <mesh key={"p" + x + z} position={[x, 1.62, z]} material={m.chrome}>
              <cylinderGeometry args={[0.016, 0.016, 0.09, 16]} />
            </mesh>
          )),
        )}
        <Cup m={m} position={[-0.6, 1.59, 0.05]} scale={0.85} />
        <Cup m={m} position={[-0.25, 1.59, -0.15]} scale={0.85} rotation={[0, 1.4, 0]} />
        <Cup m={m} position={[0.5, 1.59, 0.1]} scale={0.85} rotation={[0, 2.3, 0]} />

        {/* group heads + portafilters */}
        {groups.map((gx, i) => (
          <group key={gx} position={[gx, 0, 0.12]}>
            <mesh geometry={bell} position={[0, 0.825, 0]} material={m.chrome} />
            <group ref={i === 0 ? portafilter : undefined}>
              <mesh position={[0, 0.775, 0]} material={m.chrome}>
                <cylinderGeometry args={[0.155, 0.12, 0.08, 64]} />
              </mesh>
              <mesh position={[0, 0.725, 0]} material={m.chrome}>
                <boxGeometry args={[0.11, 0.025, 0.04]} />
              </mesh>
              {[-0.04, 0.04].map((sx) => (
                <mesh key={sx} position={[sx, 0.695, 0]} material={m.chrome}>
                  <cylinderGeometry args={[0.01, 0.014, 0.045, 16]} />
                </mesh>
              ))}
              <mesh position={[0, 0.775, 0.14]} rotation={[Math.PI / 2, 0, 0]} material={m.chrome}>
                <cylinderGeometry args={[0.04, 0.045, 0.13, 24]} />
              </mesh>
              <mesh position={[0, 0.752, 0.38]} rotation={[Math.PI / 2 - 0.12, 0, 0]} material={m.gloss} castShadow>
                <cylinderGeometry args={[0.032, 0.046, 0.38, 32]} />
              </mesh>
              <mesh position={[0, 0.73, 0.575]} material={m.gloss}>
                <sphereGeometry args={[0.034, 24, 16]} />
              </mesh>
            </group>
          </group>
        ))}
        <Cup m={m} position={[0.55, 0.4, 0.12]} scale={0.8} rotation={[0, 0.6, 0]} />

        {/* steam wands with ball joint, rubber grip and knob */}
        {[-0.94, 0.94].map((x) => (
          <group key={x}>
            <group position={[x, 1.01, 0.38]}>
              <mesh material={m.chrome}>
                <sphereGeometry args={[0.03, 24, 16]} />
              </mesh>
              <mesh geometry={wand} material={m.chrome} rotation={[0, x > 0 ? 0.35 : -0.35, 0]} />
              <mesh position={[0, -0.08, 0.015]} rotation={[0.1, 0, 0]} material={m.rubber}>
                <cylinderGeometry args={[0.026, 0.026, 0.09, 20]} />
              </mesh>
            </group>
            <group position={[x, 1.3, 0.57]} rotation={[Math.PI / 2, 0, 0]}>
              <mesh material={m.gloss}>
                <cylinderGeometry args={[0.055, 0.06, 0.07, 40]} />
              </mesh>
              <mesh position={[0, 0.036, 0]} material={m.lacquer}>
                <cylinderGeometry args={[0.035, 0.035, 0.004, 40]} />
              </mesh>
            </group>
          </group>
        ))}
        <mesh position={[0, 0.94, 0.3]} material={m.chrome}>
          <cylinderGeometry args={[0.016, 0.02, 0.12, 16]} />
        </mesh>
      </group>
    );
  },
);

/* ───────────── on-demand grinder ───────────── */
/** Local height of the bean surface inside the hopper — where poured beans land. */
export const GRINDER_MOUTH = 1.86;

export const Grinder = forwardRef<THREE.Group, { m: Mats; beanGeo: THREE.BufferGeometry } & React.ComponentProps<"group">>(function Grinder({ m, beanGeo, ...props }, ref) {
  const [hopper, fill, lid] = useMemo(() => {
    // hopper wall with real thickness (outer up, inner down)
    const outer = [
      [0.12, 0],
      [0.14, 0.05],
      [0.3, 0.45],
      [0.37, 0.7],
      [0.372, 0.74],
    ];
    const inner = [...outer].reverse().map(([x, y]) => [x - 0.012, y]);
    const h = new THREE.LatheGeometry([...outer, ...inner].map(([x, y]) => new THREE.Vector2(x, y)), 96);
    const f = new THREE.LatheGeometry(
      [
        [0.11, 0.02],
        [0.13, 0.06],
        [0.27, 0.4],
        [0.3, 0.47],
        [0.2, 0.52],
        [0, 0.54],
      ].map(([x, y]) => new THREE.Vector2(x, y)),
      64,
    );
    const l = new THREE.LatheGeometry(
      [
        [0, 0.09],
        [0.05, 0.088],
        [0.3, 0.05],
        [0.385, 0.02],
        [0.385, 0],
        [0, 0],
      ].map(([x, y]) => new THREE.Vector2(x, y)),
      96,
    );
    return [h, f, l];
  }, []);
  const beans = useMemo(() => {
    const arr: [number, number, number, number, number, number][] = [];
    let s = 7;
    const r = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
    for (let i = 0; i < 90; i++) {
      // a mounded layer on top of the bean fill
      const a = r() * Math.PI * 2;
      const rad = Math.sqrt(r()) * 0.29;
      const y = 0.47 + (0.29 - rad) * 0.25 + r() * 0.04;
      arr.push([Math.cos(a) * rad, y, Math.sin(a) * rad, r() * 6, r() * 6, r()]);
    }
    return arr;
  }, []);
  const inst = useRef<THREE.InstancedMesh>(null);
  useLayoutEffect(() => {
    const o = new THREE.Object3D();
    const c = new THREE.Color();
    const dark = new THREE.Color("#2e1a0e");
    const light = new THREE.Color("#6e4325");
    beans.forEach(([x, y, z, rx, ry, shade], i) => {
      o.position.set(x, y, z);
      o.rotation.set(rx, ry, 0);
      o.scale.setScalar(0.03);
      o.updateMatrix();
      inst.current?.setMatrixAt(i, o.matrix);
      inst.current?.setColorAt(i, c.copy(dark).lerp(light, shade * 0.8));
    });
    if (inst.current) {
      inst.current.instanceMatrix.needsUpdate = true;
      if (inst.current.instanceColor) inst.current.instanceColor.needsUpdate = true;
    }
  }, [beans]);
  const ui = useCanvas(
    384,
    256,
    (g) => {
      g.fillStyle = "#05070a";
      g.fillRect(0, 0, 384, 256);
      g.fillStyle = "#8fc3ea";
      g.textAlign = "center";
      g.textBaseline = "middle";
      fitText(g, "18.5 g", (px) => `600 ${px}px monospace`, 100, 330);
      g.fillText("18.5 g", 192, 112);
      g.fillStyle = "#cfe6f7";
      g.font = "500 28px monospace";
      g.fillText("DOUBLE · 4.2 s", 192, 196);
    },
    [],
  );
  const grill = Array.from({ length: 11 }, (_, i) => -0.25 + i * 0.05);
  return (
    <group ref={ref} {...props}>
      <BlobShadow w={1.4} d={1.5} opacity={0.6} />
      {/* base with drip grill */}
      <RoundedBox args={[0.78, 0.1, 0.92]} radius={0.04} smoothness={6} position={[0, 0.05, 0.02]} material={m.darkSteel} castShadow />
      <Repeat positions={grill.map((x) => [x, 0.103, 0.26] as [number, number, number])} material={m.brushed}>
        <boxGeometry args={[0.018, 0.006, 0.3]} />
      </Repeat>
      {/* body: satin aluminium with a black glass front */}
      <RoundedBox args={[0.56, 1.02, 0.62]} radius={0.06} smoothness={8} position={[0, 0.61, -0.04]} material={m.satin} castShadow />
      <RoundedBox args={[0.46, 0.92, 0.02]} radius={0.03} smoothness={6} position={[0, 0.62, 0.275]} material={m.gloss} />
      <mesh position={[0, 0.9, 0.287]}>
        <planeGeometry args={[0.26, 0.17]} />
        <meshStandardMaterial map={ui} emissive="#ffffff" emissiveMap={ui} emissiveIntensity={0.85} />
      </mesh>
      {/* spout */}
      <group position={[0, 0.66, 0.3]} rotation={[0.55, 0, 0]}>
        <mesh material={m.chrome}>
          <cylinderGeometry args={[0.045, 0.05, 0.16, 32]} />
        </mesh>
        <mesh position={[0, -0.08, 0]} material={m.chrome}>
          <sphereGeometry args={[0.05, 24, 16, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2]} />
        </mesh>
      </group>
      {/* portafilter fork */}
      {[-0.075, 0.075].map((x) => (
        <mesh key={x} position={[x, 0.44, 0.38]} material={m.chrome}>
          <boxGeometry args={[0.022, 0.022, 0.2]} />
        </mesh>
      ))}
      <mesh position={[0, 0.44, 0.29]} material={m.rubber}>
        <boxGeometry args={[0.2, 0.05, 0.03]} />
      </mesh>
      {/* burr chamber + knurled adjustment collar with a Smith's-blue ring */}
      <mesh position={[0, 1.2, -0.04]} material={m.brushed}>
        <cylinderGeometry args={[0.29, 0.3, 0.16, 96]} />
      </mesh>
      <mesh position={[0, 1.125, -0.04]} material={m.lacquer}>
        <cylinderGeometry args={[0.305, 0.305, 0.022, 96]} />
      </mesh>
      <Repeat
        positions={Array.from({ length: 48 }, (_, i) => [Math.cos((i / 48) * Math.PI * 2) * 0.3, 1.21, -0.04 + Math.sin((i / 48) * Math.PI * 2) * 0.3] as [number, number, number])}
        rotationsY={Array.from({ length: 48 }, (_, i) => -(i / 48) * Math.PI * 2)}
        material={m.satin}
      >
        <boxGeometry args={[0.012, 0.11, 0.012]} />
      </Repeat>
      <mesh position={[0, 1.3, -0.04]} material={m.darkSteel}>
        <cylinderGeometry args={[0.18, 0.22, 0.05, 64]} />
      </mesh>
      {/* hopper, beans and lid */}
      <group position={[0, 1.32, -0.04]}>
        <mesh position={[0, 0.005, 0]} material={m.chrome}>
          <cylinderGeometry args={[0.14, 0.15, 0.05, 64]} />
        </mesh>
        <mesh geometry={fill} material={m.beanFill} />
        <instancedMesh ref={inst} args={[beanGeo, m.beanTinted, beans.length]} />
        <mesh geometry={hopper} material={m.smoke} />
        <mesh geometry={lid} position={[0, 0.74, 0]} material={m.darkSteel} />
        <mesh position={[0, 0.85, 0]} material={m.chrome}>
          <cylinderGeometry args={[0.035, 0.045, 0.04, 32]} />
        </mesh>
      </group>
      <mesh position={[0.285, 0.38, 0.1]} rotation={[0, 0, Math.PI / 2]} material={m.gloss}>
        <cylinderGeometry args={[0.035, 0.035, 0.03, 24]} />
      </mesh>
    </group>
  );
});

/* ───────────── syrup bottle ───────────── */
export function Bottle({ m, liquid, name, sub, ...props }: { m: Mats; liquid: string; name: string; sub: string } & React.ComponentProps<"group">) {
  const label = useCanvas(
    320,
    320,
    (g) => {
      g.fillStyle = "#f4efe6";
      g.fillRect(0, 0, 320, 320);
      g.fillStyle = "#0d54a1";
      g.fillRect(0, 0, 320, 10);
      g.textAlign = "center";
      g.textBaseline = "middle";
      g.fillStyle = "#0b1f3a";
      fitText(g, sub, (px) => `500 ${px}px monospace`, 22, 270);
      g.fillText(sub, 160, 52);
      fitText(g, name, (px) => `italic 400 ${px}px Georgia, serif`, 76, 270);
      g.fillText(name, 160, 160);
      g.fillStyle = "#0d54a1";
      g.font = "500 18px monospace";
      g.fillText("750 ML · FLAVOURED SYRUP", 160, 270);
    },
    [name, sub],
  );
  const liquidMat = useMemo(
    () => new THREE.MeshPhysicalMaterial({ color: liquid, roughness: 0.12, clearcoat: 1, clearcoatRoughness: 0.05, sheen: 0.4, sheenColor: new THREE.Color(liquid) }),
    [liquid],
  );
  return (
    <group {...props}>
      <RoundedBox args={[0.37, 0.9, 0.37]} radius={0.05} smoothness={6} position={[0, 0.5, 0]} material={liquidMat} />
      <RoundedBox args={[0.42, 1.08, 0.42]} radius={0.07} smoothness={8} position={[0, 0.56, 0]} material={m.glass} castShadow />
      <mesh position={[0, 1.17, 0]} material={m.glass}>
        <cylinderGeometry args={[0.1, 0.2, 0.16, 64]} />
      </mesh>
      <mesh position={[0, 1.31, 0]} material={m.glass}>
        <cylinderGeometry args={[0.085, 0.1, 0.14, 48]} />
      </mesh>
      <mesh position={[0, 1.44, 0]} material={m.gloss}>
        <cylinderGeometry args={[0.1, 0.1, 0.16, 48]} />
      </mesh>
      <mesh position={[0, 0.55, 0.2125]}>
        <planeGeometry args={[0.36, 0.36]} />
        <meshStandardMaterial map={label} roughness={0.7} />
      </mesh>
    </group>
  );
}
