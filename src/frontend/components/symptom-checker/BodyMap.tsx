/* True-3D interactive body map. A procedural three.js mannequin (male /
   female / child proportions) with PBR chrome skin, studio lighting and a
   reflective floor. Drag to orbit 360° — front/back hotspots swap by yaw and
   taps map to whichever side faces the camera. Region chips below stay.
   WebGL-free fallback keeps the exact old behaviour on weak devices. */
import { Suspense, useEffect, useMemo, useRef, useState, type PointerEvent as RPointerEvent } from 'react';
import { motion } from 'framer-motion';
import { RotateCw } from 'lucide-react';
import { Canvas, useFrame, useThree, type ThreeEvent } from '@react-three/fiber';
import { Center, ContactShadows, Environment, Html, Lightformer } from '@react-three/drei';
import * as THREE from 'three';
import { BODY_REGIONS, regionsForModel } from '../../../mock-data/symptomCheckerBody';
import type { BodyType, ViewSide } from '../../../mock-data/symptomCheckerTriage';

interface BodyMapProps {
  model: BodyType;
  side: ViewSide;
  selectedRegions: string[];
  onSelectRegion: (regionId: string) => void;
  onToggleSide: () => void;
  onSelectSide?: (side: ViewSide) => void;
}


/* ---- Procedural mannequin: capsule/sphere kit, shared chrome material ---- */
function useChrome() {
  return useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: new THREE.Color('#8d9db8'),
        metalness: 0.85,
        roughness: 0.32,
        envMapIntensity: 1.1,
      }),
    [],
  );
}

function Part({
  material, position, scale, geometry,
}: {
  material: THREE.Material;
  position: [number, number, number];
  scale?: [number, number, number];
  geometry: THREE.BufferGeometry;
}) {
  return <mesh material={material} geometry={geometry} position={position} scale={scale} castShadow receiveShadow />;
}

function Mannequin({ model, material }: { model: BodyType; material: THREE.Material }) {
  const geo = useMemo(
    () => ({
      head: new THREE.SphereGeometry(0.21, 48, 32),
      neck: new THREE.CylinderGeometry(0.07, 0.08, 0.14, 24),
      torso: new THREE.CapsuleGeometry(0.24, 0.62, 12, 32),
      pelvis: new THREE.SphereGeometry(0.22, 32, 24),
      limb: new THREE.CapsuleGeometry(0.075, 0.62, 12, 24),
      thigh: new THREE.CapsuleGeometry(0.095, 0.6, 12, 24),
      shin: new THREE.CapsuleGeometry(0.075, 0.55, 12, 24),
      foot: new THREE.SphereGeometry(0.09, 24, 16),
      breast: new THREE.SphereGeometry(0.11, 24, 16),
    }),
    [],
  );
  useEffect(() => () => Object.values(geo).forEach((g) => g.dispose()), [geo]);

  const t = model === 'female'
    ? { shoulderY: 1.32, armX: 0.33, headY: 1.78, tw: 0.86 as const }
    : model === 'child'
      ? { shoulderY: 1.1, armX: 0.26, headY: 1.48, tw: 0.72 as const }
      : { shoulderY: 1.36, armX: 0.36, headY: 1.82, tw: 1 as const };
  const hipY = model === 'child' ? 0.62 : 0.78;
  const legTop = model === 'child' ? 0.5 : 0.62;
  const armLen = model === 'child' ? 0.8 : 1;

  return (
    <group>
      <Part material={material} geometry={geo.head} position={[0, t.headY, 0]} scale={[0.92, 1.12, 0.96]} />
      <Part material={material} geometry={geo.neck} position={[0, t.headY - 0.24, 0]} />
      <Part material={material} geometry={geo.torso} position={[0, 1.02, 0]} scale={[t.tw, model === 'child' ? 0.8 : 1, t.tw * 0.86]} />
      <Part material={material} geometry={geo.pelvis} position={[0, hipY, 0]} scale={[1.05, 0.72, 0.8]} />
      {model === 'female' && (
        <>
          <Part material={material} geometry={geo.breast} position={[-0.11, 1.24, 0.16]} scale={[1, 1.1, 0.8]} />
          <Part material={material} geometry={geo.breast} position={[0.11, 1.24, 0.16]} scale={[1, 1.1, 0.8]} />
        </>
      )}
      {[-1, 1].map((s) => (
        <group key={`arm${s}`}>
          <Part material={material} geometry={geo.limb} position={[s * t.armX, t.shoulderY - 0.28, 0]} scale={[1, armLen, 1]} />
          <Part material={material} geometry={geo.limb} position={[s * (t.armX + 0.01), t.shoulderY - 0.82, 0.01]} scale={[0.85, armLen * 0.9, 0.85]} />
          <Part material={material} geometry={geo.foot} position={[s * (t.armX + 0.01), t.shoulderY - 1.18, 0.02]} scale={[0.7, 1.15, 0.75]} />
        </group>
      ))}
      {[-1, 1].map((s) => (
        <group key={`leg${s}`}>
          <Part material={material} geometry={geo.thigh} position={[s * 0.13, legTop + 0.18, 0]} />
          <Part material={material} geometry={geo.shin} position={[s * 0.13, legTop - 0.42, 0.01]} />
          <Part material={material} geometry={geo.foot} position={[s * 0.13, 0.05, 0.09]} scale={[0.95, 0.6, 1.5]} />
        </group>
      ))}
    </group>
  );
}

