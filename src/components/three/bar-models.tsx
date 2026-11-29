"use client";

import { useFrame } from "@react-three/fiber";
import { RoundedBox } from "@react-three/drei";
import { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { Cup, Repeat, type Mats } from "./models";
import { bar } from "./state";

/*
 * The bar set: counter, back bar and the small things that live on a working café counter.
 * Everything is deliberately unbranded — Smith's supplies the world's makers, it doesn't make the equipment.
 * Units: 1 ≈ 33 cm (the espresso machine is 2.4 wide ≈ 80 cm). Counter top surface is y = 0.
 */

/* ───────────── extra materials ───────────── */
export function useBarMaterials() {
  return useMemo(() => {
    // dark terrazzo for the counter top, drawn once on a canvas
    const c = document.createElement("canvas");
    c.width = c.height = 1024;
    const g = c.getContext("2d")!;
    g.fillStyle = "#24262b";
    g.fillRect(0, 0, 1024, 1024);
    let s = 17;
    const r = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
    const chips = ["#3a3d44", "#4b4f57", "#6d6458", "#8c8172", "#17181c", "#2f3a4a"];
    for (let i = 0; i < 9000; i++) {
      g.fillStyle = chips[Math.floor(r() * chips.length)];
      g.globalAlpha = 0.35 + r() * 0.6;
      const rad = r() < 0.94 ? 0.6 + r() * 1.8 : 2.5 + r() * 4;
      g.beginPath();
      g.ellipse(r() * 1024, r() * 1024, rad, rad * (0.5 + r() * 0.5), r() * Math.PI, 0, Math.PI * 2);
      g.fill();
    }
    g.globalAlpha = 1;
    const stoneMap = new THREE.CanvasTexture(c);
    stoneMap.colorSpace = THREE.SRGBColorSpace;
    stoneMap.wrapS = stoneMap.wrapT = THREE.RepeatWrapping;
    stoneMap.repeat.set(5, 1.1);
    stoneMap.anisotropy = 8;

    return {
      stone: new THREE.MeshPhysicalMaterial({ map: stoneMap, roughness: 0.46, clearcoat: 0.4, clearcoatRoughness: 0.2, envMapIntensity: 0.45 }),
      walnut: new THREE.MeshStandardMaterial({ color: "#5b3a24", roughness: 0.58, metalness: 0.02 }),
      walnutDark: new THREE.MeshStandardMaterial({ color: "#2a1a10", roughness: 0.7 }),
      brass: new THREE.MeshStandardMaterial({ color: "#b8935a", metalness: 1, roughness: 0.28 }),
      body: new THREE.MeshStandardMaterial({ color: "#121419", roughness: 0.8 }),
      wall: new THREE.MeshStandardMaterial({ color: "#0d1524", roughness: 0.94 }),
      warmLed: new THREE.MeshBasicMaterial({ color: "#ffd9a8", toneMapped: false }),
      espresso: new THREE.MeshStandardMaterial({ color: "#2a150a", roughness: 0.25 }),
      crema: new THREE.MeshStandardMaterial({ color: "#b07b47", roughness: 0.5 }),
      green: new THREE.MeshStandardMaterial({ color: "#7d8f5c", roughness: 0.6 }),
    };
  }, []);
}
export type BarMats = ReturnType<typeof useBarMaterials>;

const lathe = (pts: number[][], seg = 48) => new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), seg);
/** Lathe with real wall thickness: outer profile up, inner profile back down. */
const shell = (outer: number[][], t: number, seg = 48) => lathe([...outer, ...[...outer].reverse().map(([x, y]) => [Math.max(0, x - t), y])], seg);

/* ───────────── beans (static, instanced) ───────────── */
type BeanSpec = [x: number, y: number, z: number, rx: number, ry: number, rz: number, s: number];

