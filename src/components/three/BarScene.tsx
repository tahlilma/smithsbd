"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Environment, PerformanceMonitor } from "@react-three/drei";
import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { Bottle, Cup, EspressoMachine, Grinder, makeBeanGeometry, useMaterials } from "./models";
import { BackBar, BeanBowl, Beans, Counter, KnockBox, Pitcher, Roaster, ShotGlass, Tamper, useBarMaterials } from "./bar-models";
import { bar, BAR_STAGES } from "./state";

/*
 * One continuous café bar at night. The camera walks the counter as the page scrolls:
 * 0 establishing shot · 1 espresso · 2 grinding · 3 roasting & beans · 4 flavours · 5 tools · 6 pull back.
 * Nothing here is branded — the copy on top names the makers Smith's brings in for each station.
 */

const NIGHT = "#070c16";
const STATION_X = [0, 2.2, 4.3, 6.65, 8.5]; // machine, grinder, roaster, syrups, tools
const COUNTER = { from: -1.9, to: 9.7 };
const GRINDER = { p: [2.2, 0, -0.2] as const, s: 0.92 };

type Key = { pos: [number, number, number]; look: [number, number, number] };
// wide screens: the object sits on the side opposite the copy (copy alternates right / left)
const WIDE: Key[] = [
  { pos: [3.7, 3.1, 12.6], look: [3.7, 1.5, 0] },
  { pos: [2.2, 1.55, 5.3], look: [1.3, 0.8, -0.25] },
  { pos: [0.85, 1.6, 4.1], look: [1.5, 1.0, -0.2] },
  { pos: [5.6, 1.6, 3.6], look: [5.0, 0.55, 0.1] },
  { pos: [5.5, 1.2, 3.0], look: [5.95, 0.55, -0.4] },
  { pos: [9.55, 1.15, 2.75], look: [9.1, 0.35, 0.1] },
  { pos: [3.9, 6.4, 8.6], look: [3.9, 0.0, -0.3] },
];
// phones: the object is centred in the upper half, the copy panel sits below
const NARROW: Key[] = [
  { pos: [1.2, 2.3, 7.4], look: [1.2, 1.45, 0] },
  { pos: [0, 1.9, 5.6], look: [0, 0.3, -0.25] },
  { pos: [2.2, 2.2, 5.6], look: [2.2, 0.6, -0.2] },
  { pos: [4.5, 2.0, 5.0], look: [4.5, 0.15, 0.1] },
  { pos: [6.65, 1.6, 4.6], look: [6.65, 0.1, -0.4] },
  { pos: [8.5, 1.5, 4.2], look: [8.5, 0.0, 0.1] },
  { pos: [3.9, 8.5, 12.5], look: [3.9, -0.8, -0.3] },
];

const ease = (t: number) => t * t * (3 - 2 * t);

