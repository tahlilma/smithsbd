"use client";

import { useFrame, useThree } from "@react-three/fiber";
import { useTexture } from "@react-three/drei";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { BANNER_SLOT_ID, story } from "./state";

/**
 * Where the banner panel is this frame, in world space. The bean swarm reads it to gather around the panel.
 * `visible` is false once the hero has scrolled away.
 */
export const bannerFrame = {
  visible: false,
  center: new THREE.Vector3(),
  right: new THREE.Vector3(1, 0, 0),
  up: new THREE.Vector3(0, 1, 0),
  toCamera: new THREE.Vector3(0, 0, 1),
  halfW: 1,
  halfH: 0.3,
};

const DIST = 4.2; // panel distance in front of the camera
const TRANSITION = 1.5; // seconds

const vert = /* glsl */ `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`;

const frag = /* glsl */ `
uniform sampler2D uA;
uniform sampler2D uB;
uniform float uP;          // transition progress 0 → 1 (A → B)
uniform float uTime;
uniform float uPlane;      // panel aspect (w / h)
uniform float uImg;        // banner aspect
uniform float uFocus;      // horizontal focus when the panel is narrower than the banner (keeps the brand copy in frame)
uniform vec2 uPointer;
varying vec2 vUv;

vec2 cover(vec2 uv) {
  vec2 s = uPlane < uImg ? vec2(uPlane / uImg, 1.0) : vec2(1.0, uImg / uPlane);
  return uv * s + (1.0 - s) * vec2(uFocus, 0.5);
}
float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), u.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), u.x), u.y);
}
float fbm(vec2 p) {
  float v = 0.0, a = 0.5;
  for (int i = 0; i < 4; i++) { v += a * noise(p); p *= 2.03; a *= 0.5; }
  return v;
}
void main() {
  vec2 uv = vUv;
  float n = fbm(uv * vec2(4.0, 2.2) + vec2(uTime * 0.03, 0.0));
  // noisy edge that sweeps left → right
  float front = n * 0.55 + uv.x * 0.45;
  float edge = uP * 1.5 - 0.25;
  float k = 1.0 - smoothstep(edge - 0.18, edge, front);   // 0 = A, 1 = B
  // liquid displacement around the edge
  float band = smoothstep(0.0, 0.5, k) * smoothstep(1.0, 0.5, k);
  vec2 d = vec2(n - 0.5, (n - 0.5) * 0.4) * 0.09;
  vec3 a = texture2D(uA, cover(uv + d * band * (1.0 - k))).rgb;
  vec3 b = texture2D(uB, cover(uv - d * band * k)).rgb;
  vec3 col = mix(a, b, k);
  col += band * vec3(0.55, 0.75, 0.95) * 0.08;           // faint cool light along the seam
  // glass sheen that follows the pointer
  float s = uv.x * 0.85 + uv.y * 0.35 - (0.55 + uPointer.x * 0.35);
  col += pow(max(0.0, 1.0 - abs(s) * 3.2), 4.0) * 0.07;
  // soft inner vignette for depth
  vec2 q = abs(uv - 0.5) * 2.0;
  col *= 1.0 - 0.16 * pow(max(q.x, q.y), 6.0);
  gl_FragColor = vec4(col, 1.0);
  #include <colorspace_fragment>
}`;

