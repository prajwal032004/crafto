'use client';
import { BASE } from '@/lib/base';
import { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useLoader, useThree } from '@react-three/fiber';
import { PerformanceMonitor } from '@react-three/drei';
import * as THREE from 'three';
import { disc } from '@/lib/disc';

const DIST = 3.4, SUN = new THREE.Vector3(0.86, 0.42, -0.06).normalize();
export const VERT = 'varying vec2 vUv; varying vec3 vN; varying vec3 vP; void main(){ vUv=uv; vN=normalize(mat3(modelMatrix)*normal); vec4 w=modelMatrix*vec4(position,1.); vP=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }';
export const SURFACE = `uniform sampler2D day; uniform sampler2D maps; uniform vec3 sun; uniform float drift; varying vec2 vUv; varying vec3 vN; varying vec3 vP;
void main(){ vec3 n=normalize(vN), v=normalize(cameraPosition-vP); float s=dot(n,sun), lit=smoothstep(-.06,.34,s);
  vec3 m=texture2D(maps,vUv).rgb; float cl=texture2D(maps,vUv+vec2(drift,0.)).g, sh=texture2D(maps,vUv+vec2(drift+.0026,.0012)).g;
  vec3 d=texture2D(day,vUv).rgb; d=mix(vec3(dot(d,vec3(.3,.6,.1))),d,1.12); vec3 c=d*(1.-.5*sh)*1.55;
  vec3 h=normalize(sun+v); float spec=pow(max(dot(n,h),0.),42.)*smoothstep(.35,.8,m.b); c+=vec3(1.,.86,.66)*spec*.55*(1.-cl);
  c=mix(c,vec3(.98),smoothstep(.1,1.,cl)*.9); vec3 warm=mix(vec3(1.,.44,.2),vec3(1.),smoothstep(.0,.42,s)); c*=lit*warm;
  float night=1.-smoothstep(-.2,.07,s); vec3 city=vec3(1.,.66,.34)*pow(smoothstep(.07,1.,m.r),1.35)*2.5*(1.-cl*.72); c+=city*night; c+=d*vec3(.28,.42,.7)*.03+vec3(.05,.08,.14)*cl*.14*night;
  float f=pow(1.-max(dot(n,v),0.),3.2); c+=vec3(.2,.48,1.)*f*(smoothstep(-.3,.5,s)*1.25+.035);
  gl_FragColor=vec4(c,1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;
export const AIR = `uniform vec3 sun; varying vec3 vN; varying vec3 vP; void main(){ vec3 n=normalize(vN), v=normalize(cameraPosition-vP); float e=max(dot(-n,v),0.); float a=pow(smoothstep(0.,.46,e),2.6)*1.5; float s=smoothstep(-.3,.6,dot(-n*-1.,sun)); vec3 c=mix(vec3(.16,.34,1.),vec3(.42,.72,1.),s); gl_FragColor=vec4(c*a*(s*1.2+.015),1.);
  #include <colorspace_fragment>
}`;

function Planet({ lite, onReady }: { lite: boolean; onReady: () => void }) {
  const s = lite ? '-sm' : '', [day, maps] = useLoader(THREE.TextureLoader, [`${BASE}/tex/earth-day${s}.webp`, `${BASE}/tex/earth-maps${s}.webp`]), g = useRef<THREE.Group>(null), { gl } = useThree();
  const mat = useMemo(() => { day.colorSpace = THREE.SRGBColorSpace; for (const t of [day, maps]) { t.wrapS = THREE.RepeatWrapping; t.anisotropy = Math.min(8, gl.capabilities.getMaxAnisotropy()); } return new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: SURFACE, uniforms: { day: { value: day }, maps: { value: maps }, sun: { value: SUN }, drift: { value: 0 } } }); }, [day, maps, gl]);
  const air = useMemo(() => new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: AIR, side: THREE.BackSide, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { sun: { value: SUN } } }), []);
  const calm = useMemo(() => matchMedia('(prefers-reduced-motion: reduce)').matches, []);
  useEffect(() => { const id = requestAnimationFrame(() => requestAnimationFrame(onReady)); return () => cancelAnimationFrame(id); }, [onReady]);
  useFrame((_, dt) => { if (calm) return; const t = Math.min(dt, 0.05); g.current!.rotation.y += t * 0.011; mat.uniforms.drift.value -= t * 0.00045; });
  return (<><group rotation={[0.34, 0, -0.3]}><group ref={g} rotation={[0, 3.35, 0]}><mesh material={mat}><sphereGeometry args={[1, lite ? 64 : 128, lite ? 48 : 96]} /></mesh></group></group><mesh material={air} scale={1.065}><sphereGeometry args={[1, 64, 48]} /></mesh></>);
}

function Stars({ n }: { n: number }) {
  const geo = useMemo(() => { const p = new Float32Array(n * 3), a = new Float32Array(n * 2), g = new THREE.BufferGeometry(); let seed = 7; const r = () => (seed = (seed * 16807) % 2147483647) / 2147483647; for (let i = 0; i < n; i++) { p.set([(r() - 0.5) * 60, (r() - 0.5) * 36, -14 - r() * 10], i * 3); a.set([Math.pow(r(), 5) * 1.7 + 0.75, r() * 6.28], i * 2); } g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('a', new THREE.BufferAttribute(a, 2)); return g; }, [n]);
  const mat = useMemo(() => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { t: { value: 0 }, r: { value: 1 } }, vertexShader: 'attribute vec2 a; uniform float t; uniform float r; varying float o; void main(){ o=(.28+.3*(a.x-.75))*(.8+.2*sin(t*.9+a.y)); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); gl_PointSize=a.x*r*1.35; }', fragmentShader: 'varying float o; void main(){ float d=length(gl_PointCoord-.5); gl_FragColor=vec4(vec3(.86,.92,1.),o*smoothstep(.5,.1,d)); }' }), []);
  const ref = useRef<THREE.Points>(null); useFrame(({ gl }, dt) => { mat.uniforms.t.value += Math.min(dt, 0.05); mat.uniforms.r.value = gl.getPixelRatio(); });
  return <points ref={ref} geometry={geo} material={mat} frustumCulled={false} />;
}

/** A small, generic satellite silhouette. It is not a model of any real spacecraft. */
function Silhouette() {
  const g = useRef<THREE.Group>(null), t = useRef(0.2);
  useFrame((_, dt) => { t.current = (t.current + Math.min(dt, 0.05) / 58) % 1; const x = t.current, a = -1.25 + x * 2.5; g.current!.position.set(Math.sin(a) * 1.16, 0.2 + x * 0.5, Math.cos(a) * 1.16); g.current!.rotation.set(0.5, a + 0.4, 0.42 + x * 0.3); });
  const dark = <meshStandardMaterial color="#0b0d12" metalness={0.4} roughness={0.5} />;
  return (<group ref={g} scale={0.0105}><mesh>{dark}<boxGeometry args={[1, 1.5, 1]} /></mesh>{[-1, 1].map((s) => <mesh key={s} position={[s * 2.3, 0, 0]}>{dark}<boxGeometry args={[3, 1.05, 0.05]} /></mesh>)}<mesh rotation-z={Math.PI / 2}>{dark}<cylinderGeometry args={[0.05, 0.05, 2]} /></mesh></group>);
}

function Frame({ children }: { children: React.ReactNode }) {
  const { camera, size } = useThree(), sway = useRef<THREE.Group>(null), to = useRef([0, 0]);
  useEffect(() => { const c = camera as THREE.PerspectiveCamera, d = disc(size.width, size.height), a = Math.asin(1 / DIST); c.fov = (Math.atan((size.height / 2) * (Math.tan(a) / d.r)) * 360) / Math.PI; c.position.set(0, 0, DIST); c.lookAt(0, 0, 0); c.setViewOffset(size.width, size.height, size.width / 2 - d.x, size.height / 2 - d.y, size.width, size.height); c.updateProjectionMatrix(); }, [camera, size]);
  useEffect(() => { if (matchMedia('(prefers-reduced-motion: reduce), (pointer: coarse)').matches) return; const f = (e: PointerEvent) => { to.current = [e.clientX / innerWidth - 0.5, e.clientY / innerHeight - 0.5]; }; addEventListener('pointermove', f, { passive: true }); return () => removeEventListener('pointermove', f); }, []);
  useFrame((_, dt) => { const k = 1 - Math.exp(-2.2 * dt), g = sway.current!; g.rotation.y += (to.current[0] * 0.09 - g.rotation.y) * k; g.rotation.x += (to.current[1] * 0.05 - g.rotation.x) * k; });
  return <group ref={sway}>{children}</group>;
}

export default function EarthScene({ lite, onReady }: { lite: boolean; onReady: () => void }) {
  const host = useRef<HTMLDivElement>(null), cap = lite ? 1.5 : 1.75, [dpr, setDpr] = useState(1), [seen, setSeen] = useState(true);
  useEffect(() => { setDpr(Math.min(devicePixelRatio, cap)); const io = new IntersectionObserver(([e]) => setSeen(e.isIntersecting)); io.observe(host.current!); return () => io.disconnect(); }, [cap]);
  return (
    <div ref={host} style={{ position: 'absolute', inset: 0 }}>
      <Canvas frameloop={seen ? 'always' : 'never'} dpr={dpr} camera={{ near: 0.1, far: 60 }} gl={{ antialias: true, alpha: false, powerPreference: 'high-performance', toneMapping: THREE.ACESFilmicToneMapping }} aria-hidden>
        <color attach="background" args={['#020306']} /><PerformanceMonitor onDecline={() => setDpr((d) => Math.max(0.8, d * 0.8))} flipflops={3} />
        <directionalLight position={SUN.toArray()} intensity={3} /><Stars n={lite ? 420 : 1300} />
        <Frame><Suspense fallback={null}><Planet lite={lite} onReady={onReady} /></Suspense><Silhouette /></Frame>
      </Canvas>
    </div>
  );
}