function CameraRig() {
  const { camera, size } = useThree();
  const narrow = size.width / size.height < 0.9;
  const curves = useMemo(() => {
    const keys = narrow ? NARROW : WIDE;
    return {
      pos: new THREE.CatmullRomCurve3(keys.map((k) => new THREE.Vector3(...k.pos)), false, "centripetal"),
      look: new THREE.CatmullRomCurve3(keys.map((k) => new THREE.Vector3(...k.look)), false, "centripetal"),
    };
  }, [narrow]);
  const smooth = useRef(0);
  const look = useRef(new THREE.Vector3(3.7, 1.5, 0));
  const P = useMemo(() => new THREE.Vector3(), []);
  const L = useMemo(() => new THREE.Vector3(), []);
  const right = useMemo(() => new THREE.Vector3(), []);
  const first = useRef(true);

  useEffect(() => {
    const cam = camera as THREE.PerspectiveCamera;
    cam.fov = narrow ? 50 : 34;
    cam.near = 0.1;
    cam.far = 60;
    cam.updateProjectionMatrix();
  }, [narrow, camera]);

  useFrame((state, dt) => {
    smooth.current = THREE.MathUtils.damp(smooth.current, bar.stage, 4.5, dt);
    const s = THREE.MathUtils.clamp(smooth.current, 0, BAR_STAGES - 1);
    // dwell at each station: the camera settles while its copy is on screen, then travels
    const i = Math.min(Math.floor(s), BAR_STAGES - 2);
    const f = ease(THREE.MathUtils.clamp((s - i - 0.12) / 0.76, 0, 1));
    const u = (i + f) / (BAR_STAGES - 1);
    curves.pos.getPoint(u, P);
    curves.look.getPoint(u, L);
    // hand-held breathing + a little pointer parallax
    const t = bar.reduced ? 0 : state.clock.elapsedTime;
    right.set(1, 0, 0).applyQuaternion(camera.quaternion);
    P.addScaledVector(right, bar.pointerX * 0.12 + Math.sin(t * 0.21) * 0.025);
    P.y += -bar.pointerY * 0.06 + Math.sin(t * 0.17) * 0.02;
    if (first.current) {
      camera.position.copy(P);
      look.current.copy(L);
      first.current = false;
    }
    const k = 1 - Math.exp(-dt * 6);
    camera.position.lerp(P, k);
    look.current.lerp(L, k);
    camera.lookAt(look.current);
  });
  return null;
}

/** A warm pool of light over a station; it brightens as the camera arrives. */
function StationLight({ x, index, mobile }: { x: number; index: number; mobile: boolean }) {
  const light = useRef<THREE.SpotLight>(null);
  const level = useRef(20);
  // lights come on one after another down the counter once the bar opens, with a short warm-up flicker
  const clock = useRef(-0.35 - index * 0.24);
  const target = useMemo(() => {
    const o = new THREE.Object3D();
    o.position.set(x, 0.2, -0.25);
    return o;
  }, [x]);
  useFrame((_, dt) => {
    const l = light.current;
    if (!l) return;
    const s = bar.stage;
    const here = THREE.MathUtils.clamp(1 - Math.abs(s - (index + 1)) * 1.2, 0, 1);
    const wide = THREE.MathUtils.clamp(1 - s, 0, 1) + THREE.MathUtils.clamp(s - (BAR_STAGES - 2), 0, 1);
    // the station you're looking at takes the light; the rest of the room drops back
    level.current = THREE.MathUtils.damp(level.current, 5 + 63 * here + 32 * wide, 3, Math.min(dt, 0.1));
    if (bar.open && clock.current < 2) clock.current += Math.min(dt, 0.05);
    const t = clock.current;
    const on = bar.reduced ? (bar.open ? 1 : 0) : t <= 0 ? 0 : t < 0.18 ? (Math.sin(t * 70) > 0 ? 0.55 : 0.08) : ease(Math.min(1, (t - 0.18) / 0.7));
    l.intensity = level.current * on;
    beam.uniforms.uOpacity.value = on * (0.5 + 0.5 * Math.min(1, level.current / 40));
  });
  // a faint shaft of light through the room's haze, apex at the lamp, fading toward the counter
  const SRC = useMemo(() => new THREE.Vector3(x + 0.3, 4.8, 1.6), [x]);
  const beamPose = useMemo(() => {
    const d = new THREE.Vector3(x, 0.2, -0.25).sub(SRC);
    const len = d.length();
    const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize().negate());
    return { len, q, mid: SRC.clone().addScaledVector(d, 0.5) };
  }, [x, SRC]);
  const beam = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: { uOpacity: { value: 0 }, uColor: { value: new THREE.Color("#ffd6a6") } },
        vertexShader: /* glsl */ `
          varying vec2 vUv; varying vec3 vN; varying vec3 vV;
          void main() {
            vUv = uv;
            vec4 mv = modelViewMatrix * vec4(position, 1.0);
            vN = normalize(normalMatrix * normal);
            vV = normalize(-mv.xyz);
            gl_Position = projectionMatrix * mv;
          }`,
        fragmentShader: /* glsl */ `
          uniform float uOpacity; uniform vec3 uColor;
          varying vec2 vUv; varying vec3 vN; varying vec3 vV;
          void main() {
            float edge = pow(abs(dot(vN, vV)), 2.2);           // soft sides, dense core
            float along = (1.0 - smoothstep(0.82, 1.0, vUv.y)) * pow(vUv.y, 0.8); // no hard apex, fades toward the counter
            gl_FragColor = vec4(uColor * edge * along * uOpacity * 0.5, 1.0);
          }`,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        toneMapped: false,
      }),
    [],
  );
  return (
    <>
      <primitive object={target} />
      <mesh position={beamPose.mid} quaternion={beamPose.q} material={beam} renderOrder={5} userData={{ noShadow: true }}>
        <coneGeometry args={[1.15, beamPose.len, 48, 1, true]} />
      </mesh>
      <spotLight
        ref={light}
        position={SRC}
        target={target}
        angle={0.5}
        penumbra={0.85}
        decay={2}
        intensity={24}
        color="#ffe2bf"
        castShadow
        shadow-mapSize={[mobile ? 512 : 1024, mobile ? 512 : 1024]}
        shadow-bias={-0.0004}
        shadow-normalBias={0.025}
        shadow-camera-near={1}
        shadow-camera-far={12}
      />
    </>
  );
}