export function Beans({ geo, mat, items }: { geo: THREE.BufferGeometry; mat: THREE.Material; items: BeanSpec[] }) {
  const ref = useRef<THREE.InstancedMesh>(null);
  useLayoutEffect(() => {
    const o = new THREE.Object3D();
    const a = new THREE.Color("#2e1a0e");
    const b = new THREE.Color("#6e4325");
    const c = new THREE.Color();
    items.forEach(([x, y, z, rx, ry, rz, s], i) => {
      o.position.set(x, y, z);
      o.rotation.set(rx, ry, rz);
      o.scale.setScalar(s);
      o.updateMatrix();
      ref.current?.setMatrixAt(i, o.matrix);
      ref.current?.setColorAt(i, c.copy(a).lerp(b, (Math.sin(i * 12.9898) * 0.5 + 0.5) * 0.85));
    });
    if (ref.current) {
      ref.current.instanceMatrix.needsUpdate = true;
      if (ref.current.instanceColor) ref.current.instanceColor.needsUpdate = true;
    }
  }, [items]);
  return <instancedMesh ref={ref} args={[geo, mat, items.length]} castShadow receiveShadow />;
}

/** Deterministic pile of beans: `n` beans inside radius `rad`, mounded `h` high, resting on y0. */
export function pile(n: number, rad: number, y0: number, h: number, seed = 1, size = 0.03): BeanSpec[] {
  let s = seed * 7919;
  const r = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
  return Array.from({ length: n }, () => {
    const a = r() * Math.PI * 2;
    const d = Math.sqrt(r()) * rad;
    return [Math.cos(a) * d, y0 + (1 - d / rad) * h * (0.6 + r() * 0.4), Math.sin(a) * d, r() * 6, r() * 6, r() * 6, size * (0.85 + r() * 0.3)];
  });
}

/* ───────────── counter ───────────── */
export function Counter({ m, b, from, to, depth = 2.2 }: { m: Mats; b: BarMats; from: number; to: number; depth?: number }) {
  const L = to - from;
  const cx = (from + to) / 2;
  const slats = useMemo(() => {
    const out: [number, number, number][] = [];
    for (let x = from + 0.06; x < to - 0.03; x += 0.068) out.push([x, -0.7, depth / 2 - 0.035]);
    return out;
  }, [from, to, depth]);
  return (
    <group>
      <RoundedBox args={[L, 0.1, depth]} radius={0.025} smoothness={4} position={[cx, -0.05, 0]} material={b.stone} receiveShadow castShadow />
      {/* brass nosing under the stone edge */}
      <mesh position={[cx, -0.112, depth / 2 - 0.01]} material={b.brass}>
        <boxGeometry args={[L - 0.02, 0.024, 0.028]} />
      </mesh>
      {/* body and fluted walnut front */}
      <mesh position={[cx, -0.72, -0.06]} material={b.body} receiveShadow>
        <boxGeometry args={[L - 0.06, 1.2, depth - 0.16]} />
      </mesh>
      <Repeat positions={slats} material={b.walnut}>
        <boxGeometry args={[0.05, 1.12, 0.04]} />
      </Repeat>
      <mesh position={[cx, -1.31, depth / 2 - 0.09]} material={m.brushed}>
        <boxGeometry args={[L, 0.1, 0.04]} />
      </mesh>
    </group>
  );
}

