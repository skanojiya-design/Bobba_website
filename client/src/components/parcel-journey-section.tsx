import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

// ─── Stage data ───────────────────────────────────────────────────────────────

const STAGES = [
  {
    num: '01',
    status: 'Booked',
    heading: 'Booking confirmed, AWB generated',
    body: 'Priya Sharma books a pickup from her store in Koramangala. Bobba Express instantly generates AWB BX2026004821 with a freight estimate and confirmed pickup window.',
    chipColor: '#1A56DB',
    chipBg: 'rgba(26,86,219,0.15)',
  },
  {
    num: '02',
    status: 'Pickup Assigned',
    heading: 'Pickup assigned to the nearest vendor',
    body: 'Our ops engine auto-assigns the shipment to a verified pickup partner nearby — no manual coordination, no delays.',
    chipColor: '#1A56DB',
    chipBg: 'rgba(26,86,219,0.15)',
  },
  {
    num: '03',
    status: 'Out for Pickup',
    heading: 'Vendor is on the way',
    body: 'The assigned partner accepts the job and navigates straight to the pickup point, with live status updates synced even on flaky networks.',
    chipColor: '#F59E0B',
    chipBg: 'rgba(245,158,11,0.15)',
  },
  {
    num: '04',
    status: 'Picked Up',
    heading: 'Shipment picked up, proof captured',
    body: 'At the doorstep, the vendor captures a photo, weight, and shipper signature — proof of pickup is logged instantly.',
    chipColor: '#F59E0B',
    chipBg: 'rgba(245,158,11,0.15)',
  },
  {
    num: '05',
    status: 'At Hub',
    heading: 'Arrived at the origin hub',
    body: 'The shipment is scanned in at the Whitefield hub. Any mismatch against the pickup manifest is flagged immediately.',
    chipColor: '#F59E0B',
    chipBg: 'rgba(245,158,11,0.15)',
  },
  {
    num: '06',
    status: 'Processed',
    heading: 'Weighed, verified, and sorted',
    body: 'The shipment is weighed, verified against the declared weight, sorted by destination lane, and bagged into a manifest.',
    chipColor: '#F59E0B',
    chipBg: 'rgba(245,158,11,0.15)',
  },
  {
    num: '07',
    status: 'Handed Over',
    heading: 'Handed over to line-haul',
    body: 'The sealed manifest is handed to our line-haul partner with a signed confirmation — first-mile responsibility complete.',
    chipColor: '#16A34A',
    chipBg: 'rgba(22,163,74,0.15)',
  },
] as const;

// ─── Camera waypoints for each stage ──────────────────────────────────────────

const CAM_POSITIONS: [number, number, number][] = [
  [-4, 3, 6],
  [-2.5, 2.5, 5.5],
  [-1, 3, 6],
  [0.5, 2.8, 5.5],
  [2, 3, 6],
  [3.5, 2.5, 5.5],
  [4.5, 3, 6],
];

const CAM_TARGETS: [number, number, number][] = [
  [-3, 0, 0],
  [-2, 0, 0],
  [-1, 0, 0],
  [0, 0, 0],
  [1, 0, 0],
  [2.5, 0, 0],
  [3.5, 0, 0],
];

// ─── Three.js scene builder ────────────────────────────────────────────────────

