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
    color: '#1A56DB',
  },
  {
    num: '02',
    status: 'Pickup Assigned',
    heading: 'Pickup assigned to the nearest vendor',
    body: 'Our ops engine auto-assigns the shipment to a verified pickup partner nearby — no manual coordination, no delays.',
    color: '#1A56DB',
  },
  {
    num: '03',
    status: 'Out for Pickup',
    heading: 'Vendor is on the way',
    body: 'The assigned partner accepts the job and navigates straight to the pickup point, with live status updates synced even on flaky networks.',
    color: '#F59E0B',
  },
  {
    num: '04',
    status: 'Picked Up',
    heading: 'Shipment picked up, proof captured',
    body: 'At the doorstep, the vendor captures a photo, weight, and shipper signature — proof of pickup is logged instantly.',
    color: '#F59E0B',
  },
  {
    num: '05',
    status: 'At Hub',
    heading: 'Arrived at the origin hub',
    body: 'The shipment is scanned in at the Whitefield hub. Any mismatch against the pickup manifest is flagged immediately.',
    color: '#F59E0B',
  },
  {
    num: '06',
    status: 'Processed',
    heading: 'Weighed, verified, and sorted',
    body: 'The shipment is weighed, verified against the declared weight, sorted by destination lane, and bagged into a manifest.',
    color: '#16A34A',
  },
  {
    num: '07',
    status: 'Handed Over',
    heading: 'Handed over to line-haul',
    body: 'The sealed manifest is handed to our line-haul partner with a signed confirmation — first-mile responsibility complete.',
    color: '#16A34A',
  },
] as const;

// ─── Scene builder ────────────────────────────────────────────────────────────