/* ───────────── back bar: wall, shelf, warm strip light, cups and jars ───────────── */
export function BackBar({ m, b, from, to, beanGeo }: { m: Mats; b: BarMats; from: number; to: number; beanGeo: THREE.BufferGeometry }) {
  const cx = (from + to) / 2;
  const L = to - from - 0.6;
  const cups = useMemo(() => Array.from({ length: 9 }, (_, i) => from + 0.9 + i * 0.36), [from]);
  // the LED strip's glow on the wall: bright under the shelf, falling off downward and at the ends
  const wash = useMemo(() => {
    const c = document.createElement("canvas");
    c.width = 256;
    c.height = 128;
    const g = c.getContext("2d")!;
    const v = g.createLinearGradient(0, 0, 0, 128);
    v.addColorStop(0, "rgba(255,206,150,1)");
    v.addColorStop(0.12, "rgba(255,196,140,.55)");
    v.addColorStop(0.5, "rgba(255,180,120,.14)");
    v.addColorStop(1, "rgba(255,170,110,0)");
    g.fillStyle = v;
    g.fillRect(0, 0, 256, 128);
    g.globalCompositeOperation = "destination-in";
    const h = g.createLinearGradient(0, 0, 256, 0);
    h.addColorStop(0, "rgba(0,0,0,0)");
    h.addColorStop(0.08, "rgba(0,0,0,1)");
    h.addColorStop(0.92, "rgba(0,0,0,1)");
    h.addColorStop(1, "rgba(0,0,0,0)");
    g.fillStyle = h;
    g.fillRect(0, 0, 256, 128);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }, []);
  return (
    <group>
      <mesh position={[cx, 2.2, -1.85]} material={b.wall} receiveShadow>
        <planeGeometry args={[40, 14]} />
      </mesh>
      <mesh position={[cx, 2.1 - 0.75, -1.845]} renderOrder={1} userData={{ noShadow: true }}>
        <planeGeometry args={[L + 0.4, 1.5]} />
        <meshBasicMaterial map={wash} transparent opacity={0.32} blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} />
      </mesh>
      {/* thin brass rail along the wall */}
      <mesh position={[cx, 1.05, -1.8]} rotation={[0, 0, Math.PI / 2]} material={b.brass}>
        <cylinderGeometry args={[0.014, 0.014, L, 12]} />
      </mesh>
      <mesh position={[cx, 2.15, -1.58]} material={m.brushed} castShadow receiveShadow>
        <boxGeometry args={[L, 0.05, 0.44]} />
      </mesh>
      {/* warm LED strip under the shelf */}
      <mesh position={[cx, 2.122, -1.42]} rotation={[Math.PI / 2, 0, 0]} material={b.warmLed}>
        <planeGeometry args={[L - 0.2, 0.018]} />
      </mesh>
      {cups.map((x, i) => (
        <Cup key={x} m={m} position={[x, 2.175, -1.6 + (i % 2) * 0.06]} rotation={[0, i * 0.9, 0]} scale={1.05} />
      ))}
      <BeanJar m={m} b={b} beanGeo={beanGeo} position={[from + 4.6, 2.175, -1.6]} scale={0.8} />
      <BeanJar m={m} b={b} beanGeo={beanGeo} position={[from + 5.05, 2.175, -1.58]} scale={0.8} />
      <BeanJar m={m} b={b} beanGeo={beanGeo} position={[from + 5.5, 2.175, -1.6]} scale={0.8} />
      {/* a trailing plant softens the far end */}
      <group position={[to - 1.1, 2.175, -1.6]}>
        <mesh material={m.ceramic} castShadow>
          <cylinderGeometry args={[0.13, 0.1, 0.22, 32]} />
        </mesh>
        {Array.from({ length: 9 }, (_, i) => (
          <mesh key={i} position={[Math.sin(i * 2.4) * 0.12, 0.12 - (i % 3) * 0.12, Math.cos(i * 2.4) * 0.08 + 0.06]} rotation={[0.3 * i, i, 0.6]} material={b.green}>
            <sphereGeometry args={[0.07, 10, 8]} />
          </mesh>
        ))}
      </group>
    </group>
  );
}

/* ───────────── bean jar ───────────── */
export function BeanJar({ m, b, beanGeo, ...props }: { m: Mats; b: BarMats; beanGeo: THREE.BufferGeometry } & React.ComponentProps<"group">) {
  const jar = useMemo(() => shell([[0.16, 0], [0.17, 0.02], [0.17, 0.44], [0.16, 0.46]], 0.01), []);
  const top = useMemo(() => pile(26, 0.14, 0.36, 0.04, 3, 0.024), []);
  return (
    <group {...props}>
      <mesh position={[0, 0.2, 0]} material={m.beanFill}>
        <cylinderGeometry args={[0.152, 0.152, 0.36, 32]} />
      </mesh>
      <Beans geo={beanGeo} mat={m.beanTinted} items={top} />
      <mesh geometry={jar} material={m.glass} renderOrder={2} />
      <mesh position={[0, 0.49, 0]} material={b.walnut} castShadow>
        <cylinderGeometry args={[0.175, 0.175, 0.06, 40]} />
      </mesh>
    </group>
  );
}