/* ---- Hotspots: emissive marker orbs with halo + label on hover ------ */
const HOTSPOTS: Record<string, { pos: [number, number, number]; back: [number, number, number]; r: number }> = {
  head: { pos: [0, 1.76, 0.12], back: [0, 1.76, -0.12], r: 0.26 },
  chest: { pos: [0, 1.3, 0.2], back: [0, 1.3, -0.2], r: 0.26 },
  abdomen: { pos: [0, 0.98, 0.2], back: [0, 0.98, -0.2], r: 0.24 },
  back: { pos: [0, 1.28, 0.14], back: [0, 1.28, -0.2], r: 0.26 },
  pelvis: { pos: [0, 0.78, 0.18], back: [0, 0.78, -0.18], r: 0.22 },
  bottom: { pos: [0, 0.72, 0.14], back: [0, 0.72, -0.2], r: 0.22 },
  arms: { pos: [0.37, 1.1, 0.02], back: [0.37, 1.1, -0.04], r: 0.15 },
  legs: { pos: [0.13, 0.42, 0.1], back: [0.13, 0.42, -0.1], r: 0.16 },
  skin: { pos: [-0.33, 1.32, 0.1], back: [-0.33, 1.32, -0.1], r: 0.12 },
  general: { pos: [-0.42, 1.62, 0.05], back: [-0.42, 1.62, -0.05], r: 0.1 },
};