export function BannerStage({ urls, onReady }: { urls: string[]; onReady?: () => void }) {
  const textures = useTexture(urls);
  const { camera, size, gl } = useThree();
  const group = useRef<THREE.Group>(null);
  const panel = useRef<THREE.Mesh>(null);
  const edge = useRef<THREE.Mesh>(null);
  const glow = useRef<THREE.Mesh>(null);
  const tr = useRef({ shown: 0, from: 0, t: 1 });
  const tilt = useRef(new THREE.Vector2());

  useMemo(() => {
    for (const t of textures) {
      t.colorSpace = THREE.SRGBColorSpace;
      t.anisotropy = 8;
      t.minFilter = THREE.LinearMipmapLinearFilter;
    }
  }, [textures]);

  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: vert,
        fragmentShader: frag,
        toneMapped: false,
        uniforms: {
          uA: { value: textures[0] },
          uB: { value: textures[0] },
          uP: { value: 1 },
          uTime: { value: 0 },
          uPlane: { value: 3.84 },
          uImg: { value: 1920 / 500 },
          uFocus: { value: 0.12 },
          uPointer: { value: new THREE.Vector2() },
        },
      }),
    [textures],
  );

  const glowTex = useMemo(() => {
    const c = document.createElement("canvas");
    c.width = c.height = 128;
    const g = c.getContext("2d")!;
    const r = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    r.addColorStop(0, "rgba(0,0,0,0.85)");
    r.addColorStop(0.5, "rgba(0,0,0,0.4)");
    r.addColorStop(1, "rgba(0,0,0,0)");
    g.fillStyle = r;
    g.fillRect(0, 0, 128, 128);
    return new THREE.CanvasTexture(c);
  }, []);

  useEffect(() => {
    onReady?.();
  }, [onReady]);

  const fwd = useMemo(() => new THREE.Vector3(), []);
  const q = useMemo(() => new THREE.Quaternion(), []);
  const e = useMemo(() => new THREE.Euler(), []);

  useFrame((state, dt) => {
    const g = group.current;
    const el = document.getElementById(BANNER_SLOT_ID);
    if (!g || !el) return;
    // the slot's box relative to the canvas (the sticky canvas starts below the header until it pins)
    const c = gl.domElement.getBoundingClientRect();
    const s = el.getBoundingClientRect();
    const r = { left: s.left - c.left, top: s.top - c.top, width: s.width, height: s.height, bottom: s.bottom - c.top };
    const on = r.bottom > 0 && r.top < size.height;
    g.visible = on;
    bannerFrame.visible = on;
    if (!on) return;

    // map the slot's screen box onto a camera-facing plane DIST units ahead
    const cam = camera as THREE.PerspectiveCamera;
    const visH = 2 * DIST * Math.tan(THREE.MathUtils.degToRad(cam.fov / 2));
    const visW = visH * (size.width / size.height);
    const w = (r.width / size.width) * visW;
    const h = (r.height / size.height) * visH;
    const x = ((r.left + r.width / 2) / size.width - 0.5) * visW;
    const y = (0.5 - (r.top + r.height / 2) / size.height) * visH;

    cam.getWorldDirection(fwd);
    bannerFrame.right.set(1, 0, 0).applyQuaternion(cam.quaternion);
    bannerFrame.up.set(0, 1, 0).applyQuaternion(cam.quaternion);
    bannerFrame.toCamera.copy(fwd).negate();
    bannerFrame.center.copy(cam.position).addScaledVector(fwd, DIST).addScaledVector(bannerFrame.right, x).addScaledVector(bannerFrame.up, y);
    bannerFrame.halfW = w / 2;
    bannerFrame.halfH = h / 2;

    g.position.copy(bannerFrame.center);
    // a slow, small tilt toward the pointer — the panel feels like a pane of glass, not a flat image
    tilt.current.x = THREE.MathUtils.damp(tilt.current.x, -story.pointerY * 0.03, 2.5, dt);
    tilt.current.y = THREE.MathUtils.damp(tilt.current.y, story.pointerX * 0.05, 2.5, dt);
    q.setFromEuler(e.set(tilt.current.x, tilt.current.y, 0));
    g.quaternion.copy(cam.quaternion).multiply(q);

    panel.current!.scale.set(w, h, 1);
    edge.current!.scale.set(w, h, 1);
    glow.current!.scale.set(w * 1.18, h * 1.9, 1);

    // brand transitions
    const u = material.uniforms;
    const t = tr.current;
    const want = story.heroIndex % textures.length;
    if (want !== t.shown && t.t >= 1) {
      t.from = t.shown;
      t.shown = want;
      t.t = 0;
      u.uA.value = textures[t.from];
      u.uB.value = textures[t.shown];
    }
    if (t.t < 1) t.t = Math.min(1, t.t + dt / TRANSITION);
    const p = t.t < 0.5 ? 4 * t.t ** 3 : 1 - (-2 * t.t + 2) ** 3 / 2; // ease in-out cubic
    u.uP.value = p;
    if (t.t >= 1) u.uA.value = textures[t.shown];
    u.uTime.value = state.clock.elapsedTime;
    u.uPlane.value = w / h;
    u.uFocus.value = w / h < 2.2 ? 0.0 : 0.5; // narrow panels keep the brand copy (left of the banner) in frame
    (u.uPointer.value as THREE.Vector2).set(story.pointerX, story.pointerY);
  });

  return (
    <group ref={group}>
      {/* soft shadow the pane casts on the night behind it */}
      <mesh ref={glow} position={[0.04, -0.06, -0.12]} renderOrder={-2}>
        <planeGeometry args={[1, 1]} />
        <meshBasicMaterial map={glowTex} transparent opacity={0.9} depthWrite={false} toneMapped={false} />
      </mesh>
      {/* glass edge: a thin dark slab so the tilt reads as thickness */}
      <mesh ref={edge} position={[0, 0, -0.018]}>
        <boxGeometry args={[1.006, 1.012, 0.03]} />
        <meshPhysicalMaterial color="#0b1424" metalness={0.6} roughness={0.25} clearcoat={1} />
      </mesh>
      <mesh ref={panel} material={material}>
        <planeGeometry args={[1, 1, 1, 1]} />
      </mesh>
    </group>
  );
}