/* ───────────── bowl of beans ───────────── */
export function BeanBowl({ m, beanGeo, ...props }: { m: Mats; beanGeo: THREE.BufferGeometry } & React.ComponentProps<"group">) {
  const bowl = useMemo(() => shell([[0.1, 0], [0.16, 0.01], [0.24, 0.06], [0.27, 0.12], [0.272, 0.13]], 0.012, 64), []);
  const beans = useMemo(() => pile(80, 0.23, 0.07, 0.08, 5, 0.03), []);
  return (
    <group {...props}>
      <mesh geometry={bowl} material={m.ceramic} castShadow receiveShadow />
      <Beans geo={beanGeo} mat={m.beanTinted} items={beans} />
    </group>
  );
}

/* ───────────── milk pitcher ───────────── */
export function Pitcher({ m, ...props }: { m: Mats } & React.ComponentProps<"group">) {
  const body = useMemo(() => shell([[0.07, 0], [0.09, 0.01], [0.1, 0.1], [0.096, 0.2], [0.085, 0.29], [0.088, 0.3]], 0.006, 64), []);
  return (
    <group {...props}>
      <mesh geometry={body} material={m.chrome} castShadow receiveShadow />
      <mesh position={[0, 0.005, 0]} rotation={[-Math.PI / 2, 0, 0]} material={m.chrome}>
        <circleGeometry args={[0.088, 40]} />
      </mesh>
      {/* handle */}
      <mesh position={[-0.105, 0.17, 0]} rotation={[0, 0, Math.PI / 2]} material={m.chrome}>
        <torusGeometry args={[0.065, 0.01, 10, 32, Math.PI]} />
      </mesh>
      {/* spout lip */}
      <mesh position={[0.09, 0.297, 0]} rotation={[0, 0, -0.5]} material={m.chrome}>
        <boxGeometry args={[0.04, 0.006, 0.05]} />
      </mesh>
    </group>
  );
}

/* ───────────── tamper on a rubber mat ───────────── */
export function Tamper({ m, b, ...props }: { m: Mats; b: BarMats } & React.ComponentProps<"group">) {
  const handle = useMemo(() => lathe([[0, 0], [0.028, 0], [0.026, 0.03], [0.045, 0.09], [0.042, 0.13], [0.025, 0.155], [0, 0.16]], 40), []);
  return (
    <group {...props}>
      <RoundedBox args={[0.42, 0.025, 0.3]} radius={0.01} position={[0, 0.0125, 0]} material={m.rubber} receiveShadow />
      <group position={[0.02, 0.025, 0]}>
        <mesh position={[0, 0.02, 0]} material={m.chrome} castShadow>
          <cylinderGeometry args={[0.088, 0.088, 0.04, 48]} />
        </mesh>
        <mesh geometry={handle} position={[0, 0.04, 0]} material={b.walnut} castShadow />
      </group>
    </group>
  );
}

/* ───────────── knock box ───────────── */
export function KnockBox({ m, ...props }: { m: Mats } & React.ComponentProps<"group">) {
  return (
    <group {...props}>
      <RoundedBox args={[0.34, 0.26, 0.3]} radius={0.04} smoothness={4} position={[0, 0.13, 0]} material={m.gloss} castShadow receiveShadow />
      <mesh position={[0, 0.235, 0]} rotation={[0, 0, Math.PI / 2]} material={m.rubber}>
        <cylinderGeometry args={[0.022, 0.022, 0.31, 16]} />
      </mesh>
      <mesh position={[0, 0.262, 0]} rotation={[-Math.PI / 2, 0, 0]} material={m.beanFill}>
        <planeGeometry args={[0.28, 0.24]} />
      </mesh>
    </group>
  );
}

/* ───────────── espresso shot glass ───────────── */
export function ShotGlass({ m, b, ...props }: { m: Mats; b: BarMats } & React.ComponentProps<"group">) {
  const glass = useMemo(() => shell([[0.045, 0], [0.05, 0.005], [0.055, 0.11]], 0.004, 40), []);
  return (
    <group {...props}>
      <mesh position={[0, 0.035, 0]} material={b.espresso}>
        <cylinderGeometry args={[0.046, 0.044, 0.06, 32]} />
      </mesh>
      <mesh position={[0, 0.072, 0]} material={b.crema}>
        <cylinderGeometry args={[0.048, 0.047, 0.014, 32]} />
      </mesh>
      <mesh geometry={glass} material={m.glass} renderOrder={2} />
    </group>
  );
}

