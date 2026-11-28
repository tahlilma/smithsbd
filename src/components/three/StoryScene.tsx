"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Environment, PerformanceMonitor } from "@react-three/drei";
import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { BlobShadow, Bottle, Cup, EspressoMachine, GRINDER_MOUTH, Grinder, makeBeanGeometry, useMaterials } from "./models";
import { story, STAGES, type HeroModel } from "./state";

type Pose = { p: [number, number, number]; r: [number, number, number]; s: number };
const OFF_L: Pose = { p: [-6, -0.4, -1.5], r: [0, 1.2, 0], s: 0.8 };
const OFF_R: Pose = { p: [6, -0.4, -1.5], r: [0, -1.2, 0], s: 0.8 };
const OFF_D: Pose = { p: [0.8, -4.5, 0], r: [0, 0.6, 0], s: 0.8 };
const OFF_DL: Pose = { p: [-0.8, -4.5, 0], r: [0, -0.6, 0], s: 0.8 };

// one pose per stage, per object (0 brand hero · 1 machines · 2 grinders · 3 beans · 4 flavours).
// Stage 0 is handled by HERO below: whichever object stands in for the active brand takes the hero spot.
const POSES: Record<"machine" | "grinder" | "cup" | "bottles", Pose[]> = {
  // objects stay on one side while their copy sits on the other, so nothing crosses the text
  machine: [
    OFF_R,
    { p: [1.15, -0.66, 0.35], r: [0.05, -0.2, 0], s: 1.08 },
    OFF_R,
    OFF_R,
    OFF_R,
  ],
  grinder: [OFF_L, OFF_L, { p: [-1.25, -0.95, 0.4], r: [0.05, 0.5, 0], s: 1.12 }, OFF_L, OFF_L],
  cup: [OFF_D, OFF_D, OFF_D, { p: [1.15, -0.25, 1.2], r: [0.35, -0.4, 0], s: 4.2 }, OFF_D],
  bottles: [OFF_DL, OFF_DL, OFF_DL, OFF_DL, { p: [-1.2, -0.85, 0.2], r: [0, 0.35, 0], s: 1 }],
};

/** The hero spot (right of the brand copy) for each object that can represent a brand. */
const HERO: Record<HeroModel, Pose> = {
  machine: { p: [1.25, -0.5, 0], r: [0.06, -0.5, 0], s: 0.94 },
  grinder: { p: [1.35, -0.78, 0.3], r: [0.05, -0.55, 0], s: 0.98 },
  bottles: { p: [1.3, -0.85, 0.25], r: [0, -0.35, 0], s: 1.05 },
};
const MODEL_OF: Record<keyof typeof POSES, HeroModel | null> = { machine: "machine", grinder: "grinder", bottles: "bottles", cup: null };
const SMITHS_BLUE = new THREE.Color("#0a4a94");

const ease = (t: number) => t * t * (3 - 2 * t);
const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);
// phones: centre the on-stage poses but leave off-stage ones off-screen
const squash = (x: number, narrow: boolean) => (narrow && Math.abs(x) < 4 ? x * 0.15 : x);

function sample(poses: Pose[], stage: number, narrow = false) {
  const i = Math.min(Math.floor(stage), poses.length - 2);
  const t = ease(THREE.MathUtils.clamp(stage - i, 0, 1));
  const a = poses[i];
  const b = poses[i + 1];
  return {
    p: new THREE.Vector3(squash(a.p[0], narrow), a.p[1], a.p[2]).lerp(new THREE.Vector3(squash(b.p[0], narrow), b.p[1], b.p[2]), t),
    r: [THREE.MathUtils.lerp(a.r[0], b.r[0], t), THREE.MathUtils.lerp(a.r[1], b.r[1], t), THREE.MathUtils.lerp(a.r[2], b.r[2], t)] as const,
    s: THREE.MathUtils.lerp(a.s, b.s, t),
  };
}
/** Where an object stands at a given (whole) stage. */
const at = (which: keyof typeof POSES, stage: number, narrow: boolean) => {
  const pose = POSES[which][stage];
  return { p: new THREE.Vector3(squash(pose.p[0], narrow), pose.p[1], pose.p[2]), s: pose.s };
};

function useNarrow() {
  const { size } = useThree();
  return size.width / size.height < 0.9;
}