function buildScene(canvas: HTMLCanvasElement) {
  const W = canvas.clientWidth || window.innerWidth;
  const H = canvas.clientHeight || window.innerHeight;

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(W, H, false);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.1;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#dce8f5');
  scene.fog = new THREE.Fog('#dce8f5', 22, 48);

  const camera = new THREE.PerspectiveCamera(42, W / H, 0.1, 200);
  // Start in isometric position over path start
  camera.position.set(-6 + 8, 11, 8);
  camera.lookAt(-6, 0, 0);

  // ── Lights ──
  scene.add(new THREE.AmbientLight('#c8d8f0', 3.0));

  const sun = new THREE.DirectionalLight('#ffffff', 2.2);
  sun.position.set(15, 28, 12);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.camera.near = 1;
  sun.shadow.camera.far = 80;
  sun.shadow.camera.left = -25;
  sun.shadow.camera.right = 25;
  sun.shadow.camera.top = 25;
  sun.shadow.camera.bottom = -25;
  sun.shadow.bias = -0.0005;
  scene.add(sun);

  // Cool fill from opposite side
  const fill = new THREE.DirectionalLight('#99aadd', 0.7);
  fill.position.set(-12, 6, -6);
  scene.add(fill);

  // ── Ground ──
  const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(80, 40),
    new THREE.MeshLambertMaterial({ color: '#c8d8e8' })
  );
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  scene.add(ground);

  // Subtle grid
  const grid = new THREE.GridHelper(80, 40, '#aabbd0', '#aabbd0');
  (grid.material as THREE.Material & { opacity: number; transparent: boolean }).opacity = 0.18;
  (grid.material as THREE.Material & { transparent: boolean }).transparent = true;
  grid.position.y = 0.01;
  scene.add(grid);

  // ── Path ──
  const waypoints = [
    new THREE.Vector3(-6, 0.05, 0),
    new THREE.Vector3(-4, 0.05, -2),
    new THREE.Vector3(-2, 0.05, 1.5),
    new THREE.Vector3(0, 0.05, -1),
    new THREE.Vector3(2, 0.05, 2),
    new THREE.Vector3(4, 0.05, -1.5),
    new THREE.Vector3(6, 0.05, 0),
  ];

  const curve = new THREE.CatmullRomCurve3(waypoints, false, 'catmullrom', 0.5);
  const NPTS = 320;
  const curvePoints = curve.getPoints(NPTS);

  // Ghost full route
  const ghostGeo = new THREE.BufferGeometry().setFromPoints(curvePoints);
  scene.add(
    new THREE.Line(
      ghostGeo,
      new THREE.LineBasicMaterial({ color: '#8899bb', opacity: 0.22, transparent: true })
    )
  );

  // Glow halo line (drawn progressively)
  const haloGeo = new THREE.BufferGeometry().setFromPoints(curvePoints);
  const haloMat = new THREE.LineBasicMaterial({ color: '#1A56DB', opacity: 0.18, transparent: true });
  const haloLine = new THREE.Line(haloGeo, haloMat);
  haloLine.geometry.setDrawRange(0, 0);
  scene.add(haloLine);

  // Core glow line (drawn progressively)
  const coreGeo = new THREE.BufferGeometry().setFromPoints(curvePoints);
  const coreMat = new THREE.LineBasicMaterial({ color: '#1A56DB', opacity: 0.92, transparent: true });
  const coreLine = new THREE.Line(coreGeo, coreMat);
  coreLine.geometry.setDrawRange(0, 0);
  scene.add(coreLine);

  // ── Leading edge ──
  const leadCore = new THREE.Mesh(
    new THREE.SphereGeometry(0.18, 20, 20),
    new THREE.MeshBasicMaterial({ color: '#ffffff' })
  );
  scene.add(leadCore);

  const leadGlow = new THREE.Mesh(
    new THREE.SphereGeometry(0.55, 20, 20),
    new THREE.MeshBasicMaterial({ color: '#1A56DB', transparent: true, opacity: 0.12, side: THREE.BackSide })
  );
  scene.add(leadGlow);

  const leadMidGlow = new THREE.Mesh(
    new THREE.SphereGeometry(0.32, 20, 20),
    new THREE.MeshBasicMaterial({ color: '#1A56DB', transparent: true, opacity: 0.22, side: THREE.BackSide })
  );
  scene.add(leadMidGlow);

  const leadLight = new THREE.PointLight('#1A56DB', 6, 4);
  scene.add(leadLight);

  // ── Waypoint nodes ──
  const nodeMeshes: THREE.Mesh[] = [];
  const nodeRings: THREE.Mesh[] = [];

  waypoints.forEach((pt) => {
    const dot = new THREE.Mesh(
      new THREE.SphereGeometry(0.1, 16, 16),
      new THREE.MeshBasicMaterial({ color: '#99aacc' })
    );
    dot.position.set(pt.x, 0.18, pt.z);
    scene.add(dot);
    nodeMeshes.push(dot);

    const ring = new THREE.Mesh(
      new THREE.RingGeometry(0.2, 0.26, 32),
      new THREE.MeshBasicMaterial({ color: '#99aacc', transparent: true, opacity: 0.3, side: THREE.DoubleSide })
    );
    ring.position.set(pt.x, 0.02, pt.z);
    ring.rotation.x = -Math.PI / 2;
    scene.add(ring);
    nodeRings.push(ring);
  });

  // ── Buildings (clay gray) ──
  const matA = new THREE.MeshLambertMaterial({ color: '#b4c4d6' });
  const matB = new THREE.MeshLambertMaterial({ color: '#c4d4e6' });
  const matC = new THREE.MeshLambertMaterial({ color: '#a8b8ca' });

  function box(x: number, z: number, w: number, h: number, d: number, mat: THREE.Material) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    m.position.set(x, h / 2, z);
    m.castShadow = true;
    m.receiveShadow = true;
    scene.add(m);
  }

  // Cluster near each waypoint — offset from path to not block view
  // Cluster 1 (-6, 0)
  box(-7.2, -3.5, 0.9, 2.8, 0.9, matA); box(-6.5, -4.2, 0.6, 1.6, 0.6, matB); box(-8, -3, 0.5, 3.5, 0.5, matC);
  box(-7, 3, 0.8, 2.2, 0.8, matA); box(-6.2, 3.8, 0.6, 1.4, 0.6, matB);
  // Cluster 2 (-4, -2)
  box(-4.5, -4, 0.8, 2.0, 0.8, matA); box(-3.5, -4.5, 1.0, 1.5, 0.9, matB);
  box(-4.5, 3.5, 0.7, 3.0, 0.7, matC); box(-3.8, 4.2, 0.9, 1.8, 0.8, matA);
  // Cluster 3 (-2, 1.5)
  box(-2.8, 3.8, 0.8, 2.4, 0.8, matA); box(-1.8, 4.5, 1.1, 1.9, 0.9, matB);
  box(-2.5, -3.8, 0.6, 3.2, 0.6, matC); box(-1.5, -4.2, 0.8, 1.6, 0.7, matA);
  // Cluster 4 (0, -1) — central hub, tallest
  box(0.6, -4, 1.6, 2.8, 1.2, matA); box(-0.5, -4.8, 0.9, 2.0, 0.9, matB);
  box(0, 4.5, 1.0, 4.0, 1.0, matC); box(1.0, 5.0, 0.7, 2.5, 0.7, matA);
  // Cluster 5 (2, 2)
  box(1.8, 4.2, 0.8, 2.2, 0.8, matA); box(2.8, 3.8, 0.6, 1.6, 0.6, matB);
  box(1.8, -3.5, 0.7, 2.5, 0.7, matC); box(2.8, -4.2, 0.9, 1.8, 0.8, matA);
  // Cluster 6 (4, -1.5)
  box(3.8, -4, 1.2, 2.0, 0.9, matA); box(5.0, -3.5, 0.6, 2.2, 0.6, matC);
  box(3.8, 3.8, 0.8, 2.8, 0.8, matB); box(4.8, 4.5, 1.0, 1.6, 0.8, matA);
  // Cluster 7 (6, 0) — destination
  box(7.2, -3.5, 1.0, 2.4, 1.0, matA); box(6.5, 3.0, 0.7, 3.2, 0.7, matC);
  box(7.8, 3.8, 0.8, 2.0, 0.8, matB); box(6.5, -4.2, 0.9, 1.5, 0.9, matA);

  // ── Resize ──
  function onResize() {
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  window.addEventListener('resize', onResize);

  // ── Render loop ──
  let animId = 0;
  let elapsed = 0;

  function animate() {
    animId = requestAnimationFrame(animate);
    elapsed += 0.016;
    // Pulse leading edge
    const pulse = 1 + 0.12 * Math.sin(elapsed * 3);
    leadGlow.scale.setScalar(pulse);
    leadMidGlow.scale.setScalar(pulse * 0.9);
    renderer.render(scene, camera);
  }
  animate();

  // ── Stage colors ──
  const STAGE_COLORS = ['#1A56DB', '#1A56DB', '#F59E0B', '#F59E0B', '#F59E0B', '#16A34A', '#16A34A'];

  // ── Progress update (called by ScrollTrigger) ──
  function updateProgress(progress: number) {
    const stageF = Math.min(progress * 7, 6.9999);
    const stageIdx = Math.floor(stageF);
    const globalT = Math.min(progress, 0.9999);

    const color = new THREE.Color(STAGE_COLORS[stageIdx]);

    // Draw path forward
    const drawCount = Math.floor(progress * NPTS) + 2;
    haloLine.geometry.setDrawRange(0, drawCount);
    coreLine.geometry.setDrawRange(0, drawCount);
    haloMat.color.copy(color);
    coreMat.color.copy(color);

    // Leading edge position
    const leadPt = curve.getPoint(globalT);
    const leadY = 0.3 + 0.06 * Math.sin(elapsed * 3);
    leadCore.position.set(leadPt.x, leadY, leadPt.z);
    leadGlow.position.copy(leadCore.position);
    leadMidGlow.position.copy(leadCore.position);
    leadLight.position.copy(leadCore.position);
    leadCore.material.color.copy(color);
    (leadGlow.material as THREE.MeshBasicMaterial).color.copy(color);
    (leadMidGlow.material as THREE.MeshBasicMaterial).color.copy(color);
    leadLight.color.copy(color);

    // Nodes
    nodeMeshes.forEach((node, i) => {
      const nm = node.material as THREE.MeshBasicMaterial;
      const rm = nodeRings[i].material as THREE.MeshBasicMaterial;
      if (i < stageIdx) {
        const c = new THREE.Color(STAGE_COLORS[i]);
        nm.color.copy(c); rm.color.copy(c); rm.opacity = 0.55;
      } else if (i === stageIdx) {
        nm.color.copy(color); rm.color.copy(color); rm.opacity = 0.75;
      } else {
        nm.color.set('#99aacc'); rm.color.set('#99aacc'); rm.opacity = 0.2;
      }
    });

    // Isometric camera dolly: follow leadPt along path
    const camTarget = new THREE.Vector3(leadPt.x, 0, leadPt.z);
    const desiredCamPos = camTarget.clone().add(new THREE.Vector3(8, 11, 8));
    camera.position.lerp(desiredCamPos, 0.05);
    camera.lookAt(camTarget);
  }

  function destroy() {
    cancelAnimationFrame(animId);
    window.removeEventListener('resize', onResize);
    renderer.dispose();
  }

  return { updateProgress, destroy };
}