function buildScene(canvas: HTMLCanvasElement) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(canvas.clientWidth, canvas.clientHeight);
  renderer.shadowMap.enabled = true;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.2;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#0a0f1e');
  scene.fog = new THREE.FogExp2('#0a0f1e', 0.04);

  const camera = new THREE.PerspectiveCamera(
    55,
    canvas.clientWidth / canvas.clientHeight,
    0.1,
    200
  );
  camera.position.set(...CAM_POSITIONS[0]);
  camera.lookAt(...CAM_TARGETS[0]);

  // ── Ambient + directional light ──
  scene.add(new THREE.AmbientLight('#1a2a4a', 2));
  const dirLight = new THREE.DirectionalLight('#ffffff', 0.8);
  dirLight.position.set(5, 8, 4);
  dirLight.castShadow = true;
  scene.add(dirLight);

  // ── Stars ──
  const starGeo = new THREE.BufferGeometry();
  const starCount = 1500;
  const starPos = new Float32Array(starCount * 3);
  for (let i = 0; i < starCount * 3; i++) {
    starPos[i] = (Math.random() - 0.5) * 120;
  }
  starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
  const starMat = new THREE.PointsMaterial({ color: '#8899cc', size: 0.12, transparent: true, opacity: 0.7 });
  scene.add(new THREE.Points(starGeo, starMat));

  // ── Grid floor ──
  const grid = new THREE.GridHelper(30, 30, '#111a33', '#111a33');
  grid.position.y = -1.8;
  scene.add(grid);

  // ── Path waypoints ──
  const waypoints: THREE.Vector3[] = [
    new THREE.Vector3(-5, 0, 0),
    new THREE.Vector3(-3.2, 0.6, 0.3),
    new THREE.Vector3(-1.5, 0.2, -0.2),
    new THREE.Vector3(0, 0.8, 0.2),
    new THREE.Vector3(1.5, 0.2, -0.2),
    new THREE.Vector3(3.2, 0.6, 0.3),
    new THREE.Vector3(5, 0, 0),
  ];

  const curve = new THREE.CatmullRomCurve3(waypoints, false, 'catmullrom', 0.5);
  const curvePoints = curve.getPoints(200);

  // Core tube
  const coreGeo = new THREE.TubeGeometry(curve, 200, 0.03, 8, false);
  const coreMat = new THREE.MeshBasicMaterial({ color: '#1A56DB', transparent: true, opacity: 0.5 });
  const coreTube = new THREE.Mesh(coreGeo, coreMat);
  scene.add(coreTube);

  // Glow tube — we'll update color per-segment via vertex colors approach;
  // simpler: use per-segment LineSegments with individual colors
  const NUM_SEGMENTS = 6; // segments between 7 nodes
  const segmentLines: THREE.Line[] = [];

  for (let seg = 0; seg < NUM_SEGMENTS; seg++) {
    const tStart = seg / NUM_SEGMENTS;
    const tEnd = (seg + 1) / NUM_SEGMENTS;
    const pts: THREE.Vector3[] = [];
    for (let i = 0; i <= 30; i++) {
      pts.push(curve.getPoint(tStart + (tEnd - tStart) * (i / 30)));
    }
    const geo = new THREE.BufferGeometry().setFromPoints(pts);
    const mat = new THREE.LineBasicMaterial({ color: '#0d1530', linewidth: 2, transparent: true, opacity: 0.6 });
    const line = new THREE.Line(geo, mat);
    segmentLines.push(line);
    scene.add(line);
  }

  // ── Node spheres ──
  const nodeGroup = new THREE.Group();
  const nodeMeshes: THREE.Mesh[] = [];
  const haloMeshes: THREE.Mesh[] = [];

  waypoints.forEach((pt) => {
    const nodeGeo = new THREE.SphereGeometry(0.12, 16, 16);
    const nodeMat = new THREE.MeshStandardMaterial({
      color: '#1a2a4a',
      emissive: '#0d1530',
      emissiveIntensity: 1,
      roughness: 0.3,
      metalness: 0.8,
    });
    const node = new THREE.Mesh(nodeGeo, nodeMat);
    node.position.copy(pt);
    nodeGroup.add(node);
    nodeMeshes.push(node);

    // Ring halo
    const ringGeo = new THREE.TorusGeometry(0.22, 0.015, 8, 32);
    const ringMat = new THREE.MeshBasicMaterial({ color: '#1a2a4a', transparent: true, opacity: 0.5 });
    const ring = new THREE.Mesh(ringGeo, ringMat);
    ring.position.copy(pt);
    ring.rotation.x = Math.PI / 2;
    nodeGroup.add(ring);
    haloMeshes.push(ring);
  });
  scene.add(nodeGroup);

  // ── Parcel mesh ──
  const parcelGroup = new THREE.Group();

  // Box body
  const boxGeo = new THREE.BoxGeometry(0.35, 0.25, 0.28);
  const boxMat = new THREE.MeshStandardMaterial({
    color: '#F59E0B',
    emissive: '#cc7700',
    emissiveIntensity: 0.4,
    roughness: 0.4,
    metalness: 0.1,
  });
  const box = new THREE.Mesh(boxGeo, boxMat);
  parcelGroup.add(box);

  // Tape cross (two thin planes)
  const tapeMat = new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.9 });
  const tape1Geo = new THREE.BoxGeometry(0.36, 0.04, 0.04);
  const tape1 = new THREE.Mesh(tape1Geo, tapeMat);
  tape1.position.z = 0.145;
  parcelGroup.add(tape1);

  const tape2Geo = new THREE.BoxGeometry(0.04, 0.26, 0.04);
  const tape2 = new THREE.Mesh(tape2Geo, tapeMat);
  tape2.position.z = 0.145;
  parcelGroup.add(tape2);

  // Emissive glow sphere
  const glowGeo = new THREE.SphereGeometry(0.35, 16, 16);
  const glowMat = new THREE.MeshBasicMaterial({
    color: '#F59E0B',
    transparent: true,
    opacity: 0.08,
    side: THREE.BackSide,
  });
  const glowSphere = new THREE.Mesh(glowGeo, glowMat);
  parcelGroup.add(glowSphere);

  // Point light attached to parcel
  const parcelLight = new THREE.PointLight('#F59E0B', 8, 4);
  parcelGroup.add(parcelLight);

  parcelGroup.position.copy(waypoints[0]);
  parcelGroup.position.y += 0.3;
  scene.add(parcelGroup);

  // ── Resize handler ──
  function onResize() {
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    renderer.setSize(w, h);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  window.addEventListener('resize', onResize);

  // ── Animation loop ──
  let animId = 0;
  function animate() {
    animId = requestAnimationFrame(animate);
    // Gentle parcel bob
    parcelGroup.rotation.y += 0.008;
    // Halo pulse
    const t = Date.now() * 0.001;
    haloMeshes.forEach((h, i) => {
      h.scale.setScalar(1 + 0.06 * Math.sin(t * 1.5 + i));
    });
    renderer.render(scene, camera);
  }
  animate();

  // ── Public update function ──
  function updateProgress(progress: number) {
    // progress 0→1 across all 7 stages

    const stageIndex = Math.floor(progress * 7);
    const clampedStage = Math.min(stageIndex, 6);
    const localT = (progress * 7) - clampedStage;
    const globalT = Math.min(progress, 0.9999);

    // Move parcel along curve with slight hover offset
    const pt = curve.getPoint(globalT);
    parcelGroup.position.set(pt.x, pt.y + 0.3, pt.z);
    parcelLight.position.set(0, 0, 0);

    // Segment coloring
    segmentLines.forEach((line, seg) => {
      const mat = line.material as THREE.LineBasicMaterial;
      if (seg < clampedStage) {
        mat.color.set('#1A56DB');
        mat.opacity = 0.9;
      } else if (seg === clampedStage) {
        // Interpolate blue → amber based on localT
        const c = new THREE.Color('#1A56DB').lerp(new THREE.Color('#F59E0B'), localT);
        mat.color.set(c);
        mat.opacity = 0.9;
      } else {
        mat.color.set('#0d1530');
        mat.opacity = 0.4;
      }
      mat.needsUpdate = true;
    });

    // Node coloring
    nodeMeshes.forEach((node, i) => {
      const nodeMat = node.material as THREE.MeshStandardMaterial;
      const haloMat = haloMeshes[i].material as THREE.MeshBasicMaterial;
      if (i < clampedStage) {
        nodeMat.color.set('#1A56DB');
        nodeMat.emissive.set('#0033aa');
        haloMat.color.set('#1A56DB');
        haloMat.opacity = 0.6;
      } else if (i === clampedStage) {
        nodeMat.color.set('#F59E0B');
        nodeMat.emissive.set('#aa5500');
        haloMat.color.set('#F59E0B');
        haloMat.opacity = 0.7;
      } else {
        nodeMat.color.set('#1a2a4a');
        nodeMat.emissive.set('#0d1530');
        haloMat.color.set('#1a2a4a');
        haloMat.opacity = 0.3;
      }
    });

    // Camera interpolation between presets
    const camIdx = clampedStage;
    const nextCamIdx = Math.min(clampedStage + 1, 6);
    const camPos = new THREE.Vector3(...CAM_POSITIONS[camIdx]).lerp(
      new THREE.Vector3(...CAM_POSITIONS[nextCamIdx]),
      localT
    );
    const camTgt = new THREE.Vector3(...CAM_TARGETS[camIdx]).lerp(
      new THREE.Vector3(...CAM_TARGETS[nextCamIdx]),
      localT
    );
    camera.position.lerp(camPos, 0.06);
    camera.lookAt(camTgt);
  }

  function destroy() {
    cancelAnimationFrame(animId);
    window.removeEventListener('resize', onResize);
    renderer.dispose();
  }

  return { updateProgress, destroy, curvePoints };
}