function Hotspot({
  regionId, side, accent, active, hovered, onHover, onTap,
}: {
  regionId: string;
  side: ViewSide;
  accent: string;
  active: boolean;
  hovered: boolean;
  onHover: (id: string | null) => void;
  onTap: (id: string) => void;
}) {
  const spot = HOTSPOTS[regionId] ?? HOTSPOTS.general;
  const mat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: new THREE.Color(active || hovered ? accent : '#38bdf8'),
        emissive: new THREE.Color(accent),
        emissiveIntensity: active ? 0.9 : hovered ? 0.6 : 0.35,
        transparent: true,
        opacity: active ? 0.9 : hovered ? 0.7 : 0.3,
        roughness: 0.25,
        metalness: 0.1,
        depthWrite: false,
      }),
    [accent, active, hovered],
  );
  useEffect(() => () => mat.dispose(), [mat]);
  const halo = useRef<THREE.Mesh>(null);
  const dot = useRef<THREE.Mesh>(null);
  const p = side === 'front' ? spot.pos : spot.back;
  const caption = BODY_REGIONS.find((r) => r.id === regionId)?.caption ?? regionId;
  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (halo.current) {
      halo.current.scale.setScalar(active ? 1 + Math.sin(t * 4) * 0.08 : 1);
      (halo.current.material as THREE.MeshBasicMaterial).opacity = active
        ? 0.28 + Math.sin(t * 4) * 0.1 : hovered ? 0.3 : 0.1;
    }
    if (dot.current && !active) dot.current.position.y = Math.sin(t * 1.6 + p[0] * 5) * 0.008;
  });
  return (
    <group position={[p[0], p[1], p[2]]}>
      <mesh ref={halo}>
        <sphereGeometry args={[spot.r * 1.9, 24, 16]} />
        <meshBasicMaterial color={accent} transparent opacity={0.12} depthWrite={false} />
      </mesh>
      <mesh
        ref={dot}
        material={mat}
        onPointerOver={(e) => { e.stopPropagation(); onHover(regionId); document.body.style.cursor = 'pointer'; }}
        onPointerOut={() => { onHover(null); document.body.style.cursor = ''; }}
        onClick={(e: ThreeEvent<MouseEvent>) => { e.stopPropagation(); onTap(regionId); }}
      >
        <sphereGeometry args={[spot.r * (active ? 0.52 : 0.42), 24, 16]} />
      </mesh>
      {(active || hovered) && (
        <Html center distanceFactor={4} zIndexRange={[20, 0]} style={{ pointerEvents: 'none' }}>
          <div
            className="rounded-full border px-2 py-0.5 text-[10px] font-bold whitespace-nowrap backdrop-blur-sm"
            style={{ background: 'rgba(4,12,24,0.8)', borderColor: accent, color: accent }}
          >
            {caption}
          </div>
        </Html>
      )}
    </group>
  );
}

/* Yaw ref shared by drag + snap + parent flips; drags report side back. */
function SpinRig({
  yawRef, targetYaw, children, onSettledSide,
}: {
  yawRef: React.MutableRefObject<number>;
  targetYaw: number;
  children: React.ReactNode;
  onSettledSide: (side: ViewSide) => void;
}) {
  const group = useRef<THREE.Group>(null);
  const { gl } = useThree();
  const dragging = useRef(false);
  const lastX = useRef(0);
  useEffect(() => {
    const el = gl.domElement;
    const down = (e: PointerEvent) => { dragging.current = true; lastX.current = e.clientX; };
    const move = (e: PointerEvent) => {
      if (!dragging.current) return;
      yawRef.current += (e.clientX - lastX.current) * 0.012;
      lastX.current = e.clientX;
    };
    const up = () => {
      if (!dragging.current) return;
      dragging.current = false;
      const twoPi = Math.PI * 2;
      const norm = ((yawRef.current % twoPi) + twoPi) % twoPi;
      const want: ViewSide = norm > Math.PI / 2 && norm < (Math.PI * 3) / 2 ? 'back' : 'front';
      yawRef.current = want === 'front'
        ? Math.round(yawRef.current / twoPi) * twoPi
        : Math.round((yawRef.current - Math.PI) / twoPi) * twoPi + Math.PI;
      onSettledSide(want);
    };
    el.addEventListener('pointerdown', down);
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
    return () => {
      el.removeEventListener('pointerdown', down);
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
    };
  }, [gl, yawRef, onSettledSide]);
  useFrame((_, dt) => {
    if (!dragging.current) {
      const k = 1 - Math.exp(-dt * 7);
      yawRef.current += (targetYaw - yawRef.current) * k;
    }
    if (group.current) group.current.rotation.y = yawRef.current;
  });
  return <group ref={group}>{children}</group>;
}