function Rig({ children }: { children: React.ReactNode }) {
  const { size, camera } = useThree();
  const aspect = size.width / size.height;
  const narrow = aspect < 0.9;
  // narrower desktop windows: shrink the whole set so objects never run under the copy
  const fit = narrow ? 0.56 : THREE.MathUtils.clamp(aspect / 1.75, 0.66, 1);
  useEffect(() => {
    const cam = camera as THREE.PerspectiveCamera;
    cam.fov = narrow ? 46 : 30;
    cam.position.set(0, narrow ? 1.1 : 0.9, narrow ? 7.6 : 7);
    cam.lookAt(0, narrow ? 0.4 : 0.15, 0);
    cam.updateProjectionMatrix();
  }, [narrow, camera]);
  const g = useRef<THREE.Group>(null);
  useFrame((_, dt) => {
    if (!g.current) return;
    // phones: the hero machine sits low under the headline; later objects sit high above the chapter panel
    if (narrow) g.current.position.y = THREE.MathUtils.damp(g.current.position.y, THREE.MathUtils.lerp(-1.5, 1.45, THREE.MathUtils.clamp(story.stage, 0, 1)), 4, dt);
    g.current.rotation.y = THREE.MathUtils.damp(g.current.rotation.y, story.pointerX * 0.1, 3, dt);
    g.current.rotation.x = THREE.MathUtils.damp(g.current.rotation.x, story.pointerY * 0.035, 3, dt);
  });
  return (
    <group ref={g} scale={fit}>
      {children}
    </group>
  );
}

function Animated({ which, children }: { which: keyof typeof POSES; children: React.ReactNode }) {
  const ref = useRef<THREE.Group>(null);
  const smooth = useRef(0);
  const presence = useRef(which === "machine" ? 1 : 0);
  const narrow = useNarrow();
  const heroP = useMemo(() => new THREE.Vector3(), []);
  const below = useMemo(() => new THREE.Vector3(), []);
  useFrame((state, dt) => {
    const o = ref.current;
    if (!o) return;
    smooth.current = THREE.MathUtils.damp(smooth.current, story.stage, 6, dt);
    const { p, r, s } = sample(POSES[which], smooth.current, narrow);
    let rx = r[0];
    let ry = r[1];
    let sc = s;
    const model = MODEL_OF[which];
    if (model) {
      // brand swaps on the hero: the outgoing object sinks out of frame and the incoming one rises in, turning as it lands
      presence.current = THREE.MathUtils.damp(presence.current, story.hero.model === model ? 1 : 0, 3.2, dt);
      const pr = easeOut(presence.current);
      const h = HERO[model];
      heroP.set(squash(h.p[0], narrow), h.p[1], h.p[2]);
      below.copy(heroP).setY(h.p[1] - 4.4);
      heroP.lerpVectors(below, heroP, pr);
      // how much the hero still owns the stage. Objects not standing in for the brand stay parked below the frame
      // until the story has moved on (then they jump, unseen, to their off-screen chapter pose) so they never cross the copy.
      const next = POSES[which][1];
      const offInChapter1 = Math.abs(next.p[0]) > 4 || next.p[1] < -4;
      const w = presence.current > 0.02 || !offInChapter1 ? ease(THREE.MathUtils.clamp(1 - smooth.current, 0, 1)) : smooth.current < 1 ? 1 : 0;
      p.lerp(heroP, w);
      rx = THREE.MathUtils.lerp(rx, h.r[0], w);
      ry = THREE.MathUtils.lerp(ry, h.r[1] + (1 - pr) * 1.4, w);
      sc = THREE.MathUtils.lerp(sc, h.s, w);
    }
    o.position.copy(p);
    const idle = Math.sin(state.clock.elapsedTime * 0.6) * 0.035;
    o.rotation.set(rx, ry + idle, r[2]);
    o.scale.setScalar(sc);
    o.visible = p.y > -4.2 && Math.abs(p.x) < 5.8;
  });
  return <group ref={ref}>{children}</group>;
}

/** The lacquer wears the hero brand’s finish (Astoria red, Faema black…) and returns to Smith’s blue as the story starts. */
function BrandFinish({ material }: { material: THREE.MeshPhysicalMaterial }) {
  const target = useMemo(() => new THREE.Color(), []);
  const brand = useMemo(() => new THREE.Color(), []);
  useFrame((_, dt) => {
    const w = ease(THREE.MathUtils.clamp(1 - story.stage, 0, 1));
    target.copy(SMITHS_BLUE).lerp(brand.set(story.hero.color), w);
    material.color.lerp(target, 1 - Math.exp(-dt * 4));
  });
  return null;
}

/**
 * The bean swarm. Each chapter is a formation anchored to the object on stage; beans blend between formations.
 * Beans never fade — the only respawn is in the grinder stream, and it happens above the top of the frame.
 */