/* ───────────── beans tumbling in a turning drum (seen through the door glass) ───────────── */
function Tumble({ geo, mat, n = 34, still = 14 }: { geo: THREE.BufferGeometry; mat: THREE.Material; n?: number; still?: number }) {
  const ref = useRef<THREE.InstancedMesh>(null);
  const seeds = useMemo(() => {
    let s = 4242;
    const r = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
    return Array.from({ length: n + still }, (_, i) => ({ r: 0.07 + r() * 0.105, p: r(), z: 0.007 + r() * 0.012, sp: 0.85 + r() * 0.3, rot: r() * 6, moving: i < n, a: -2.3 + r() * 1.6 }));
  }, [n, still]);
  const o = useMemo(() => new THREE.Object3D(), []);
  const place = (t: number) => {
    const m = ref.current;
    if (!m) return;
    const D = THREE.MathUtils.degToRad;
    seeds.forEach((k, i) => {
      let x: number, y: number;
      if (!k.moving) {
        x = Math.cos(k.a) * (k.r + 0.02);
        y = Math.sin(k.a) * (k.r + 0.02);
      } else {
        // carried up the turning wall, then dropped back to the bed
        const u = (t * 0.32 * k.sp + k.p) % 1;
        const a0 = D(-115);
        const a1 = D(15);
        if (u < 0.72) {
          const th = a0 + (u / 0.72) * (a1 - a0);
          x = Math.cos(th) * k.r;
          y = Math.sin(th) * k.r;
        } else {
          const f = (u - 0.72) / 0.28;
          x = THREE.MathUtils.lerp(Math.cos(a1) * k.r, Math.cos(a0) * k.r, f);
          y = THREE.MathUtils.lerp(Math.sin(a1) * k.r, Math.sin(a0) * k.r, f * f);
        }
      }
      o.position.set(x, y, k.z);
      o.rotation.set(k.rot + t * (k.moving ? 3 : 0), k.rot * 2, t * (k.moving ? 2 : 0));
      o.scale.setScalar(0.022);
      o.updateMatrix();
      m.setMatrixAt(i, o.matrix);
    });
    m.instanceMatrix.needsUpdate = true;
  };
  useLayoutEffect(() => {
    const m = ref.current;
    if (!m) return;
    const a = new THREE.Color("#3a1f0e");
    const b = new THREE.Color("#7a4a26");
    const c = new THREE.Color();
    seeds.forEach((_, i) => m.setColorAt(i, c.copy(a).lerp(b, (Math.sin(i * 7.31) * 0.5 + 0.5) * 0.9)));
    if (m.instanceColor) m.instanceColor.needsUpdate = true;
    place(0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [seeds]);
  useFrame((state) => {
    if (!bar.reduced) place(state.clock.elapsedTime);
  });
  return <instancedMesh ref={ref} args={[geo, mat, seeds.length]} frustumCulled={false} userData={{ noShadow: true }} />;
}

/* ───────────── drum roaster with cooling tray ───────────── */
export function Roaster({ m, b, beanGeo, ...props }: { m: Mats; b: BarMats; beanGeo: THREE.BufferGeometry } & React.ComponentProps<"group">) {
  const arm = useRef<THREE.Group>(null);
  const hopper = useMemo(() => shell([[0.06, 0], [0.08, 0.05], [0.22, 0.28], [0.235, 0.32]], 0.008), []);
  const tray = useMemo(
    () =>
      lathe(
        [
          [0, 0.012],
          [0.36, 0.012],
          [0.38, 0.02],
          [0.385, 0.1],
          [0.37, 0.1],
          [0.362, 0.032],
          [0, 0.032],
        ],
        72,
      ),
    [],
  );
  const trayBeans = useMemo(() => pile(130, 0.33, 0.035, 0.035, 9, 0.028), []);
  const drum = useMemo(() => new THREE.MeshStandardMaterial({ color: "#2a1408", emissive: "#7a3810", emissiveIntensity: 0.28, roughness: 0.85 }), []);
  const hopperBeans = useMemo(() => pile(30, 0.18, 0.2, 0.05, 11, 0.026), []);
  const screen = useMemo(() => {
    const c = document.createElement("canvas");
    c.width = 256;
    c.height = 160;
    const g = c.getContext("2d")!;
    g.fillStyle = "#05070a";
    g.fillRect(0, 0, 256, 160);
    g.textAlign = "center";
    g.fillStyle = "#ffb35c";
    g.font = "600 54px monospace";
    g.fillText("205°", 128, 72);
    g.fillStyle = "#cfe6f7";
    g.font = "500 20px monospace";
    g.fillText("ROR 9.4 · 07:42", 128, 120);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }, []);
  useFrame((_, dt) => {
    if (arm.current && !bar.reduced) arm.current.rotation.y += Math.min(dt, 0.1) * 0.6; // the cooling arm sweeps the beans
  });
  return (
    <group {...props}>
      {[-0.4, 0.4].flatMap((x) =>
        [-0.32, 0.32].map((z) => (
          <mesh key={x + ":" + z} position={[x, 0.03, z]} material={m.rubber}>
            <cylinderGeometry args={[0.04, 0.045, 0.06, 16]} />
          </mesh>
        )),
      )}
      <RoundedBox args={[0.95, 0.72, 0.8]} radius={0.06} smoothness={6} position={[0, 0.42, 0]} material={m.lacquer} castShadow receiveShadow />
      {/* drum door: chrome bezel, glass, beans tumbling in the warm drum behind */}
      <group position={[-0.13, 0.46, 0.402]}>
        <mesh material={m.chrome}>
          <torusGeometry args={[0.2, 0.026, 16, 72]} />
        </mesh>
        <mesh position={[0, 0, 0.001]} material={drum}>
          <circleGeometry args={[0.2, 48]} />
        </mesh>
        <Tumble geo={beanGeo} mat={m.beanTinted} />
        <mesh position={[0, 0, 0.03]} material={m.glass}>
          <circleGeometry args={[0.2, 48]} />
        </mesh>
        <mesh position={[0.24, 0, 0.02]} rotation={[0, 0, Math.PI / 2]} material={m.chrome}>
          <cylinderGeometry args={[0.018, 0.018, 0.12, 16]} />
        </mesh>
      </group>
      {/* control panel */}
      <mesh position={[0.3, 0.6, 0.402]}>
        <planeGeometry args={[0.22, 0.14]} />
        <meshStandardMaterial map={screen} emissive="#ffffff" emissiveMap={screen} emissiveIntensity={0.9} />
      </mesh>
      {[0.22, 0.38].map((x) => (
        <mesh key={x} position={[x, 0.38, 0.41]} rotation={[Math.PI / 2, 0, 0]} material={m.chrome}>
          <cylinderGeometry args={[0.035, 0.035, 0.03, 24]} />
        </mesh>
      ))}
      {/* hopper and chimney */}
      <group position={[-0.13, 0.78, 0.02]}>
        <mesh geometry={hopper} material={m.brushed} castShadow />
        <Beans geo={beanGeo} mat={m.beanTinted} items={hopperBeans} />
      </group>
      <mesh position={[0.32, 1.05, -0.24]} material={m.brushed} castShadow>
        <cylinderGeometry args={[0.07, 0.07, 0.6, 24]} />
      </mesh>
      <mesh position={[0.32, 1.37, -0.24]} material={m.darkSteel}>
        <cylinderGeometry args={[0.1, 0.08, 0.05, 24]} />
      </mesh>
      {/* chute into the cooling tray */}
      <mesh position={[-0.5, 0.28, 0.34]} rotation={[0.5, 0, 0.55]} material={m.brushed}>
        <boxGeometry args={[0.14, 0.26, 0.06]} />
      </mesh>
      <group position={[-0.78, 0, 0.6]}>
        <mesh geometry={tray} material={m.brushed} castShadow receiveShadow />
        <Beans geo={beanGeo} mat={m.beanTinted} items={trayBeans} />
        <group ref={arm} position={[0, 0.07, 0]} userData={{ noShadow: true }}>
          <mesh material={m.chrome}>
            <boxGeometry args={[0.66, 0.012, 0.025]} />
          </mesh>
          <mesh material={m.chrome}>
            <cylinderGeometry args={[0.03, 0.03, 0.04, 16]} />
          </mesh>
        </group>
      </group>
    </group>
  );
}
