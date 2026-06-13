import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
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

const STAGE_COLORS = ['#1A56DB', '#1A56DB', '#F59E0B', '#F59E0B', '#F59E0B', '#16A34A', '#16A34A'];

// Selective-bloom layer
const BLOOM_SCENE = 1;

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
  renderer.toneMappingExposure = 1.0;

  const scene = new THREE.Scene();
  const BG = new THREE.Color('#dce8f5');
  scene.background = BG;
  scene.fog = new THREE.Fog('#dce8f5', 20, 50);

  const camera = new THREE.PerspectiveCamera(42, W / H, 0.1, 200);
  camera.position.set(-6 + 8, 11, 8);
  camera.lookAt(-6, 0, 0);

  // ── Bloom layer setup ──
  const bloomLayer = new THREE.Layers();
  bloomLayer.set(BLOOM_SCENE);

  // ── Lights ──
  scene.add(new THREE.AmbientLight('#c8d8f0', 2.6));

  const sun = new THREE.DirectionalLight('#ffffff', 2.4);
  sun.position.set(14, 26, 12);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.camera.near = 1;
  sun.shadow.camera.far = 80;
  sun.shadow.camera.left = -28;
  sun.shadow.camera.right = 28;
  sun.shadow.camera.top = 28;
  sun.shadow.camera.bottom = -28;
  sun.shadow.bias = -0.0005;
  scene.add(sun);

  const fill = new THREE.DirectionalLight('#aabbee', 0.6);
  fill.position.set(-12, 6, -6);
  scene.add(fill);

  // ── Ground ──
  const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(90, 46),
    new THREE.MeshLambertMaterial({ color: '#cdddec' })
  );
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  scene.add(ground);

  // ── Clay materials ──
  const matA = new THREE.MeshLambertMaterial({ color: '#b6c6d8' });
  const matB = new THREE.MeshLambertMaterial({ color: '#c6d6e8' });
  const matC = new THREE.MeshLambertMaterial({ color: '#aab9cc' });
  const matD = new THREE.MeshLambertMaterial({ color: '#9fb0c4' });
  const accent = new THREE.MeshStandardMaterial({ color: '#6366F1', roughness: 0.5 });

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
  const NPTS = 360;
  const curvePoints = curve.getPoints(NPTS);

  // Ghost full route (non-bloom, faint)
  const ghost = new THREE.Line(
    new THREE.BufferGeometry().setFromPoints(curvePoints),
    new THREE.LineBasicMaterial({ color: '#8ea0bb', opacity: 0.25, transparent: true })
  );
  scene.add(ghost);

  // Glowing beam (tube) — drawn progressively, bloom layer
  const beamMat = new THREE.MeshBasicMaterial({ color: '#1A56DB' });
  const fullTubeGeo = new THREE.TubeGeometry(curve, NPTS, 0.05, 10, false);
  const beam = new THREE.Mesh(fullTubeGeo, beamMat);
  beam.layers.enable(BLOOM_SCENE);
  beam.geometry.setDrawRange(0, 0);
  scene.add(beam);

  // ── Leading edge (bloom) ──
  const leadCore = new THREE.Mesh(
    new THREE.SphereGeometry(0.18, 20, 20),
    new THREE.MeshBasicMaterial({ color: '#ffffff' })
  );
  leadCore.layers.enable(BLOOM_SCENE);
  scene.add(leadCore);

  const leadGlow = new THREE.Mesh(
    new THREE.SphereGeometry(0.5, 20, 20),
    new THREE.MeshBasicMaterial({ color: '#1A56DB', transparent: true, opacity: 0.35, side: THREE.BackSide })
  );
  leadGlow.layers.enable(BLOOM_SCENE);
  scene.add(leadGlow);

  const leadLight = new THREE.PointLight('#1A56DB', 8, 5);
  scene.add(leadLight);

  // ── Energized ground dot-grid (bloom) ──
  const dotCols = 60;
  const dotRows = 26;
  const dotPositions: number[] = [];
  const dotColors: number[] = [];
  for (let i = 0; i < dotCols; i++) {
    for (let j = 0; j < dotRows; j++) {
      const x = -13 + (26 / (dotCols - 1)) * i;
      const z = -6 + (12 / (dotRows - 1)) * j;
      dotPositions.push(x, 0.04, z);
      dotColors.push(0.55, 0.62, 0.74);
    }
  }
  const dotGeo = new THREE.BufferGeometry();
  dotGeo.setAttribute('position', new THREE.Float32BufferAttribute(dotPositions, 3));
  dotGeo.setAttribute('color', new THREE.Float32BufferAttribute(dotColors, 3));
  const dots = new THREE.Points(
    dotGeo,
    new THREE.PointsMaterial({ size: 0.07, vertexColors: true, sizeAttenuation: true })
  );
  dots.layers.enable(BLOOM_SCENE);
  scene.add(dots);
  const dotCount = dotPositions.length / 3;

  // ── Waypoint node rings ──
  const nodeRings: THREE.Mesh[] = [];
  const nodeDots: THREE.Mesh[] = [];
  waypoints.forEach((pt) => {
    const dot = new THREE.Mesh(
      new THREE.SphereGeometry(0.11, 16, 16),
      new THREE.MeshBasicMaterial({ color: '#8ea0bb' })
    );
    dot.position.set(pt.x, 0.16, pt.z);
    dot.layers.enable(BLOOM_SCENE);
    scene.add(dot);
    nodeDots.push(dot);

    const ring = new THREE.Mesh(
      new THREE.RingGeometry(0.22, 0.28, 36),
      new THREE.MeshBasicMaterial({ color: '#8ea0bb', transparent: true, opacity: 0.35, side: THREE.DoubleSide })
    );
    ring.position.set(pt.x, 0.03, pt.z);
    ring.rotation.x = -Math.PI / 2;
    ring.layers.enable(BLOOM_SCENE);
    scene.add(ring);
    nodeRings.push(ring);
  });

  // ── Prop helpers ──────────────────────────────────────────────────────────
  function box(x: number, z: number, w: number, h: number, d: number, mat: THREE.Material) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    m.position.set(x, h / 2, z);
    m.castShadow = true;
    m.receiveShadow = true;
    scene.add(m);
    return m;
  }

  function tower(x: number, z: number, w: number, h: number, mat: THREE.Material) {
    box(x, z, w, h, w, mat);
  }

  // Cooling tower (hyperboloid-ish: cylinder, wider base/top)
  function coolingTower(x: number, z: number) {
    const g = new THREE.CylinderGeometry(0.7, 0.95, 2.6, 24, 1, true);
    const m = new THREE.Mesh(g, matC);
    m.position.set(x, 1.3, z);
    m.castShadow = true;
    scene.add(m);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.7, 0.06, 8, 24), matD);
    rim.position.set(x, 2.6, z);
    rim.rotation.x = Math.PI / 2;
    scene.add(rim);
  }

  // Wind turbine — returns blade group for animation
  const turbineBlades: THREE.Group[] = [];
  function windTurbine(x: number, z: number, scale = 1) {
    const g = new THREE.Group();
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.08, 3 * scale, 12), matB);
    pole.position.y = (1.5 * scale);
    pole.castShadow = true;
    g.add(pole);
    const hub = new THREE.Group();
    hub.position.set(0, 3 * scale, 0.1);
    for (let b = 0; b < 3; b++) {
      const blade = new THREE.Mesh(new THREE.BoxGeometry(0.06, 1.2 * scale, 0.14), matA);
      blade.position.y = 0.6 * scale;
      blade.rotation.z = (b * Math.PI * 2) / 3;
      // rotate around hub center
      const pivot = new THREE.Group();
      pivot.rotation.z = (b * Math.PI * 2) / 3;
      const bb = new THREE.Mesh(new THREE.BoxGeometry(0.06, 1.2 * scale, 0.14), matA);
      bb.position.y = 0.6 * scale;
      pivot.add(bb);
      hub.add(pivot);
    }
    g.add(hub);
    g.position.set(x, 0, z);
    scene.add(g);
    turbineBlades.push(hub);
  }

  // Warehouse with pitched roof
  function warehouse(x: number, z: number, w: number, d: number) {
    box(x, z, w, 1.0, d, matB);
    const roof = new THREE.Mesh(new THREE.CylinderGeometry(0.001, d * 0.62, w, 4, 1), matC);
    roof.rotation.z = Math.PI / 2;
    roof.rotation.y = Math.PI / 4;
    roof.position.set(x, 1.0 + d * 0.31, z);
    roof.scale.z = 1;
    roof.castShadow = true;
    scene.add(roof);
  }

  // Container stack
  function containers(x: number, z: number) {
    const cols = ['#9fb0c4', '#b6c6d8', '#aab9cc'];
    for (let i = 0; i < 3; i++) {
      for (let k = 0; k < 2; k++) {
        const m = new THREE.Mesh(
          new THREE.BoxGeometry(0.9, 0.4, 0.42),
          new THREE.MeshLambertMaterial({ color: cols[(i + k) % 3] })
        );
        m.position.set(x + (i - 1) * 0.46, 0.2 + k * 0.42, z);
        m.castShadow = true;
        scene.add(m);
      }
    }
  }

  // Truck
  function truck(x: number, z: number, rot = 0) {
    const g = new THREE.Group();
    const trailer = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.6, 0.6), matB);
    trailer.position.set(0.1, 0.45, 0);
    trailer.castShadow = true;
    g.add(trailer);
    const cab = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.5, 0.6), matD);
    cab.position.set(-0.85, 0.4, 0);
    cab.castShadow = true;
    g.add(cab);
    g.position.set(x, 0, z);
    g.rotation.y = rot;
    scene.add(g);
  }

  // ── Populate the world (clusters offset from path) ──
  // Cluster 1 — city towers (origin)
  tower(-7.6, -3.6, 0.9, 3.0, matA); tower(-6.7, -4.4, 0.6, 1.7, matB); tower(-8.3, -3.0, 0.5, 3.8, matC);
  tower(-7.0, 3.2, 0.8, 2.4, matA); tower(-6.2, 4.0, 0.6, 1.5, matB); tower(-8.0, 3.6, 0.7, 3.2, matC);
  // central hub building with accent logo
  const hub = box(-6.0, -4.8, 1.4, 2.4, 1.2, matA);
  const logo = new THREE.Mesh(new THREE.SphereGeometry(0.16, 16, 16), accent);
  logo.position.set(hub.position.x, 2.6, hub.position.z + 0.5);
  scene.add(logo);

  // Cluster 2 — warehouses + truck
  warehouse(-4.4, -4.2, 1.6, 1.4);
  warehouse(-3.2, -4.6, 1.4, 1.2);
  truck(-4.2, 3.6, 0.3);
  tower(-3.6, 4.4, 0.8, 2.0, matC);

  // Cluster 3 — cooling towers + wind turbine
  coolingTower(-2.4, 4.0);
  coolingTower(-1.2, 4.4);
  windTurbine(-2.6, -4.0, 1.0);
  windTurbine(-1.4, -4.4, 0.8);

  // Cluster 4 — central hub (tall mixed)
  tower(0.6, -4.2, 1.6, 3.0, matA); tower(-0.4, -4.9, 0.9, 2.1, matB);
  tower(0.0, 4.6, 1.0, 4.2, matC); tower(1.0, 5.1, 0.7, 2.6, matA);
  containers(0.4, 3.6);

  // Cluster 5 — warehouses + containers
  warehouse(1.8, 4.0, 1.6, 1.3);
  containers(2.6, -3.6);
  tower(1.8, -4.4, 0.8, 2.6, matC);

  // Cluster 6 — cooling + turbines
  coolingTower(3.8, -4.0);
  windTurbine(5.0, -3.6, 0.9);
  warehouse(3.8, 3.8, 1.5, 1.2);

  // Cluster 7 — destination hub
  tower(7.4, -3.6, 1.0, 2.6, matA); tower(6.6, 3.2, 0.7, 3.4, matC);
  warehouse(7.6, 3.8, 1.5, 1.3);
  truck(6.6, -4.2, -0.4);
  containers(7.4, 0.6);

  // ── Post-processing: selective bloom ──
  const renderScene = new RenderPass(scene, camera);
  const bloomPass = new UnrealBloomPass(new THREE.Vector2(W, H), 1.1, 0.5, 0.0);
  bloomPass.threshold = 0;
  bloomPass.strength = 0.95;
  bloomPass.radius = 0.5;

  const bloomComposer = new EffectComposer(renderer);
  bloomComposer.renderToScreen = false;
  bloomComposer.addPass(renderScene);
  bloomComposer.addPass(bloomPass);

  const mixPass = new ShaderPass(
    new THREE.ShaderMaterial({
      uniforms: {
        baseTexture: { value: null },
        bloomTexture: { value: bloomComposer.renderTarget2.texture },
      },
      vertexShader: `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform sampler2D baseTexture;
        uniform sampler2D bloomTexture;
        varying vec2 vUv;
        void main() {
          gl_FragColor = texture2D(baseTexture, vUv) + vec4(1.0) * texture2D(bloomTexture, vUv);
        }
      `,
      defines: {},
    }),
    'baseTexture'
  );
  mixPass.needsSwap = true;

  const outputPass = new OutputPass();
  const finalComposer = new EffectComposer(renderer);
  finalComposer.addPass(renderScene);
  finalComposer.addPass(mixPass);
  finalComposer.addPass(outputPass);

  // Dark-material swap for selective bloom
  const darkMaterial = new THREE.MeshBasicMaterial({ color: 'black' });
  const matStore: Record<string, THREE.Material | THREE.Material[]> = {};
  function darkenNonBloom(obj: THREE.Object3D) {
    const mesh = obj as THREE.Mesh;
    if ((mesh.isMesh || (obj as THREE.Line).isLine || (obj as THREE.Points).isPoints) && !bloomLayer.test(obj.layers)) {
      matStore[obj.uuid] = mesh.material;
      mesh.material = darkMaterial;
    }
  }
  function restoreMat(obj: THREE.Object3D) {
    if (matStore[obj.uuid]) {
      (obj as THREE.Mesh).material = matStore[obj.uuid];
      delete matStore[obj.uuid];
    }
  }

  // ── Resize ──
  function onResize() {
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    bloomComposer.setSize(w, h);
    finalComposer.setSize(w, h);
  }
  window.addEventListener('resize', onResize);

  // ── Render loop ──
  let animId = 0;
  let elapsed = 0;
  function animate() {
    animId = requestAnimationFrame(animate);
    elapsed += 0.016;
    leadGlow.scale.setScalar(1 + 0.15 * Math.sin(elapsed * 3));
    turbineBlades.forEach((h) => (h.rotation.z += 0.02));

    // bloom pass: darken non-bloom + black bg/no fog
    scene.traverse(darkenNonBloom);
    scene.background = null;
    const savedFog = scene.fog;
    scene.fog = null;
    renderer.setClearColor(0x000000, 1);
    bloomComposer.render();
    scene.traverse(restoreMat);
    scene.background = BG;
    scene.fog = savedFog;
    finalComposer.render();
  }
  animate();

  // ── Progress update ──
  const tmpColor = new THREE.Color();
  const dotColorAttr = dotGeo.getAttribute('color') as THREE.BufferAttribute;
  const dotPosAttr = dotGeo.getAttribute('position') as THREE.BufferAttribute;

  function updateProgress(progress: number) {
    const stageF = Math.min(progress * 7, 6.9999);
    const stageIdx = Math.floor(stageF);
    const globalT = Math.min(progress, 0.9999);
    tmpColor.set(STAGE_COLORS[stageIdx]);

    // Draw beam forward — tube has NPTS*segments triangles; setDrawRange on index
    const idxCount = fullTubeGeo.index ? fullTubeGeo.index.count : 0;
    beam.geometry.setDrawRange(0, Math.floor(idxCount * progress) + 6);
    beamMat.color.copy(tmpColor);

    // Leading edge
    const leadPt = curve.getPoint(globalT);
    const leadY = 0.3 + 0.06 * Math.sin(elapsed * 3);
    leadCore.position.set(leadPt.x, leadY, leadPt.z);
    leadGlow.position.copy(leadCore.position);
    leadLight.position.copy(leadCore.position);
    (leadGlow.material as THREE.MeshBasicMaterial).color.copy(tmpColor);
    leadLight.color.copy(tmpColor);

    // Nodes
    nodeDots.forEach((dot, i) => {
      const dm = dot.material as THREE.MeshBasicMaterial;
      const rm = nodeRings[i].material as THREE.MeshBasicMaterial;
      if (i < stageIdx) {
        const c = new THREE.Color(STAGE_COLORS[i]);
        dm.color.copy(c); rm.color.copy(c); rm.opacity = 0.6;
      } else if (i === stageIdx) {
        dm.color.copy(tmpColor); rm.color.copy(tmpColor); rm.opacity = 0.85;
      } else {
        dm.color.set('#8ea0bb'); rm.color.set('#8ea0bb'); rm.opacity = 0.25;
      }
    });

    // Energize dots near the lead point
    for (let i = 0; i < dotCount; i++) {
      const dx = dotPosAttr.getX(i) - leadPt.x;
      const dz = dotPosAttr.getZ(i) - leadPt.z;
      const dist = Math.sqrt(dx * dx + dz * dz);
      if (dist < 2.2) {
        const k = 1 - dist / 2.2;
        dotColorAttr.setXYZ(
          i,
          0.55 + (tmpColor.r - 0.55) * k,
          0.62 + (tmpColor.g - 0.62) * k,
          0.74 + (tmpColor.b - 0.74) * k
        );
      } else {
        dotColorAttr.setXYZ(i, 0.55, 0.62, 0.74);
      }
    }
    dotColorAttr.needsUpdate = true;

    // Isometric camera dolly following lead
    const camTarget = new THREE.Vector3(leadPt.x, 0, leadPt.z);
    const desired = camTarget.clone().add(new THREE.Vector3(8, 11, 8));
    camera.position.lerp(desired, 0.06);
    camera.lookAt(camTarget);
  }

  function destroy() {
    cancelAnimationFrame(animId);
    window.removeEventListener('resize', onResize);
    bloomComposer.dispose();
    finalComposer.dispose();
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
      sceneRef.current.updateProgress(0);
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
      <canvas ref={canvasRef} className="absolute inset-0 w-full h-full block" />

      {/* ── Top nav bar ── */}
      <div className="absolute top-0 left-0 right-0 z-20 flex items-center justify-between px-10 py-5">
        <div className="flex items-center gap-7 text-xs font-semibold tracking-wide" style={{ color: '#0f172a' }}>
          <span className="opacity-70">FIRST MILE</span>
          <span className="opacity-70 hidden md:inline">NETWORK</span>
        </div>
        <span
          className="text-lg font-black tracking-[0.25em]"
          style={{ color: '#0f172a', fontFamily: 'Inter, sans-serif' }}
        >
          BOBBA
        </span>
        <div className="flex items-center gap-3">
          <button
            className="text-xs font-semibold px-4 py-2 rounded-full"
            style={{ color: '#0f172a', border: '1px solid rgba(15,23,42,0.2)' }}
          >
            Track
          </button>
          <button
            className="text-xs font-semibold px-4 py-2 rounded-full text-white"
            style={{ background: '#0f172a' }}
          >
            Book a pickup
          </button>
        </div>
      </div>

      {/* ── Section title ── */}
      <div className="absolute z-20 pointer-events-none" style={{ top: 88, left: 40 }}>
        <p className="text-xs font-semibold tracking-[0.2em] uppercase mb-2" style={{ color: '#1A56DB' }}>
          First-Mile Journey
        </p>
        <h2
          className="text-3xl font-black tracking-tight"
          style={{ color: '#0f172a', fontFamily: 'Inter, sans-serif' }}
        >
          Every parcel. Every step. <span style={{ color: '#F59E0B' }}>Tracked.</span>
        </h2>
      </div>

      {/* ── Bottom-left accordion stepper ── */}
      <div className="absolute bottom-8 left-8 z-20 flex flex-col" style={{ width: 350 }}>
        {STAGES.map((s, i) => {
          const isActive = i === activeStage;
          const isDone = i < activeStage;
          return (
            <div
              key={i}
              className="transition-all duration-300 rounded-2xl overflow-hidden mb-1"
              style={{
                background: isActive ? 'rgba(255,255,255,0.92)' : 'transparent',
                backdropFilter: isActive ? 'blur(10px)' : 'none',
                boxShadow: isActive ? '0 8px 30px rgba(15,23,42,0.12)' : 'none',
                padding: isActive ? '14px 18px' : '5px 18px',
              }}
            >
              <div className="flex items-center gap-3">
                <span
                  className="font-bold text-xs flex-shrink-0"
                  style={{ color: isDone ? s.color : isActive ? '#0f172a' : '#94a3b8', minWidth: 18 }}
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
              {isActive && (
                <div style={{ marginTop: 10, paddingLeft: 28, borderLeft: `2.5px solid ${s.color}` }}>
                  <p className="font-bold mb-1" style={{ fontSize: '0.78rem', color: '#0f172a' }}>
                    {s.heading}
                  </p>
                  <p className="leading-relaxed" style={{ fontSize: '0.72rem', color: '#64748b' }}>
                    {s.body}
                  </p>
                </div>
              )}
            </div>
          );
        })}
        {activeStage === 0 && (
          <div className="flex items-center gap-2 mt-3 px-1" style={{ color: '#64748b' }}>
            <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
              <path d="M8 3v10M8 13l-3-3M8 13l3-3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            <span style={{ fontSize: '0.72rem' }}>Scroll to follow the journey</span>
          </div>
        )}
      </div>

      {/* ── Progress dots top-right (under nav) ── */}
      <div className="absolute z-20 flex items-center gap-2 pointer-events-none" style={{ top: 96, right: 40 }}>
        {STAGES.map((_, i) => (
          <div
            key={i}
            className="rounded-full transition-all duration-500"
            style={{
              width: i === activeStage ? 20 : 7,
              height: 7,
              background: i <= activeStage ? STAGES[i].color : '#c2d2e2',
            }}
          />
        ))}
      </div>
    </section>
  );
}