function Scene({
  model, side, selectedRegions, hovered, onHover, onTap, onSettledSide, yawRef,
}: {
  model: BodyType;
  side: ViewSide;
  selectedRegions: string[];
  hovered: string | null;
  onHover: (id: string | null) => void;
  onTap: (id: string) => void;
  onSettledSide: (side: ViewSide) => void;
  yawRef: React.MutableRefObject<number>;
}) {
  const chrome = useChrome();
  const regions = regionsForModel(model, side);
  return (
    <>
      <ambientLight intensity={0.55} />
      <directionalLight position={[3, 5, 4]} intensity={1.6} castShadow shadow-mapSize={[1024, 1024]} />
      <directionalLight position={[-4, 2, -3]} intensity={0.5} color="#9fc4ee" />
      <pointLight position={[0, 3.4, 2.5]} intensity={8} color="#bfe3ff" />
      <SpinRig yawRef={yawRef} targetYaw={side === 'front' ? 0 : Math.PI} onSettledSide={onSettledSide}>
        <Center position={[0, 0.1, 0]}>
          <Mannequin model={model} material={chrome} />
          {regions.map((r) => (
            <Hotspot
              key={r.id}
              regionId={r.id}
              side={side}
              accent={r.accent}
              active={selectedRegions.includes(r.id)}
              hovered={hovered === r.id}
              onHover={onHover}
              onTap={onTap}
            />
          ))}
        </Center>
      </SpinRig>
      <ContactShadows position={[0, -0.85, 0]} opacity={0.55} scale={6} blur={2.6} far={2.4} color="#02070f" />
      {/* In-memory studio env (no remote HDR fetch): softbox key + rim + fill. */}
      <Environment resolution={256} frames={1}>
        <color attach="background" args={['#0a1424']} />
        <Lightformer form="rect" intensity={6} color="#ffffff" position={[0, 4, 3]} scale={[6, 3, 1]} />
        <Lightformer form="rect" intensity={3} color="#bcd7ff" position={[-4, 2, 1]} rotation-y={Math.PI / 2} scale={[5, 3, 1]} />
        <Lightformer form="rect" intensity={3} color="#8ec9ff" position={[4, 2, -1]} rotation-y={-Math.PI / 2} scale={[5, 3, 1]} />
        <Lightformer form="ring" intensity={4} color="#ffffff" position={[0, 5, -4]} scale={4} />
      </Environment>
    </>
  );
}