// ─── Component ────────────────────────────────────────────────────────────────

export default function ParcelJourneySection() {
  const sectionRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const sceneRef = useRef<ReturnType<typeof buildScene> | null>(null);

  const [activeStage, setActiveStage] = useState(0);
  const [contentKey, setContentKey] = useState(0);
  const [showHint, setShowHint] = useState(true);

  const stage = STAGES[activeStage];

  // Build Three.js scene once
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    // Wait for paint
    const id = requestAnimationFrame(() => {
      sceneRef.current = buildScene(canvas);
    });
    return () => {
      cancelAnimationFrame(id);
      sceneRef.current?.destroy();
    };
  }, []);

  // ScrollTrigger
  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const proxy = { progress: 0 };

    const st = ScrollTrigger.create({
      trigger: section,
      start: 'top top',
      end: `+=${7 * 100}vh`,
      pin: true,
      scrub: 1,
      onUpdate(self) {
        const p = self.progress;
        proxy.progress = p;

        // Update 3D scene
        sceneRef.current?.updateProgress(p);

        // Update active stage
        const idx = Math.min(Math.floor(p * 7), 6);
        setActiveStage(prev => {
          if (prev !== idx) {
            setContentKey(k => k + 1);
            if (idx > 0) setShowHint(false);
          }
          return idx;
        });
      },
    });

    return () => {
      st.kill();
    };
  }, []);

  const completedColor = '#1A56DB';

  return (
    <section
      ref={sectionRef}
      className="relative w-full overflow-hidden"
      style={{ height: '100vh', background: '#0a0f1e' }}
    >
      {/* ── Section header ── */}
      <div className="absolute top-0 left-0 right-0 z-20 px-10 pt-8 pointer-events-none">
        <p className="text-xs font-semibold tracking-[0.2em] uppercase mb-2" style={{ color: '#F59E0B' }}>
          First-Mile Journey
        </p>
        <h2
          className="text-3xl font-black tracking-tight"
          style={{ color: '#f1f5f9', fontFamily: 'Inter, sans-serif' }}
        >
          Every parcel. Every step.{' '}
          <span style={{ color: '#1A56DB' }}>Tracked.</span>
        </h2>
      </div>

      {/* ── Left panel ── */}
      <div
        className="absolute top-0 left-0 bottom-0 z-10 flex flex-col justify-center px-10 pb-8"
        style={{ width: '42%', paddingTop: '140px' }}
      >
        {/* Stage nav dots */}
        <div className="flex items-center gap-2 mb-8">
          {STAGES.map((_, i) => (
            <div
              key={i}
              className="rounded-full transition-all duration-300"
              style={{
                height: 8,
                width: i === activeStage ? 24 : 8,
                background: i < activeStage
                  ? completedColor
                  : i === activeStage
                  ? stage.chipColor
                  : '#1e2d4a',
              }}
            />
          ))}
        </div>

        {/* Big step number */}
        <div
          key={`num-${contentKey}`}
          className="fade-slide-up font-black leading-none mb-4"
          style={{
            fontSize: '5rem',
            color: 'rgba(255,255,255,0.06)',
            fontFamily: 'Inter, sans-serif',
            lineHeight: 1,
          }}
        >
          {stage.num}
        </div>

        {/* Status chip */}
        <div
          key={`chip-${contentKey}`}
          className="fade-slide-up inline-flex items-center gap-2 rounded-full px-3 py-1 mb-5 self-start"
          style={{
            background: stage.chipBg,
            border: `1px solid ${stage.chipColor}40`,
            animationDelay: '0.05s',
          }}
        >
          <span
            className="pulse-dot rounded-full"
            style={{ width: 7, height: 7, background: stage.chipColor, display: 'inline-block' }}
          />
          <span className="text-xs font-semibold" style={{ color: stage.chipColor }}>
            {stage.status}
          </span>
        </div>

        {/* Heading */}
        <h3
          key={`h-${contentKey}`}
          className="fade-slide-up font-bold leading-tight mb-4"
          style={{
            fontSize: '1.5rem',
            color: '#f1f5f9',
            fontFamily: 'Inter, sans-serif',
            animationDelay: '0.08s',
          }}
        >
          {stage.heading}
        </h3>

        {/* Body */}
        <p
          key={`b-${contentKey}`}
          className="fade-slide-up text-sm leading-relaxed mb-8"
          style={{ color: '#94a3b8', animationDelay: '0.12s', maxWidth: '380px' }}
        >
          {stage.body}
        </p>

        {/* Sidebar checklist */}
        <div className="flex flex-col gap-2">
          {STAGES.map((s, i) => {
            const isComplete = i < activeStage;
            const isActive = i === activeStage;
            return (
              <div key={i} className="flex items-center gap-3">
                <div
                  className="flex-shrink-0 flex items-center justify-center rounded-full text-xs font-bold transition-all duration-300"
                  style={{
                    width: 22,
                    height: 22,
                    background: isComplete
                      ? completedColor
                      : isActive
                      ? stage.chipColor
                      : 'transparent',
                    border: `1.5px solid ${isComplete ? completedColor : isActive ? stage.chipColor : '#1e2d4a'}`,
                    color: isComplete || isActive ? '#fff' : '#2a3a5a',
                  }}
                >
                  {isComplete ? '✓' : s.num}
                </div>
                <span
                  className="text-xs font-medium transition-colors duration-300"
                  style={{
                    color: isComplete
                      ? completedColor
                      : isActive
                      ? '#f1f5f9'
                      : '#2a3a5a',
                  }}
                >
                  {s.status}
                </span>
              </div>
            );
          })}
        </div>

        {/* Scroll hint */}
        {showHint && (
          <div className="flex items-center gap-2 mt-8" style={{ color: '#4a5a7a' }}>
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
              <path d="M8 3v10M8 13l-3-3M8 13l3-3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
            <span className="text-xs">Scroll to follow the journey</span>
          </div>
        )}
      </div>

      {/* ── Right panel: Three.js canvas ── */}
      <div
        className="absolute top-0 right-0 bottom-0"
        style={{ left: '42%' }}
      >
        {/* Mobile overlay so text stays readable */}
        <div
          className="absolute inset-0 z-10 pointer-events-none md:hidden"
          style={{ background: 'rgba(10,15,30,0.65)' }}
        />
        <canvas
          ref={canvasRef}
          className="w-full h-full block"
          style={{ display: 'block' }}
        />
      </div>

      {/* Right glow edge from 3D into left panel */}
      <div
        className="absolute top-0 bottom-0 pointer-events-none z-10"
        style={{
          left: '42%',
          width: '120px',
          transform: 'translateX(-100%)',
          background: 'linear-gradient(to right, #0a0f1e 0%, transparent 100%)',
        }}
      />
    </section>
  );
}