function Beans({ geo, mat, count = 90 }: { geo: THREE.BufferGeometry; mat: THREE.Material; count?: number }) {
  const mesh = useRef<THREE.InstancedMesh>(null);
  const smooth = useRef(0);
  const narrow = useNarrow();
  const seeds = useMemo(() => {
    let s = 11;
    const r = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
    return Array.from({ length: count }, (_, i) => ({
      a: r() * Math.PI * 2,
      r: r(),
      y: r(),
      sp: 0.3 + r() * 0.7,
      rx: r() * 6,
      ry: r() * 6,
      sz: 0.75 + r() * 0.5,
      stream: i % 3 !== 0, // two in three beans pour into the grinder in chapter 02
    }));
  }, [count]);

  useEffect(() => {
    const m = mesh.current;
    if (!m) return;
    const a = new THREE.Color("#2e1a0e");
    const b = new THREE.Color("#6e4325");
    const c = new THREE.Color();
    for (let i = 0; i < count; i++) m.setColorAt(i, c.copy(a).lerp(b, seeds[i].r * 0.8 + (seeds[i].sz - 0.75) * 0.3));
    if (m.instanceColor) m.instanceColor.needsUpdate = true;
  }, [count, seeds]);

  const anchors = useMemo(
    () => ({
      hero: Object.fromEntries((Object.keys(HERO) as HeroModel[]).map((k) => [k, new THREE.Vector3(squash(HERO[k].p[0], narrow), HERO[k].p[1], HERO[k].p[2])])) as Record<HeroModel, THREE.Vector3>,
      m1: at("machine", 1, narrow),
      g2: at("grinder", 2, narrow),
      c3: at("cup", 3, narrow),
      b4: at("bottles", 4, narrow),
    }),
    [narrow],
  );

  const dummy = useMemo(() => new THREE.Object3D(), []);
  const A = useMemo(() => new THREE.Vector3(), []);
  const B = useMemo(() => new THREE.Vector3(), []);

  /** Writes a formation position into out; returns that formation's scale factor (1 = full size). */
  const form = (stage: number, i: number, t: number, out: THREE.Vector3): number => {
    const k = seeds[i];
    const bob = Math.sin(t * 0.7 + k.a * 3) * 0.06;
    switch (stage) {
      case 0: {
        // orbit whichever object stands in for the hero brand
        const p = anchors.hero[story.hero.model];
        const ang = k.a + t * 0.07 * k.sp;
        out.set(p.x + Math.cos(ang) * (0.8 + k.r * 0.65), p.y + 0.8 + (k.y - 0.5) * 2.5 + bob, p.z + Math.sin(ang) * (1.2 + k.r * 1.1));
        return 1;
      }
      case 1: {
        const { p } = anchors.m1;
        const ang = k.a + t * 0.09 * k.sp;
        out.set(p.x + Math.cos(ang) * (0.8 + k.r * 0.6), p.y + 0.9 + (k.y - 0.5) * 2.6 + bob, p.z + Math.sin(ang) * (1.1 + k.r * 1.0));
        return 1;
      }
      case 2: {
        const { p, s } = anchors.g2;
        const mouthY = p.y + GRINDER_MOUTH * s;
        if (k.stream) {
          // pour: fall from above the frame into the hopper, sink into the bean bed, restart above the frame
          const ph = (k.y + t * (0.16 + k.sp * 0.1)) % 1;
          const fall = ph * ph; // accelerate like gravity
          const y = THREE.MathUtils.lerp(mouthY + 3.6, mouthY - 0.05, fall);
          const spread = (1 - fall) * 0.16 + 0.05;
          out.set(p.x + Math.cos(k.a) * k.r * spread, y, p.z - 0.04 + Math.sin(k.a) * k.r * spread);
          return fall > 0.93 ? Math.max(0, (1 - fall) / 0.07) : 1;
        }
        const ang = k.a + t * 0.08 * k.sp;
        out.set(p.x + Math.cos(ang) * (0.7 + k.r * 0.5), p.y + 1.1 + (k.y - 0.5) * 2.4 + bob, p.z + Math.sin(ang) * (0.9 + k.r * 0.8));
        return 1;
      }
      case 3: {
        // slow vortex rising out of the cup
        const { p } = anchors.c3;
        const ang = k.a + t * (0.25 + k.sp * 0.2);
        const rad = 0.4 + k.y * 0.85;
        out.set(p.x + Math.cos(ang) * rad, p.y + 0.6 + k.y * 2.3 + bob, p.z - 0.9 + Math.sin(ang) * rad * 0.7);
        return 1;
      }
      default: {
        const { p } = anchors.b4;
        const ang = k.a + t * 0.06 * k.sp;
        out.set(p.x + Math.cos(ang) * (0.75 + k.r * 0.55), p.y + 0.9 + (k.y - 0.5) * 2.6 + bob, p.z + Math.sin(ang) * (1.0 + k.r * 1.0));
        return 1;
      }
    }
  };

  useFrame((state, dt) => {
    const m = mesh.current;
    if (!m) return;
    smooth.current = THREE.MathUtils.damp(smooth.current, story.stage, 3.5, dt);
    const st = smooth.current;
    const i0 = Math.min(Math.floor(st), STAGES - 2);
    const f = ease(THREE.MathUtils.clamp(st - i0, 0, 1));
    const t = state.clock.elapsedTime;
    for (let i = 0; i < count; i++) {
      const sa = form(i0, i, t, A);
      const sb = form(i0 + 1, i, t, B);
      A.lerp(B, f);
      const k = seeds[i];
      dummy.position.copy(A);
      dummy.rotation.set(k.rx + t * 0.35 * k.sp, k.ry + t * 0.25, k.rx * 0.5);
      dummy.scale.setScalar(0.07 * k.sz * THREE.MathUtils.lerp(sa, sb, f));
      dummy.updateMatrix();
      m.setMatrixAt(i, dummy.matrix);
    }
    m.instanceMatrix.needsUpdate = true;
  });
  return <instancedMesh ref={mesh} args={[geo, mat, count]} frustumCulled={false} />;
}