// ─── Component ────────────────────────────────────────────────────────────────

export default function ParcelJourneySection() {
  const sectionRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const sceneRef = useRef<ReturnType<typeof buildScene> | null>(null);
  const [activeStage, setActiveStage] = useState(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const id = requestAnimationFrame(() => {
      sceneRef.current = buildScene(canvas);
    });
    return () => {
      cancelAnimationFrame(id);
      sceneRef.current?.destroy();
    };
  }, []);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    const st = ScrollTrigger.create({
      trigger: section,
      start: 'top top',
      end: `+=${7 * 100}vh`,
      pin: true,
      scrub: 1.2,
      onUpdate(self) {
        sceneRef.current?.updateProgress(self.progress);
        setActiveStage(Math.min(Math.floor(self.progress * 7), 6));
      },
    });
    return () => { st.kill(); };
  }, []);

  return (
    <section
      ref={sectionRef}
      className="relative w-full overflow-hidden"
      style={{ height: '100vh', background: '#dce8f5' }}
    >
      {/* Full-width Three.js canvas */}
      <canvas
        ref={canvasRef}
        className="absolute inset-0 w-full h-full block"
      />

      {/* ── Top header overlay ── */}
      <div className="absolute top-0 left-0 right-0 z-20 px-10 pt-8 pointer-events-none">
        <p
          className="text-xs font-semibold tracking-[0.2em] uppercase mb-2"
          style={{ color: '#1A56DB' }}
        >
          First-Mile Journey
        </p>
        <h2
          className="text-3xl font-black tracking-tight"
          style={{ color: '#0f172a', fontFamily: 'Inter, sans-serif' }}
        >
          Every parcel. Every step.{' '}
          <span style={{ color: '#F59E0B' }}>Tracked.</span>
        </h2>
      </div>

      {/* ── Bottom-left accordion stepper ── */}
      <div
        className="absolute bottom-8 left-8 z-20 flex flex-col"
        style={{ width: 340 }}
      >
        {STAGES.map((s, i) => {
          const isActive = i === activeStage;
          const isDone = i < activeStage;
          return (
            <div
              key={i}
              className="transition-all duration-300 rounded-2xl overflow-hidden mb-1"
              style={{
                background: isActive
                  ? 'rgba(255,255,255,0.90)'
                  : 'transparent',
                backdropFilter: isActive ? 'blur(10px)' : 'none',
                padding: isActive ? '14px 18px' : '5px 18px',
              }}
            >
              {/* Row header */}
              <div className="flex items-center gap-3">
                <span
                  className="font-bold text-xs flex-shrink-0"
                  style={{
                    color: isDone ? s.color : isActive ? '#0f172a' : '#94a3b8',
                    minWidth: 18,
                  }}
                >
                  {isDone ? '✓' : s.num}
                </span>
                <span
                  className="font-semibold"
                  style={{
                    fontSize: isActive ? '0.875rem' : '0.78rem',
                    color: isDone ? s.color : isActive ? '#0f172a' : '#94a3b8',
                    transition: 'font-size 0.3s',
                  }}
                >
                  {s.status}
                </span>
              </div>

              {/* Expanded body */}
              {isActive && (
                <div
                  style={{
                    marginTop: 10,
                    paddingLeft: 28,
                    borderLeft: `2.5px solid ${s.color}`,
                  }}
                >
                  <p
                    className="font-bold mb-1"
                    style={{ fontSize: '0.78rem', color: '#0f172a' }}
                  >
                    {s.heading}
                  </p>
                  <p
                    className="leading-relaxed"
                    style={{ fontSize: '0.72rem', color: '#64748b' }}
                  >
                    {s.body}
                  </p>
                </div>
              )}
            </div>
          );
        })}

        {/* Scroll hint */}
        {activeStage === 0 && (
          <div
            className="flex items-center gap-2 mt-3 px-1"
            style={{ color: '#64748b' }}
          >
            <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
              <path
                d="M8 3v10M8 13l-3-3M8 13l3-3"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            <span style={{ fontSize: '0.72rem' }}>Scroll to follow the journey</span>
          </div>
        )}
      </div>

      {/* ── Stage counter top-right ── */}
      <div
        className="absolute top-8 right-10 z-20 flex items-center gap-2 pointer-events-none"
      >
        {STAGES.map((_, i) => (
          <div
            key={i}
            className="rounded-full transition-all duration-500"
            style={{
              width: i === activeStage ? 20 : 7,
              height: 7,
              background:
                i < activeStage
                  ? STAGES[i].color
                  : i === activeStage
                  ? STAGES[i].color
                  : '#c8d8e8',
            }}
          />
        ))}
      </div>
    </section>
  );
}