/** The set is static, so shadows are rendered for a few frames and then frozen. */
function FreezeShadows() {
  const { gl } = useThree();
  const frames = useRef(0);
  useEffect(() => {
    gl.shadowMap.autoUpdate = true;
    return () => {
      gl.shadowMap.autoUpdate = true;
    };
  }, [gl]);
  useFrame(() => {
    if (frames.current++ === 12) gl.shadowMap.autoUpdate = false;
  });
  return null;
}

function scatter(n: number, x0: number, x1: number, z0: number, z1: number, seed: number) {
  let s = seed * 104729;
  const r = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
  return Array.from({ length: n }, () => [x0 + r() * (x1 - x0), 0.012, z0 + r() * (z1 - z0), Math.PI / 2 + (r() - 0.5) * 0.4, r() * 6, (r() - 0.5) * 0.4, 0.028 * (0.85 + r() * 0.3)] as [number, number, number, number, number, number, number]);
}

function BarSet({ mobile }: { mobile: boolean }) {
  const m = useMaterials();
  const b = useBarMaterials();
  const beanGeo = useMemo(() => makeBeanGeometry(), []);
  const scattered = useMemo(() => [...scatter(14, 2.6, 3.4, 0.35, 0.95, 1), ...scatter(18, 3.2, 4.0, 0.7, 1.0, 2), ...scatter(10, 5.4, 5.9, 0.75, 1.0, 3)], []);
  const flavours: [string, string][] = [
    ["#b3122e", "Raspberry"],
    ["#a8601e", "Caramel"],
    ["#e8c35a", "Mango"],
    ["#e8d9a0", "Lychee"],
    ["#f1e6cf", "Vanilla"],
  ];
  return (
    <>
      <color attach="background" args={[NIGHT]} />
      <fog attach="fog" args={[NIGHT, 10, 26]} />
      {/* CC0 studio HDRI (Poly Haven "studio_small_09") for reflections only; the mood comes from the spots */}
      <Environment files="/hdri/studio.hdr" environmentIntensity={0.34} />
      <hemisphereLight args={["#2b3e5f", "#0b0c0f", 0.4]} />
      <directionalLight position={[-6, 3, -2]} intensity={0.7} color="#8fb7e6" />
      {STATION_X.map((x, i) => (
        <StationLight key={x} x={x} index={i} mobile={mobile} />
      ))}
      <FreezeShadows />

      <Counter m={m} b={b} from={COUNTER.from} to={COUNTER.to} />
      <BackBar m={m} b={b} from={COUNTER.from} to={COUNTER.to} beanGeo={beanGeo} />

      {/* 1 · espresso */}
      <EspressoMachine m={m} position={[0, 0, -0.25]} />
      <Pitcher m={m} position={[1.42, 0, 0.62]} rotation={[0, 0.5, 0]} />
      {/* 2 · grinding */}
      <Grinder m={m} beanGeo={beanGeo} position={GRINDER.p} rotation={[0, -0.22, 0]} scale={GRINDER.s} />
      <KnockBox m={m} position={[3.0, 0, 0.55]} rotation={[0, 0.25, 0]} />
      {/* 3 · roasting & beans */}
      <Roaster m={m} b={b} beanGeo={beanGeo} position={[4.75, 0, -0.42]} rotation={[0, -0.12, 0]} scale={1.12} />
      <BeanBowl m={m} beanGeo={beanGeo} position={[5.55, 0, 0.5]} />
      <Cup m={m} position={[5.6, 0, -0.05]} rotation={[0, 2.2, 0]} scale={1.15} />
      <Beans geo={beanGeo} mat={m.beanTinted} items={scattered} />
      {/* 4 · flavours */}
      {flavours.map(([liquid, name], i) => (
        <Bottle key={name} m={m} liquid={liquid} name={name} sub="FLAVOURED SYRUP" position={[6.05 + i * 0.32, 0, -0.5 + (i % 2) * 0.12]} rotation={[0, -0.25 + i * 0.12, 0]} scale={0.68} />
      ))}
      {/* 5 · tools */}
      <Pitcher m={m} position={[8.0, 0, 0.35]} rotation={[0, 2.4, 0]} scale={1.05} />
      <Pitcher m={m} position={[8.25, 0, -0.15]} rotation={[0, 0.8, 0]} scale={0.85} />
      <Tamper m={m} b={b} position={[8.75, 0, 0.45]} rotation={[0, -0.3, 0]} />
      <ShotGlass m={m} b={b} position={[9.05, 0, 0.05]} />
      <ShotGlass m={m} b={b} position={[9.2, 0, 0.25]} />
      <Cup m={m} position={[8.55, 0, -0.45]} rotation={[0, 0.6, 0]} scale={1.1} />

      <CameraRig />
    </>
  );
}