function Portafilter({ target }: { target: React.RefObject<THREE.Group | null> }) {
  useFrame((_, dt) => {
    const o = target.current;
    if (!o) return;
    const out = Math.max(0, 1 - Math.abs(story.stage - 1) * 1.6);
    o.position.z = THREE.MathUtils.damp(o.position.z, out * 0.55, 5, dt);
    o.position.y = THREE.MathUtils.damp(o.position.y, -out * 0.12, 5, dt);
  });
  return null;
}

function Scene({ mobile }: { mobile: boolean }) {
  const m = useMaterials();
  useMemo(() => m.lacquer.color.set(story.hero.color), [m]);
  const beanGeo = useMemo(() => makeBeanGeometry(), []);
  const pf = useRef<THREE.Group>(null);
  return (
    <>
      {/* CC0 studio HDRI (Poly Haven "studio_small_09") — real reflections for chrome, steel and glass */}
      <Environment files="/hdri/studio.hdr" environmentIntensity={1.05} />
      <directionalLight position={[3, 5, 4]} intensity={1.1} />
      <directionalLight position={[-3, 2, -3]} intensity={0.5} color="#cfe3f5" />
      <BrandFinish material={m.lacquer} />
      <Rig>
        <Animated which="machine">
          <EspressoMachine m={m} portafilter={pf} />
        </Animated>
        <Portafilter target={pf} />
        <Animated which="grinder">
          <Grinder m={m} beanGeo={beanGeo} />
        </Animated>
        <Animated which="cup">
          <Cup m={m} />
        </Animated>
        <Animated which="bottles">
          <BlobShadow w={2.2} d={1.4} opacity={0.5} />
          <Bottle m={m} liquid="#b3122e" name="Raspberry" sub="DAVINCI GOURMET" position={[-0.55, 0, -0.2]} rotation={[0, 0.25, 0]} />
          <Bottle m={m} liquid="#a8601e" name="Caramel" sub="DAVINCI GOURMET" position={[0, 0, 0.25]} />
          <Bottle m={m} liquid="#e8d9a0" name="Lychee" sub="DAVINCI GOURMET" position={[0.55, 0, -0.2]} rotation={[0, -0.25, 0]} />
        </Animated>
        <Beans geo={beanGeo} mat={m.beanTinted} count={mobile ? 54 : 90} />
      </Rig>
    </>
  );
}

/**
 * active=false (scrolled past the story) stops the render loop entirely.
 * PerformanceMonitor drops the pixel ratio when the device can't hold the frame rate.
 */
export default function StoryCanvas({ onReady, active = true }: { onReady?: () => void; active?: boolean }) {
  const [mobile] = useState(() => typeof window !== "undefined" && window.innerWidth < 768);
  const max = mobile ? 1.25 : 1.6;
  const [dpr, setDpr] = useState(max);
  return (
    <Canvas
      dpr={dpr}
      frameloop={active ? "always" : "never"}
      gl={{ antialias: !mobile, alpha: true, powerPreference: "high-performance", stencil: false }}
      camera={{ position: [0, 0.9, 7], fov: 30 }}
      onCreated={({ gl }) => {
        gl.toneMapping = THREE.ACESFilmicToneMapping;
        gl.toneMappingExposure = 1.0;
        requestAnimationFrame(() => onReady?.());
      }}
      aria-hidden="true"
    >
      <PerformanceMonitor onDecline={() => setDpr(1)} onIncline={() => setDpr(max)} flipflops={3} onFallback={() => setDpr(1)} />
      <Suspense fallback={null}>
        <Scene mobile={mobile} />
      </Suspense>
    </Canvas>
  );
}