export function BodyMap({ model, side, selectedRegions, onSelectRegion, onToggleSide, onSelectSide }: BodyMapProps) {
  const [hovered, setHovered] = useState<string | null>(null);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });
  const [webgl, setWebgl] = useState<boolean | null>(null);
  const yawRef = useRef<number>(side === 'front' ? 0 : Math.PI);
  const regions3d = regionsForModel(model, side);

  useEffect(() => {
    try {
      const c = document.createElement('canvas');
      setWebgl(Boolean(c.getContext('webgl2') ?? c.getContext('webgl')));
    } catch { setWebgl(false); }
  }, []);
  useEffect(() => {
    yawRef.current = side === 'front' ? 0 : Math.PI;
  }, [side]);

  const spinTo = (target: ViewSide) => {
    if (target !== side) {
      if (onSelectSide) onSelectSide(target);
      else onToggleSide();
    }
  };
  const tapRegion = (regionId: string) => onSelectRegion(regionId);
  const settleSide = (want: ViewSide) => {
    if (want !== side) {
      if (onSelectSide) onSelectSide(want);
      else onToggleSide();
    }
  };
  const onTiltMove = (e: RPointerEvent<HTMLDivElement>) => {
    const el = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - el.left) / el.width - 0.5;
    const py = (e.clientY - el.top) / el.height - 0.5;
    setTilt({ rx: Math.max(-8, Math.min(8, -py * 12)), ry: Math.max(-10, Math.min(10, px * 14)) });
  };
  const onTiltLeave = () => setTilt({ rx: 0, ry: 0 });

  return (
    <div className="space-y-3">
      <div
        onPointerMove={onTiltMove}
        onPointerLeave={onTiltLeave}
        className="relative overflow-hidden rounded-2xl border border-sky-400/10 bg-[#0b1626] p-2 select-none"
        style={{ backgroundImage: 'radial-gradient(120% 60% at 50% 0%, rgba(56,189,248,0.16) 0%, rgba(11,22,38,0) 60%), radial-gradient(100% 55% at 50% 108%, rgba(16,122,198,0.35) 0%, rgba(11,22,38,0) 62%)' }}
      >
        <div className="absolute inset-0 bg-[linear-gradient(rgba(148,184,226,0.055)_1px,transparent_1px),linear-gradient(90deg,rgba(148,184,226,0.055)_1px,transparent_1px)] bg-[size:26px_26px] [mask-image:radial-gradient(75%_70%_at_50%_45%,black,transparent)]" />
        <motion.div animate={{ rotateX: tilt.rx, rotateY: tilt.ry }} transition={{ type: 'spring', stiffness: 160, damping: 18 }} style={{ perspective: 1400, transformStyle: 'preserve-3d' }} className="relative">
          <div className="absolute left-1/2 top-2 z-10 -translate-x-1/2">
            <div className="flex items-center gap-1 rounded-full border border-white/10 bg-white/5 p-1 backdrop-blur-sm" role="tablist" aria-label="Front or back view">
              {(['front', 'back'] as ViewSide[]).map((v) => (
                <button key={v} role="tab" aria-selected={side === v} onClick={() => spinTo(v)} className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[11px] font-semibold capitalize transition-all ${side === v ? 'bg-sky-400 text-[#06283d] shadow-[0_0_14px_rgba(56,189,248,0.5)]' : 'text-slate-300 hover:text-white'}`}>
                  {v === 'back' && <RotateCw size={12} />}{v}
                </button>
              ))}
            </div>
          </div>
          <p className="pointer-events-none absolute left-3 top-3 z-10 max-w-[110px] text-[10px] leading-snug text-slate-400">Drag sideways to spin the body</p>
          <div className="relative" style={{ transform: 'translateZ(60px)' }}>
            {webgl === false ? (
              <div className="flex h-[320px] items-center justify-center text-xs text-slate-400">3D unavailable on this device.</div>
            ) : (
              <Canvas shadows dpr={[1, 2]} camera={{ position: [0, 1.1, 4.4], fov: 38 }} className="h-[320px] w-full cursor-grab touch-none sm:h-[380px] active:cursor-grabbing" aria-label={`${model} body in 3D. Drag to spin, tap a glowing marker to pick that area.`}>
                <Suspense fallback={null}>
                  <Scene model={model} side={side} selectedRegions={selectedRegions} hovered={hovered} onHover={setHovered} onTap={tapRegion} onSettledSide={settleSide} yawRef={yawRef} />
                </Suspense>
              </Canvas>
            )}
          </div>
          <p className="pointer-events-none absolute bottom-2 left-0 right-0 z-10 text-center text-[11px] text-slate-400">{selectedRegions.length ? `${selectedRegions.length} area${selectedRegions.length > 1 ? 's' : ''} active — tap again to clear` : 'Tap a glowing marker, or use the list below'}</p>
        </motion.div>
      </div>
      <div className="flex flex-wrap gap-2">
        {regions3d.map((region) => {
          const isSelected = selectedRegions.includes(region.id);
          return (
            <button key={region.id} onClick={() => onSelectRegion(region.id)} aria-pressed={isSelected} className={`flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition-all ${isSelected ? 'border-transparent text-white shadow-sm' : 'border-sahaay-deep/12 bg-white/70 text-ink-600 hover:bg-white'}`} style={isSelected ? { background: region.accent } : undefined}>
              <span className="h-2 w-2 rounded-full" style={{ background: isSelected ? '#ffffff' : region.accent }} />
              {region.caption}
            </button>
          );
        })}
      </div>
    </div>
  );
}