/** Marks every opaque, static mesh as a shadow caster/receiver once the set is built (moving parts opt out: their shadows are frozen). */
function ShadowFlags() {
  const { scene } = useThree();
  useEffect(() => {
    const walk = (o: THREE.Object3D) => {
      if (o.userData.noShadow) return;
      const mesh = o as THREE.Mesh;
      const mat = mesh.material as THREE.Material | undefined;
      if (mesh.isMesh && mat && !mat.transparent) {
        mesh.castShadow = true;
        mesh.receiveShadow = true;
      }
      o.children.forEach(walk);
    };
    walk(scene);
  }, [scene]);
  return null;
}

/**
 * active=false (scrolled past the bar) stops the render loop.
 * PerformanceMonitor drops the pixel ratio when the device can't hold the frame rate.
 */
export default function BarCanvas({ onReady, active = true }: { onReady?: () => void; active?: boolean }) {
  const [mobile] = useState(() => typeof window !== "undefined" && window.innerWidth < 768);
  const max = mobile ? 1.25 : 1.6;
  const [dpr, setDpr] = useState(max);
  return (
    <Canvas
      shadows
      dpr={dpr}
      frameloop={active ? "always" : "never"}
      gl={{ antialias: !mobile, powerPreference: "high-performance", stencil: false }}
      camera={{ position: [3.7, 3.1, 12.6], fov: 34 }}
      onCreated={({ gl }) => {
        gl.toneMapping = THREE.ACESFilmicToneMapping;
        gl.toneMappingExposure = 1.08;
        requestAnimationFrame(() => onReady?.());
      }}
      aria-hidden="true"
    >
      <PerformanceMonitor onDecline={() => setDpr(1)} onIncline={() => setDpr(max)} flipflops={3} onFallback={() => setDpr(1)} />
      <Suspense fallback={null}>
        <BarSet mobile={mobile} />
        <ShadowFlags />
      </Suspense>
    </Canvas>
  );
}
