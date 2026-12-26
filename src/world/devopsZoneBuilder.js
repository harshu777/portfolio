import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { makeBrushedMetalCanvas, makeHeaderPlaqueCanvas } from "./wpZoneBuilder.js";
import { makeBadgeCanvas } from "./k8sZoneBuilder.js";

const IDLE_AMBER = new THREE.Color("#52340b");
const GOLD_AMBER = new THREE.Color("#F59E0B");
const AI_CYAN = new THREE.Color("#22D3EE");
const mixCol = new THREE.Color();

function roundRectPath(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

function drawDots(ctx, colors = ["#F59E0B", "#22D3EE", "#38BDF8"]) {
  colors.forEach((col, i) => {
    ctx.fillStyle = col;
    ctx.globalAlpha = 0.88;
    ctx.beginPath();
    ctx.arc(40 + i * 26, 34, 8, 0, Math.PI * 2);
    ctx.fill();
  });
  ctx.globalAlpha = 1;
}

function makeAmberBeamHazeCanvas() {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 512;
  const ctx = c.getContext("2d");
  const grad = ctx.createRadialGradient(128, 12, 8, 128, 230, 260);
  grad.addColorStop(0, "rgba(245, 158, 11, 0.30)");
  grad.addColorStop(0.35, "rgba(34, 211, 238, 0.16)");
  grad.addColorStop(0.78, "rgba(34, 211, 238, 0.03)");
  grad.addColorStop(1, "rgba(34, 211, 238, 0.0)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 512);
  return c;
}

function makeWhiteRadialPoolCanvas() {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext("2d");
  const grad = ctx.createRadialGradient(128, 128, 8, 128, 128, 128);
  grad.addColorStop(0, "rgba(255, 255, 255, 0.46)");
  grad.addColorStop(0.45, "rgba(255, 255, 255, 0.14)");
  grad.addColorStop(1, "rgba(255, 255, 255, 0.0)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);
  return c;
}

/**
 * Builds sculpted two-tone 3D DevOps Infinity Loop (∞) geometries (Dev left loop + Ops right loop)
 * with subtle woven center Z depth so the crossover reads cleanly with zero self-intersection.
 */
function buildDevOpsInfinityGeos(track) {
  const buildHalfLoop = (tStart, tEnd, steps = 44) => {
    const pts = [];
    for (let i = 0; i <= steps; i++) {
      const t = tStart + (tEnd - tStart) * (i / steps);
      pts.push(
        new THREE.Vector3(
          0.34 * Math.sin(t),
          0.21 * Math.sin(2 * t),
          0.022 * Math.cos(t)
        )
      );
    }
    const curve = new THREE.CatmullRomCurve3(pts, false, "catmullrom", 0.5);
    return track(new THREE.TubeGeometry(curve, 52, 0.044, 16, false));
  };

  // Left Dev loop (warm brushed gold/ivory) & Right Ops loop (AI Cyan)
  const devLoopGeo = buildHalfLoop(Math.PI, Math.PI * 2);
  const opsLoopGeo = buildHalfLoop(0, Math.PI);

  return [devLoopGeo, opsLoopGeo];
}

/**
 * Builds Chapter 04 (DevOps Engineer & AI Builder — dso.harshal.cloud):
 * Sovereign Prometheus Amber-Gold (#F59E0B) & AI Cyan (#22D3EE) matte brushed-obsidian
 * gateway, 3D DSO Shield pedestal, Terraform+AI workstation, staggered telemetry panels,
 * in-gate CI/CD Pipeline station, labeled Multi-Cloud Beacons (AWS / HCLOUD / DO),
 * AI DevSecOps Core (17 scanner engines), and 2 visible post-gate kiosk rows.
 */
export function buildDevOpsZone({ track, isMobile = false, animatedObjects, registerHotspot }) {
  const group = new THREE.Group();
  const dsoMixers = [];

  const trackTex = (canvas, isLinear = false) => {
    const tex = track(new THREE.CanvasTexture(canvas));
    tex.colorSpace = isLinear ? THREE.NoColorSpace : THREE.SRGBColorSpace;
    tex.anisotropy = 8;
    return tex;
  };

  const brushedTex = trackTex(makeBrushedMetalCanvas(), true);
  brushedTex.wrapS = brushedTex.wrapT = THREE.RepeatWrapping;
  brushedTex.repeat.set(3, 3);

  const matteObsidianMat = track(
    new THREE.MeshStandardMaterial({
      color: new THREE.Color("#110e0a"),
      roughness: 0.72,
      metalness: 0.24,
      roughnessMap: brushedTex,
      bumpMap: brushedTex,
      bumpScale: 0.008,
      envMapIntensity: 1.15,
    })
  );
  const darkPlinthMat = track(
    new THREE.MeshStandardMaterial({
      color: new THREE.Color("#090705"),
      roughness: 0.78,
      metalness: 0.18,
      bumpMap: brushedTex,
      bumpScale: 0.006,
      envMapIntensity: 0.95,
    })
  );
  const trimMat = track(
    new THREE.MeshStandardMaterial({
      color: new THREE.Color("#261f16"),
      roughness: 0.48,
      metalness: 0.48,
      roughnessMap: brushedTex,
      envMapIntensity: 1.25,
    })
  );
  const cardBezelMat = track(
    new THREE.MeshStandardMaterial({
      color: new THREE.Color("#17130d"),
      roughness: 0.56,
      metalness: 0.34,
      roughnessMap: brushedTex,
      envMapIntensity: 1.25,
    })
  );
  const amberEmissiveMat = track(
    new THREE.MeshStandardMaterial({
      color: GOLD_AMBER,
      emissive: GOLD_AMBER,
      emissiveIntensity: 1.35,
      roughness: 0.34,
      metalness: 0.12,
    })
  );
  const softAmberMat = track(
    new THREE.MeshStandardMaterial({
      color: GOLD_AMBER,
      emissive: GOLD_AMBER,
      emissiveIntensity: 0.88,
      roughness: 0.38,
      metalness: 0.15,
    })
  );
  const cyanEmissiveMat = track(
    new THREE.MeshStandardMaterial({
      color: AI_CYAN,
      emissive: AI_CYAN,
      emissiveIntensity: 1.25,
      roughness: 0.34,
      metalness: 0.12,
    })
  );

  const makeFrostedPanel = (width, height, canvas, opts = {}) => {
    const {
      opacity = 0.95,
      framePad = 0.07,
      depth = 0.055,
      radius = 0.032,
      emissiveIntensity = 0.68,
    } = opts;

    const panel = new THREE.Group();
    const tex = trackTex(canvas);

    const bezel = new THREE.Mesh(
      track(new RoundedBoxGeometry(width + framePad * 2, height + framePad * 2, depth, 4, radius)),
      cardBezelMat
    );
    bezel.castShadow = !isMobile;
    bezel.receiveShadow = true;
    panel.add(bezel);

    const screenGeo = track(new THREE.PlaneGeometry(width, height));
    const frostedMat = track(
      new THREE.MeshPhysicalMaterial({
        color: new THREE.Color("#2b323d"),
        map: tex,
        emissiveMap: tex,
        emissive: new THREE.Color("#ffffff"),
        emissiveIntensity: Math.min(emissiveIntensity, 0.72),
        roughness: 0.82,
        metalness: 0.0,
        clearcoat: 0.0,
        envMapIntensity: 0.08,
        transparent: true,
        opacity,
        side: THREE.FrontSide,
      })
    );

    const frontFace = new THREE.Mesh(screenGeo, frostedMat);
    frontFace.position.z = depth * 0.5 + 0.006;
    panel.add(frontFace);

    const backFace = new THREE.Mesh(screenGeo, frostedMat);
    backFace.position.z = -depth * 0.5 - 0.006;
    backFace.rotation.y = Math.PI;
    panel.add(backFace);

    panel.userData.faceMat = frostedMat;
    return panel;
  };

  const poolTex = trackTex(makeWhiteRadialPoolCanvas(), true);
  const makePoolMat = (hex, opacity = 0.36) =>
    track(
      new THREE.MeshBasicMaterial({
        map: poolTex,
        color: new THREE.Color(hex),
        transparent: true,
        opacity,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      })
    );

  // ------------------------------------------------------------------
  // 1. BRUSHED-OBSIDIAN FINALE PORTAL: 04 // DEVOPS_AI · 2026 (Z = -139.8)
  // ------------------------------------------------------------------
  const portal = new THREE.Group();
  portal.position.set(0, 0, -139.8);

  const outerShape = new THREE.Shape();
  outerShape.moveTo(-4.52, 0.28);
  outerShape.lineTo(-4.52, 4.68);
  outerShape.quadraticCurveTo(-4.52, 5.05, -4.24, 5.32);
  outerShape.lineTo(-3.65, 5.82);
  outerShape.quadraticCurveTo(-3.38, 6.02, -3.0, 6.02);
  outerShape.lineTo(3.0, 6.02);
  outerShape.quadraticCurveTo(3.38, 6.02, 3.65, 5.82);
  outerShape.lineTo(4.24, 5.32);
  outerShape.quadraticCurveTo(4.52, 5.05, 4.52, 4.68);
  outerShape.lineTo(4.52, 0.28);

  outerShape.lineTo(3.44, 0.28);
  outerShape.lineTo(3.44, 4.18);
  outerShape.quadraticCurveTo(3.44, 4.44, 3.22, 4.64);
  outerShape.lineTo(2.88, 4.92);
  outerShape.quadraticCurveTo(2.68, 5.04, 2.38, 5.04);
  outerShape.lineTo(-2.38, 5.04);
  outerShape.quadraticCurveTo(-2.68, 5.04, -2.88, 4.92);
  outerShape.lineTo(-3.22, 4.64);
  outerShape.quadraticCurveTo(-3.44, 4.44, -3.44, 4.18);
  outerShape.lineTo(-3.44, 0.28);
  outerShape.closePath();

  const portalGeo = track(
    new THREE.ExtrudeGeometry(outerShape, {
      depth: 0.92,
      bevelEnabled: true,
      bevelThickness: 0.12,
      bevelSize: 0.11,
      bevelSegments: 5,
      curveSegments: 16,
    })
  );
  portalGeo.translate(0, 0, -0.46);
  const portalFrame = new THREE.Mesh(portalGeo, matteObsidianMat);
  portalFrame.castShadow = !isMobile;
  portalFrame.receiveShadow = true;
  portal.add(portalFrame);

  const plinthGeo = track(new RoundedBoxGeometry(1.52, 0.36, 1.48, 4, 0.08));
  const collarGeo = track(new RoundedBoxGeometry(1.18, 0.11, 1.08, 3, 0.025));
  const tickGeo = track(new RoundedBoxGeometry(0.08, 0.54, 0.06, 3, 0.022));
  const podGeo = track(new RoundedBoxGeometry(0.56, 0.08, 0.34, 3, 0.025));
  const lensGeo = track(new RoundedBoxGeometry(0.42, 0.02, 0.16, 2, 0.008));

  [-3.98, 3.98].forEach((x) => {
    const plinth = new THREE.Mesh(plinthGeo, darkPlinthMat);
    plinth.position.set(x, 0.18, 0);
    plinth.castShadow = !isMobile;
    plinth.receiveShadow = true;
    portal.add(plinth);

    [1.65, 3.48].forEach((sy) => {
      const seam = new THREE.Mesh(collarGeo, darkPlinthMat);
      seam.position.set(x, sy, 0);
      portal.add(seam);
    });

    const tick = new THREE.Mesh(tickGeo, amberEmissiveMat);
    tick.position.set(x, 0.88, 0.57);
    portal.add(tick);

    const pod = new THREE.Mesh(podGeo, darkPlinthMat);
    pod.position.set(x, 0.04, 1.05);
    portal.add(pod);

    const podLens = new THREE.Mesh(lensGeo, amberEmissiveMat);
    podLens.position.set(x, 0.085, 1.05);
    portal.add(podLens);
  });

  const crown = new THREE.Mesh(
    track(new RoundedBoxGeometry(5.5, 0.24, 1.14, 4, 0.06)),
    darkPlinthMat
  );
  crown.position.set(0, 6.12, 0);
  portal.add(crown);

  // Continuous inner Amber-Gold LED rail
  const ledPoints = [
    new THREE.Vector3(-3.44, 0.42, 0.51),
    new THREE.Vector3(-3.44, 4.28, 0.51),
    new THREE.Vector3(-2.72, 4.98, 0.51),
    new THREE.Vector3(2.72, 4.98, 0.51),
    new THREE.Vector3(3.44, 4.28, 0.51),
    new THREE.Vector3(3.44, 0.42, 0.51),
  ];
  for (let i = 0; i < ledPoints.length - 1; i++) {
    const a = ledPoints[i];
    const b = ledPoints[i + 1];
    const len = a.distanceTo(b);
    const seg = new THREE.Mesh(
      track(new RoundedBoxGeometry(len + 0.04, 0.055, 0.055, 3, 0.02)),
      amberEmissiveMat
    );
    seg.position.copy(a).add(b).multiplyScalar(0.5);
    seg.rotation.z = Math.atan2(b.y - a.y, b.x - a.x);
    portal.add(seg);
  }

  const headerScreen = makeFrostedPanel(
    4.55,
    0.54,
    makeHeaderPlaqueCanvas("04 // DEVOPS_AI · 2026", "#F59E0B"),
    { framePad: 0.055, depth: 0.05, radius: 0.03, opacity: 0.96, emissiveIntensity: 0.96, isHeader: true }
  );
  headerScreen.position.set(0, 5.56, 0.57);
  portal.add(headerScreen);

  const leftBadge = makeFrostedPanel(0.64, 0.56, makeBadgeCanvas("IAC", "#F59E0B"), {
    framePad: 0.045,
    depth: 0.05,
    radius: 0.03,
    opacity: 0.96,
    emissiveIntensity: 0.96,
    isHeader: true,
  });
  leftBadge.position.set(-3.98, 2.55, 0.57);
  portal.add(leftBadge);

  const rightBadge = makeFrostedPanel(0.64, 0.56, makeBadgeCanvas("DSO", "#22D3EE"), {
    framePad: 0.045,
    depth: 0.05,
    radius: 0.03,
    opacity: 0.96,
    emissiveIntensity: 0.96,
    isHeader: true,
  });
  rightBadge.position.set(3.98, 2.55, 0.57);
  portal.add(rightBadge);

  const gateLight = new THREE.PointLight("#F59E0B", 11.5, 16, 1.8);
  gateLight.position.set(0, 4.58, 0.12);
  portal.add(gateLight);

  const bounceLight = new THREE.PointLight("#F59E0B", 3.4, 11.5, 1.8);
  bounceLight.position.set(0, 1.65, 2.4);
  portal.add(bounceLight);

  const hazeTex = trackTex(makeAmberBeamHazeCanvas());
  const hazeMat = track(
    new THREE.MeshBasicMaterial({
      map: hazeTex,
      transparent: true,
      opacity: 0.12,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
    })
  );
  [-1.3, 1.3].forEach((lx) => {
    const beam = new THREE.Mesh(track(new THREE.PlaneGeometry(2.2, 3.2)), hazeMat);
    beam.position.set(lx * 1.05, 2.6, 0.03);
    beam.rotation.y = lx * 0.12;
    portal.add(beam);

    const lamp = new THREE.Mesh(
      track(new RoundedBoxGeometry(0.26, 0.03, 0.12, 2, 0.01)),
      amberEmissiveMat
    );
    lamp.position.set(lx, 5.0, 0.04);
    lamp.scale.setScalar(0.85);
    portal.add(lamp);
  });

  const floorPool = new THREE.Mesh(
    track(new THREE.CircleGeometry(4.6, 48)).rotateX(-Math.PI / 2),
    makePoolMat("#F59E0B", 0.36)
  );
  floorPool.position.set(0, 0.014, 0);
  portal.add(floorPool);

  registerHotspot(portalFrame, 4, "04 // DEVOPS_AI · 2026");
  group.add(portal);

  // ------------------------------------------------------------------
  // 2. LOWER-RIGHT 2-TIER PEDESTAL + 3D DSO SHIELD MEDALLION (4.45, 0, -132.8)
  // ------------------------------------------------------------------
  const dsoPedestal = new THREE.Group();
  dsoPedestal.position.set(4.45, 0, -132.8);
  dsoPedestal.rotation.y = -0.24;

  const pBase = new THREE.Mesh(
    track(new RoundedBoxGeometry(1.52, 0.14, 0.92, 4, 0.05)),
    darkPlinthMat
  );
  pBase.position.y = 0.07;
  pBase.castShadow = !isMobile;
  pBase.receiveShadow = true;
  dsoPedestal.add(pBase);

  const pCollar = new THREE.Mesh(
    track(new RoundedBoxGeometry(1.36, 0.035, 0.78, 3, 0.015)),
    softAmberMat
  );
  pCollar.position.y = 0.15;
  dsoPedestal.add(pCollar);

  const pDeck = new THREE.Mesh(
    track(new RoundedBoxGeometry(1.24, 0.22, 0.72, 4, 0.045)),
    matteObsidianMat
  );
  pDeck.position.y = 0.28;
  pDeck.castShadow = !isMobile;
  pDeck.receiveShadow = true;
  dsoPedestal.add(pDeck);

  const pPool = new THREE.Mesh(
    track(new THREE.CircleGeometry(1.35, 36)).rotateX(-Math.PI / 2),
    makePoolMat("#F59E0B", 0.42)
  );
  pPool.position.y = 0.012;
  dsoPedestal.add(pPool);
  group.add(dsoPedestal);

  const dsoCoin = new THREE.Group();
  dsoCoin.position.set(4.45, 1.22, -132.8);
  dsoCoin.rotation.set(-0.01, -0.24, 0);
  dsoCoin.scale.setScalar(1.2);

  const coinOuterRing = new THREE.Mesh(
    track(new THREE.TorusGeometry(0.58, 0.064, 22, 64)),
    matteObsidianMat
  );
  coinOuterRing.castShadow = !isMobile;
  dsoCoin.add(coinOuterRing);

  const coinCore = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.53, 0.53, 0.1, 48)).rotateX(Math.PI / 2),
    darkPlinthMat
  );
  coinCore.castShadow = !isMobile;
  dsoCoin.add(coinCore);

  // Two-tone sculptural relief: warm brushed metal shield + electric AI Cyan inner core spark
  const reliefMat = track(
    new THREE.MeshStandardMaterial({
      color: new THREE.Color("#f3e3c3"),
      emissive: new THREE.Color("#F59E0B"),
      emissiveIntensity: 0.1,
      roughness: 0.34,
      metalness: 0.48,
    })
  );
  const sparkReliefMat = track(
    new THREE.MeshStandardMaterial({
      color: AI_CYAN,
      emissive: AI_CYAN,
      emissiveIntensity: 0.85,
      roughness: 0.3,
      metalness: 0.25,
    })
  );

  const [devLoopGeo, opsLoopGeo] = buildDevOpsInfinityGeos(track);
  const arrowGeo = track(new THREE.ConeGeometry(0.068, 0.13, 12));
  const innerTorusGeo = track(new THREE.TorusGeometry(0.45, 0.026, 16, 64));
  const amberTrimGeo = track(new THREE.TorusGeometry(0.515, 0.016, 12, 64));

  [-1, 1].forEach((dir) => {
    const zRing = dir * 0.052;
    const innerRing = new THREE.Mesh(innerTorusGeo, reliefMat);
    innerRing.position.z = zRing;
    dsoCoin.add(innerRing);

    const trimRing = new THREE.Mesh(amberTrimGeo, softAmberMat);
    trimRing.position.z = zRing;
    dsoCoin.add(trimRing);

    const cluster = new THREE.Group();
    cluster.position.z = dir * 0.086;
    if (dir < 0) cluster.rotation.y = Math.PI;
    cluster.add(new THREE.Mesh(devLoopGeo, reliefMat));
    cluster.add(new THREE.Mesh(opsLoopGeo, sparkReliefMat));

    // Subtle directional Dev -> Ops arrowheads at the left & right loop crests
    const devArrow = new THREE.Mesh(arrowGeo, reliefMat);
    devArrow.position.set(-0.24, 0.21, 0);
    devArrow.rotation.z = -Math.PI * 0.52;
    cluster.add(devArrow);

    const opsArrow = new THREE.Mesh(arrowGeo, sparkReliefMat);
    opsArrow.position.set(0.24, -0.21, 0);
    opsArrow.rotation.z = Math.PI * 0.48;
    cluster.add(opsArrow);

    dsoCoin.add(cluster);
  });

  registerHotspot(dsoCoin, 4, "dso.harshal.cloud · DevOps Infinity");
  group.add(dsoCoin);
  animatedObjects.push({ mesh: dsoCoin, baseY: 1.22, speed: 1.15, amp: 0.05, rotY: 0 });

  // ------------------------------------------------------------------
  // 3. IAC & MULTI-CLOUD COMMAND DESK (3.15, 0, -135.8) + STAGGERED RIGHT PANELS
  // ------------------------------------------------------------------
  const cmdDesk = new THREE.Group();
  cmdDesk.position.set(3.15, 0, -135.8);
  cmdDesk.rotation.y = -0.42;

  const deskTop = new THREE.Mesh(
    track(new RoundedBoxGeometry(2.45, 0.07, 0.84, 3, 0.02)),
    matteObsidianMat
  );
  deskTop.position.y = 0.92;
  deskTop.castShadow = !isMobile;
  deskTop.receiveShadow = true;
  cmdDesk.add(deskTop);

  const legGeo = track(new RoundedBoxGeometry(0.08, 0.9, 0.74, 2, 0.015));
  [-1.12, 1.12].forEach((lx) => {
    const leg = new THREE.Mesh(legGeo, darkPlinthMat);
    leg.position.set(lx, 0.45, 0);
    leg.castShadow = !isMobile;
    leg.receiveShadow = true;
    cmdDesk.add(leg);
  });

  const deskKb = new THREE.Mesh(
    track(new RoundedBoxGeometry(0.84, 0.026, 0.24, 2, 0.008)),
    trimMat
  );
  deskKb.position.set(-0.2, 0.97, 0.2);
  cmdDesk.add(deskKb);

  const deskSlit = new THREE.Mesh(
    track(new RoundedBoxGeometry(2.15, 0.018, 0.1, 2, 0.008)),
    softAmberMat
  );
  deskSlit.position.set(0, 0.015, 0.34);
  cmdDesk.add(deskSlit);

  const deskPool = new THREE.Mesh(
    track(new THREE.CircleGeometry(1.75, 36)).rotateX(-Math.PI / 2),
    makePoolMat("#F59E0B", 0.36)
  );
  deskPool.position.y = 0.012;
  cmdDesk.add(deskPool);

  const makeDeskMon = (w, h, canvas, x, y, rotY) => {
    const mon = new THREE.Group();
    mon.position.set(x, y, -0.12);
    mon.rotation.y = rotY;
    mon.add(new THREE.Mesh(track(new RoundedBoxGeometry(w + 0.08, h + 0.08, 0.05, 3, 0.018)), trimMat));
    const tex = trackTex(canvas);
    const face = new THREE.Mesh(
      track(new THREE.PlaneGeometry(w, h)),
      track(
        new THREE.MeshPhysicalMaterial({
          color: new THREE.Color("#2b323d"),
          map: tex,
          emissiveMap: tex,
          emissive: new THREE.Color("#ffffff"),
          emissiveIntensity: 0.66,
          roughness: 0.82,
          metalness: 0.0,
          clearcoat: 0.0,
          envMapIntensity: 0.08,
          transparent: true,
          opacity: 0.95,
          side: THREE.FrontSide,
        })
      )
    );
    face.position.z = 0.03;
    mon.add(face);
    const neck = new THREE.Mesh(
      track(new RoundedBoxGeometry(0.08, 0.28, 0.05, 2, 0.012)),
      darkPlinthMat
    );
    neck.position.set(0, -h * 0.5 - 0.15, -0.02);
    mon.add(neck);
    return mon;
  };

  const tfMon = makeDeskMon(1.18, 0.7, makeTerraformDeskCanvas(), -0.52, 1.56, 0.12);
  const aiMon = makeDeskMon(0.95, 0.7, makeAiTriageDeskCanvas(), 0.62, 1.56, -0.12);
  cmdDesk.add(tfMon);
  cmdDesk.add(aiMon);
  registerHotspot(tfMon, 4, "Terraform & Multi-Cloud IaC");
  group.add(cmdDesk);

  // Staggered right-flank frosted UI panels clearly separated so ALL 3 read cleanly
  const rightAiStrip = makeFrostedPanel(2.85, 0.38, makeDsoStripCanvas(), {
    framePad: 0.04,
    depth: 0.04,
    radius: 0.025,
    opacity: 0.92,
  });
  rightAiStrip.position.set(5.45, 5.75, -138.2);
  rightAiStrip.rotation.set(0.02, -0.19, 0.01);
  group.add(rightAiStrip);
  animatedObjects.push({ mesh: rightAiStrip, baseY: 5.75, speed: 0.95, amp: 0.065, rotY: 0 });

  const rightBackMetrics = makeFrostedPanel(2.75, 1.78, makeObservabilityCanvas(), { opacity: 0.9 });
  rightBackMetrics.position.set(6.48, 5.12, -141.4);
  rightBackMetrics.rotation.set(0.01, -0.22, 0);
  group.add(rightBackMetrics);
  animatedObjects.push({ mesh: rightBackMetrics, baseY: 5.12, speed: 0.85, amp: 0.075, rotY: 0 });

  const rightFrontTf = makeFrostedPanel(2.62, 1.66, makeTfAnsibleCanvas(), { opacity: 0.93 });
  rightFrontTf.position.set(4.9, 3.65, -137.9);
  rightFrontTf.rotation.set(0.01, -0.23, 0);
  group.add(rightFrontTf);
  animatedObjects.push({ mesh: rightFrontTf, baseY: 3.65, speed: 1.0, amp: 0.08, rotY: 0 });
  registerHotspot(rightFrontTf, 4, "Ansible · Multi-Cloud Automation");

  // ------------------------------------------------------------------
  // 4. IN-GATE CI/CD PIPELINE STUDIO STAND ((-2.45, 0, -143.8)) + SANCTUM
  // ------------------------------------------------------------------
  const ciStand = new THREE.Group();
  ciStand.position.set(-2.15, 0, -143.5);
  ciStand.rotation.y = 0.36;

  const ciPlinth = new THREE.Mesh(
    track(new RoundedBoxGeometry(1.72, 0.2, 0.72, 3, 0.04)),
    darkPlinthMat
  );
  ciPlinth.position.y = 0.1;
  ciPlinth.castShadow = !isMobile;
  ciPlinth.receiveShadow = true;
  ciStand.add(ciPlinth);

  const ciPool = new THREE.Mesh(
    track(new THREE.CircleGeometry(1.35, 32)).rotateX(-Math.PI / 2),
    makePoolMat("#22D3EE", 0.3)
  );
  ciPool.position.y = 0.012;
  ciStand.add(ciPool);

  const ciPillar = new THREE.Mesh(
    track(new RoundedBoxGeometry(0.18, 1.15, 0.18, 2, 0.02)),
    matteObsidianMat
  );
  ciPillar.position.y = 0.65;
  ciStand.add(ciPillar);

  const ciSlit = new THREE.Mesh(
    track(new RoundedBoxGeometry(1.45, 0.02, 0.08, 2, 0.008)),
    cyanEmissiveMat
  );
  ciSlit.position.set(0, 0.21, 0.24);
  ciStand.add(ciSlit);

  const ciScreen = makeFrostedPanel(1.78, 1.24, makePipelineBoxCanvas(), {
    framePad: 0.045,
    depth: 0.04,
    radius: 0.025,
    opacity: 0.92,
    emissiveIntensity: 0.85,
  });
  ciScreen.position.y = 1.62;
  ciStand.add(ciScreen);
  registerHotspot(ciStand, 4, "CI/CD · Multi-Cloud Pipeline");
  group.add(ciStand);

  // Central grounded dso.harshal.cloud AI DevSecOps Core Monument at Z = -155.5 (+9.5m open space)
  const coreZ = -155.5;
  const coreY = 3.65;
  const corePlinth = new THREE.Group();
  corePlinth.position.set(0, 0, coreZ);

  const cpBase = new THREE.Mesh(
    track(new THREE.CylinderGeometry(1.85, 2.15, 0.28, 32)),
    darkPlinthMat
  );
  cpBase.position.y = 0.14;
  cpBase.castShadow = !isMobile;
  cpBase.receiveShadow = true;
  corePlinth.add(cpBase);

  const cpTier = new THREE.Mesh(
    track(new THREE.CylinderGeometry(1.35, 1.6, 0.34, 32)),
    matteObsidianMat
  );
  cpTier.position.y = 0.45;
  cpTier.castShadow = !isMobile;
  cpTier.receiveShadow = true;
  corePlinth.add(cpTier);

  const cpRing = new THREE.Mesh(
    track(new THREE.TorusGeometry(1.52, 0.04, 14, 48)).rotateX(Math.PI / 2),
    softAmberMat
  );
  cpRing.position.y = 0.62;
  corePlinth.add(cpRing);

  const cpPool = new THREE.Mesh(
    track(new THREE.CircleGeometry(3.8, 48)).rotateX(-Math.PI / 2),
    makePoolMat("#F59E0B", 0.36)
  );
  cpPool.position.y = 0.014;
  corePlinth.add(cpPool);

  // 3 Machined Obsidian Stabilizer Fins cradling the AI Core cleanly behind the front label
  const finChassisGeo = track(new RoundedBoxGeometry(0.16, 1.28, 0.32, 3, 0.035));
  const finTipGeo = track(new RoundedBoxGeometry(0.08, 0.34, 0.06, 2, 0.012));
  const calibratedAmberMat = track(
    new THREE.MeshStandardMaterial({
      color: new THREE.Color("#F59E0B"),
      emissive: new THREE.Color("#F59E0B"),
      emissiveIntensity: 0.76,
      roughness: 0.32,
      metalness: 0.2,
    })
  );
  const calibratedCyanMat = track(
    new THREE.MeshStandardMaterial({
      color: new THREE.Color("#22D3EE"),
      emissive: new THREE.Color("#22D3EE"),
      emissiveIntensity: 0.78,
      roughness: 0.3,
      metalness: 0.2,
    })
  );

  [Math.PI, Math.PI * 0.68, -Math.PI * 0.68].forEach((ang, idx) => {
    const fin = new THREE.Group();
    fin.position.set(Math.sin(ang) * 1.42, 1.08, Math.cos(ang) * 1.42);
    fin.rotation.y = ang;
    fin.rotation.x = -0.26;
    const arm = new THREE.Mesh(finChassisGeo, matteObsidianMat);
    arm.castShadow = !isMobile;
    fin.add(arm);
    const tip = new THREE.Mesh(finTipGeo, idx === 0 ? calibratedCyanMat : calibratedAmberMat);
    tip.position.set(0, 0.44, -0.14);
    fin.add(tip);
    corePlinth.add(fin);
  });

  // Interactive frosted holo-plate beneath the AI Core linking directly to dso.harshal.cloud
  const coreLabel = makeFrostedPanel(
    2.65,
    0.72,
    makeCoreMonumentCanvas(),
    { framePad: 0.045, depth: 0.04, radius: 0.025, opacity: 0.96, emissiveIntensity: 0.7, isHeader: true }
  );
  coreLabel.position.set(0, 1.18, 1.48);
  coreLabel.rotation.x = -0.22;
  coreLabel.userData.baseEmissive = 0.7;
  corePlinth.add(coreLabel);
  registerHotspot(coreLabel, 4, "dso.harshal.cloud // AI ENGINE", {
    url: "https://dso.harshal.cloud",
    tooltipTitle: "dso.harshal.cloud ↗",
    tooltipSubtitle: "Click to open AI DevSecOps platform in new tab",
    hoverScale: 1.045,
  });
  group.add(corePlinth);

  // Machined Obsidian & Smoked-Glass AI Neural Core (replaces faceted wireframe sphere)
  const dsoCore = new THREE.Group();
  dsoCore.position.set(0, coreY, coreZ);

  const innerKernelMat = track(
    new THREE.MeshStandardMaterial({
      color: new THREE.Color("#0e2530"),
      emissive: new THREE.Color("#22D3EE"),
      emissiveIntensity: 0.74,
      roughness: 0.22,
      metalness: 0.35,
    })
  );
  const innerKernel = new THREE.Mesh(track(new THREE.SphereGeometry(0.46, 32, 24)), innerKernelMat);
  dsoCore.add(innerKernel);

  // Machined brushed-gold structural lattice bands wrapping the kernel inside smoked glass
  const latticeBandMat = track(
    new THREE.MeshStandardMaterial({
      color: new THREE.Color("#F59E0B"),
      emissive: new THREE.Color("#F59E0B"),
      emissiveIntensity: 0.56,
      roughness: 0.34,
      metalness: 0.65,
    })
  );
  for (let i = 0; i < 3; i++) {
    const band = new THREE.Mesh(
      track(new THREE.TorusGeometry(0.62, 0.018, 10, 48)),
      i === 0 ? calibratedCyanMat : latticeBandMat
    );
    band.rotation.x = i === 0 ? Math.PI / 2 : 0.42;
    band.rotation.y = (i * Math.PI) / 3;
    dsoCore.add(band);
  }

  // Smooth dark smoked-glass outer reactor shell + equatorial obsidian caliper collar
  const glassShellMat = track(
    new THREE.MeshPhysicalMaterial({
      color: new THREE.Color("#091118"),
      emissive: new THREE.Color("#0d2230"),
      emissiveIntensity: 0.24,
      roughness: 0.16,
      metalness: 0.18,
      clearcoat: 0.85,
      clearcoatRoughness: 0.12,
      transparent: true,
      opacity: 0.62,
      envMapIntensity: 0.95,
    })
  );
  const glassShell = new THREE.Mesh(track(new THREE.SphereGeometry(0.84, 48, 36)), glassShellMat);
  dsoCore.add(glassShell);

  const eqChassis = new THREE.Mesh(
    track(new THREE.TorusGeometry(0.96, 0.044, 14, 64)).rotateX(Math.PI / 2),
    matteObsidianMat
  );
  dsoCore.add(eqChassis);

  const eqInlay = new THREE.Mesh(
    track(new THREE.TorusGeometry(1.005, 0.014, 10, 64)).rotateX(Math.PI / 2),
    calibratedCyanMat
  );
  dsoCore.add(eqInlay);

  group.add(dsoCore);
  animatedObjects.push({ mesh: dsoCore, baseY: coreY, speed: 1.15, amp: 0.09, rotY: 0.34 });
  registerHotspot(dsoCore, 4, "dso.harshal.cloud // 17 AI Security Engines");

  const coreLight = new THREE.PointLight("#F59E0B", 8.5, 18, 1.8);
  coreLight.position.set(0, coreY, coreZ);
  group.add(coreLight);

  // Two Sleek Brushed-Obsidian CNC Gimbal Calipers (clean smooth rings, zero block lugs)
  const buildMachinedGimbal = (radius, inlayMat) => {
    const g = new THREE.Group();
    g.position.set(0, coreY, coreZ);
    g.add(new THREE.Mesh(track(new THREE.TorusGeometry(radius, 0.042, 14, 64)), matteObsidianMat));
    g.add(new THREE.Mesh(track(new THREE.TorusGeometry(radius + 0.036, 0.011, 8, 64)), inlayMat));
    return g;
  };

  const gimbal1 = buildMachinedGimbal(1.44, calibratedAmberMat);
  gimbal1.rotation.x = 0.58;
  group.add(gimbal1);
  animatedObjects.push({ mesh: gimbal1, baseY: coreY, speed: 0, amp: 0, rotY: 0.34, rotZ: 0.14 });

  const gimbal2 = buildMachinedGimbal(1.88, calibratedCyanMat);
  gimbal2.rotation.y = 0.85;
  gimbal2.rotation.z = 0.24;
  group.add(gimbal2);
  animatedObjects.push({ mesh: gimbal2, baseY: coreY, speed: 0, amp: 0, rotX: -0.24, rotZ: -0.12 });

  // Clean Orbital Ring carrying 4 Sculpted 3D DevOps Symbols (Cloud, Shield, Terminal >_, Container Hex)
  const scannerRing = new THREE.Group();
  scannerRing.position.set(0, coreY, coreZ);
  scannerRing.rotation.set(0.14, 0.42, -0.06);

  const trackRail = new THREE.Mesh(
    track(new THREE.TorusGeometry(2.38, 0.032, 12, 72)).rotateX(Math.PI / 2),
    cardBezelMat
  );
  scannerRing.add(trackRail);

  const trackTracer = new THREE.Mesh(
    track(new THREE.TorusGeometry(2.32, 0.01, 8, 72)).rotateX(Math.PI / 2),
    calibratedCyanMat
  );
  scannerRing.add(trackTracer);

  // 1) Two-Tone Cloud Symbol (Multi-Cloud: AWS / DO / OVH / Hetzner)
  const makeCloudSymbol = () => {
    const sym = new THREE.Group();
    const s = new THREE.Shape();
    s.moveTo(-0.22, -0.12);
    s.lineTo(0.22, -0.12);
    s.quadraticCurveTo(0.32, -0.12, 0.32, -0.01);
    s.quadraticCurveTo(0.32, 0.1, 0.2, 0.11);
    s.quadraticCurveTo(0.17, 0.24, 0.02, 0.24);
    s.quadraticCurveTo(-0.11, 0.24, -0.14, 0.14);
    s.quadraticCurveTo(-0.31, 0.14, -0.31, 0.0);
    s.quadraticCurveTo(-0.31, -0.12, -0.22, -0.12);

    const frameGeo = track(
      new THREE.ExtrudeGeometry(s, {
        depth: 0.042,
        bevelEnabled: true,
        bevelThickness: 0.014,
        bevelSize: 0.016,
        bevelSegments: 3,
      })
    );
    frameGeo.translate(0, 0, -0.021);
    const frame = new THREE.Mesh(frameGeo, matteObsidianMat);
    frame.scale.set(1.12, 1.12, 1);
    sym.add(frame);

    const geo = track(
      new THREE.ExtrudeGeometry(s, {
        depth: 0.06,
        bevelEnabled: true,
        bevelThickness: 0.012,
        bevelSize: 0.01,
        bevelSegments: 3,
      })
    );
    geo.translate(0, 0, -0.03);
    sym.add(new THREE.Mesh(geo, calibratedCyanMat));
    return sym;
  };

  // 2) Multi-Layered DevSecOps Security Shield Symbol
  const makeShieldSymbol = () => {
    const sym = new THREE.Group();
    const s = new THREE.Shape();
    s.moveTo(0, 0.26);
    s.lineTo(0.22, 0.17);
    s.lineTo(0.19, -0.06);
    s.lineTo(0, -0.27);
    s.lineTo(-0.19, -0.06);
    s.lineTo(-0.22, 0.17);
    s.closePath();

    const outerGeo = track(
      new THREE.ExtrudeGeometry(s, {
        depth: 0.044,
        bevelEnabled: true,
        bevelThickness: 0.014,
        bevelSize: 0.014,
        bevelSegments: 3,
      })
    );
    outerGeo.translate(0, 0, -0.022);
    const outer = new THREE.Mesh(outerGeo, matteObsidianMat);
    outer.scale.set(1.1, 1.1, 1);
    sym.add(outer);

    const rimGeo = track(
      new THREE.ExtrudeGeometry(s, {
        depth: 0.056,
        bevelEnabled: true,
        bevelThickness: 0.01,
        bevelSize: 0.008,
        bevelSegments: 2,
      })
    );
    rimGeo.translate(0, 0, -0.028);
    sym.add(new THREE.Mesh(rimGeo, calibratedAmberMat));

    const inset = new THREE.Mesh(rimGeo, matteObsidianMat);
    inset.scale.set(0.76, 0.76, 1.18);
    sym.add(inset);

    const core = new THREE.Mesh(
      track(new THREE.OctahedronGeometry(0.088, 0)),
      calibratedCyanMat
    );
    core.scale.set(0.85, 1.15, 0.92);
    sym.add(core);
    return sym;
  };

  // 3) Root Terminal `>_` Symbol (Automation / IaC)
  const makeTerminalSymbol = () => {
    const sym = new THREE.Group();
    sym.add(new THREE.Mesh(track(new THREE.TorusGeometry(0.27, 0.026, 10, 36)), matteObsidianMat));
    const chev = new THREE.Shape();
    chev.moveTo(-0.11, 0.11);
    chev.lineTo(0.05, 0.0);
    chev.lineTo(-0.11, -0.11);
    chev.lineTo(-0.06, -0.15);
    chev.lineTo(0.12, -0.02);
    chev.lineTo(0.12, 0.02);
    chev.lineTo(-0.06, 0.15);
    chev.closePath();
    const chevGeo = track(
      new THREE.ExtrudeGeometry(chev, {
        depth: 0.05,
        bevelEnabled: true,
        bevelThickness: 0.01,
        bevelSize: 0.01,
        bevelSegments: 2,
      })
    );
    chevGeo.translate(-0.05, 0.01, -0.025);
    sym.add(new THREE.Mesh(chevGeo, calibratedAmberMat));

    const bar = new THREE.Mesh(
      track(new RoundedBoxGeometry(0.13, 0.045, 0.05, 2, 0.01)),
      calibratedCyanMat
    );
    bar.position.set(0.1, -0.1, 0);
    sym.add(bar);
    return sym;
  };

  // 4) Kubernetes / Container Hex Hub Symbol
  const makeContainerHexSymbol = () => {
    const sym = new THREE.Group();
    const hex = new THREE.Shape();
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2 - Math.PI / 6;
      const x = Math.cos(a) * 0.27;
      const y = Math.sin(a) * 0.27;
      if (i === 0) hex.moveTo(x, y);
      else hex.lineTo(x, y);
    }
    hex.closePath();
    const hole = new THREE.Path();
    for (let i = 5; i >= 0; i--) {
      const a = (i / 6) * Math.PI * 2 - Math.PI / 6;
      const x = Math.cos(a) * 0.18;
      const y = Math.sin(a) * 0.18;
      if (i === 5) hole.moveTo(x, y);
      else hole.lineTo(x, y);
    }
    hole.closePath();
    hex.holes.push(hole);

    const geo = track(
      new THREE.ExtrudeGeometry(hex, {
        depth: 0.05,
        bevelEnabled: true,
        bevelThickness: 0.012,
        bevelSize: 0.012,
        bevelSegments: 2,
      })
    );
    geo.translate(0, 0, -0.025);
    sym.add(new THREE.Mesh(geo, calibratedCyanMat));
    sym.add(new THREE.Mesh(track(new THREE.SphereGeometry(0.065, 16, 12)), calibratedAmberMat));

    const spokeGeo = track(new RoundedBoxGeometry(0.032, 0.21, 0.035, 2, 0.008));
    for (let i = 0; i < 3; i++) {
      const spoke = new THREE.Mesh(spokeGeo, calibratedAmberMat);
      spoke.rotation.z = (i * Math.PI * 2) / 3;
      sym.add(spoke);
    }
    return sym;
  };

  const stemGeo = track(new THREE.CylinderGeometry(0.016, 0.024, 0.16, 10));
  [makeShieldSymbol, makeCloudSymbol, makeTerminalSymbol, makeContainerHexSymbol].forEach(
    (buildSym, i) => {
      const a = (i / 4) * Math.PI * 2 + Math.PI * 0.25;
      const mount = new THREE.Group();
      mount.position.set(Math.cos(a) * 2.38, 0, Math.sin(a) * 2.38);
      mount.rotation.y = Math.PI / 2 - a;

      const stem = new THREE.Mesh(stemGeo, matteObsidianMat);
      stem.position.y = 0.08;
      mount.add(stem);

      const sym = buildSym();
      sym.position.y = 0.32;
      mount.add(sym);
      scannerRing.add(mount);
    }
  );

  group.add(scannerRing);
  animatedObjects.push({ mesh: scannerRing, baseY: coreY, speed: 0, amp: 0, rotY: -0.22 });

  // 2 Paired Brushed-Obsidian DevSecOps Kiosk Rows positioned cleanly within sightlines (x = ±4.25)
  const kioskGeo = {
    plinth: track(new RoundedBoxGeometry(1.48, 0.28, 0.84, 4, 0.06)),
    pillar: track(new RoundedBoxGeometry(1.28, 3.3, 0.34, 4, 0.045)),
    cap: track(new RoundedBoxGeometry(1.4, 0.14, 0.44, 3, 0.035)),
    sideLed: track(new RoundedBoxGeometry(0.036, 2.8, 0.036, 2, 0.01)),
    badgeLed: track(new RoundedBoxGeometry(0.56, 0.045, 0.04, 2, 0.01)),
    bezel: track(new RoundedBoxGeometry(1.12, 1.94, 0.055, 4, 0.025)),
    screen: track(new THREE.PlaneGeometry(1.02, 1.84)),
    conduitBase: track(new RoundedBoxGeometry(1.2, 0.06, 0.34, 2, 0.015)),
    conduitSlit: track(new RoundedBoxGeometry(1.0, 0.018, 0.065, 2, 0.008)),
    trayRail: track(new RoundedBoxGeometry(0.06, 0.09, 11.5, 2, 0.015)),
    trayCross: track(new RoundedBoxGeometry(0.68, 0.04, 0.08, 2, 0.01)),
  };

  const makeKioskScreenMat = (canvas) => {
    const tex = trackTex(canvas);
    return track(
      new THREE.MeshPhysicalMaterial({
        color: new THREE.Color("#2b323d"),
        map: tex,
        emissiveMap: tex,
        emissive: new THREE.Color("#ffffff"),
        emissiveIntensity: 0.62,
        roughness: 0.82,
        metalness: 0.0,
        clearcoat: 0.0,
        envMapIntensity: 0.08,
        transparent: true,
        opacity: 0.95,
        side: THREE.FrontSide,
      })
    );
  };

  const aisleRows = [
    {
      z: -145.6,
      leftCanvas: makeDsoKioskCanvas("IAC // AWS & CLOUDS", "Terraform & CloudFormation", [
        ["VPC · EC2 ASG · RDS · S3", "#F59E0B"],
        ["Lambda · CloudFront · IAM", "#f1f5f9"],
        ["AWS · Hetzner · DO · OVH", "#22D3EE"],
        ["deploy time: -45% faster", "#F59E0B"],
      ], "iac"),
      rightCanvas: makeDsoKioskCanvas("CI/CD // RELEASE", "GH Actions · GitLab · Jenkins", [
        ["CodePipeline + GH Actions", "#22D3EE"],
        ["lint · unit test · sec gate", "#f1f5f9"],
        ["17 scanners · zero-downtime", "#F59E0B"],
        ["rolling deploy: ACTIVE", "#22D3EE"],
      ], "scan"),
    },
    {
      z: -153.8,
      leftCanvas: makeDsoKioskCanvas("SRE // OBSERVABILITY", "Prometheus · Grafana · CW", [
        ["AWS CloudWatch Logs/Alarms", "#22D3EE"],
        ["SLOs / SLIs: 99.9% SLA", "#f1f5f9"],
        ["ELK · Zabbix · New Relic", "#7dd3fc"],
        ["latency spikes: mitigated", "#F59E0B"],
      ], "obs"),
      rightCanvas: makeDsoKioskCanvas("DSO // WAZUH + 7 FW", "dso.harshal.cloud", [
        ["Wazuh SIEM + IPTables/UFW", "#F59E0B"],
        ["61K+ threats · 36K+ AI-fix", "#22D3EE"],
        ["SOC2 · ISO · CIS · NIST", "#f1f5f9"],
        ["status: PRODUCTION", "#F59E0B"],
      ], "compliance"),
    },
  ];

  aisleRows.forEach((row) => {
    const railLedMat = track(
      new THREE.MeshStandardMaterial({
        color: IDLE_AMBER,
        emissive: IDLE_AMBER,
        emissiveIntensity: 0.9,
        roughness: 0.35,
        metalness: 0.12,
      })
    );
    const barLedMat = track(
      new THREE.MeshStandardMaterial({
        color: IDLE_AMBER,
        emissive: IDLE_AMBER,
        emissiveIntensity: 0.95,
        roughness: 0.35,
        metalness: 0.12,
      })
    );
    const rowPoolMat = makePoolMat("#F59E0B", 0.24);
    const screens = [];

    [-1, 1].forEach((side) => {
      const kiosk = new THREE.Group();
      kiosk.position.set(side * 4.55, 0, row.z);
      kiosk.rotation.y = side * -0.26;

      const plinth = new THREE.Mesh(kioskGeo.plinth, darkPlinthMat);
      plinth.position.y = 0.14;
      plinth.castShadow = !isMobile;
      plinth.receiveShadow = true;
      kiosk.add(plinth);

      const pillar = new THREE.Mesh(kioskGeo.pillar, matteObsidianMat);
      pillar.position.y = 1.9;
      pillar.castShadow = !isMobile;
      pillar.receiveShadow = true;
      kiosk.add(pillar);

      const cap = new THREE.Mesh(kioskGeo.cap, darkPlinthMat);
      cap.position.y = 3.62;
      cap.castShadow = !isMobile;
      kiosk.add(cap);

      [-0.64, 0.64].forEach((lx) => {
        const rail = new THREE.Mesh(kioskGeo.sideLed, railLedMat);
        rail.position.set(lx, 1.9, 0.18);
        kiosk.add(rail);
      });

      const statusBar = new THREE.Mesh(kioskGeo.badgeLed, barLedMat);
      statusBar.position.set(0, 3.4, 0.19);
      kiosk.add(statusBar);

      const bezel = new THREE.Mesh(kioskGeo.bezel, trimMat);
      bezel.position.set(0, 1.9, 0.19);
      kiosk.add(bezel);

      const screenMat = makeKioskScreenMat(side < 0 ? row.leftCanvas : row.rightCanvas);
      screens.push(screenMat);

      const face = new THREE.Mesh(kioskGeo.screen, screenMat);
      face.position.set(0, 1.9, 0.224);
      kiosk.add(face);

      const backFace = new THREE.Mesh(kioskGeo.screen, screenMat);
      backFace.position.set(0, 1.9, -0.182);
      backFace.rotation.y = Math.PI;
      kiosk.add(backFace);

      group.add(kiosk);
      if (registerHotspot) {
        registerHotspot(kiosk, 4, side < 0 ? "Terraform & Prometheus" : "dso.harshal.cloud // 17 Engines");
      }

      const pool = new THREE.Mesh(
        track(new THREE.CircleGeometry(1.9, 36)).rotateX(-Math.PI / 2),
        rowPoolMat
      );
      pool.position.set(side * 4.55, 0.012, row.z);
      group.add(pool);

      const conduit = new THREE.Mesh(kioskGeo.conduitBase, darkPlinthMat);
      conduit.position.set(side * 3.25, 0.03, row.z);
      conduit.receiveShadow = true;
      group.add(conduit);

      const slit = new THREE.Mesh(kioskGeo.conduitSlit, barLedMat);
      slit.position.set(side * 3.25, 0.065, row.z);
      group.add(slit);
    });

    dsoMixers.push({
      z: row.z,
      mix: 0,
      setRowMix: (t) => {
        const tt = THREE.MathUtils.clamp(t, 0, 1);
        mixCol.copy(IDLE_AMBER).lerp(GOLD_AMBER, tt);
        railLedMat.color.copy(mixCol);
        railLedMat.emissive.copy(mixCol);
        railLedMat.emissiveIntensity = 0.75 + tt * 0.8;

        mixCol.copy(IDLE_AMBER).lerp(AI_CYAN, tt);
        barLedMat.color.copy(mixCol);
        barLedMat.emissive.copy(mixCol);
        barLedMat.emissiveIntensity = 0.8 + tt * 0.9;

        rowPoolMat.opacity = 0.2 + tt * 0.16;
        screens.forEach((m) => {
          m.emissiveIntensity = 0.56 + tt * 0.16;
        });
      },
    });
    dsoMixers[dsoMixers.length - 1].setRowMix(0);
  });

  // Overhead busway rails linking the 2 sanctum kiosk rows
  [-4.55, 4.55].forEach((tx) => {
    [-0.28, 0.28].forEach((dx) => {
      const rail = new THREE.Mesh(kioskGeo.trayRail, darkPlinthMat);
      rail.position.set(tx + dx, 4.86, -149.7);
      group.add(rail);
    });
    for (let rz = -145.6; rz >= -153.8; rz -= 2.05) {
      const cross = new THREE.Mesh(kioskGeo.trayCross, matteObsidianMat);
      cross.position.set(tx, 4.82, rz);
      group.add(cross);
    }
  });

  // 4 Labeled Brushed-Obsidian Multi-Cloud Beacon Monuments positioned BEHIND Row 2 kiosks
  // and cleanly inside the open sightline corridors flanking the AI Core
  const monumentPlinthGeo = track(new RoundedBoxGeometry(1.05, 0.3, 1.05, 4, 0.05));
  const monumentShaftGeo = track(new RoundedBoxGeometry(0.44, 5.2, 0.44, 3, 0.04));
  const monumentCapGeo = track(new RoundedBoxGeometry(0.64, 0.14, 0.64, 3, 0.025));
  const monumentTipGeo = track(new RoundedBoxGeometry(0.42, 0.045, 0.42, 2, 0.01));
  const monumentSpineGeo = track(new RoundedBoxGeometry(0.06, 4.7, 0.48, 2, 0.015));

  [
    [-3.35, -158.0, "AWS", "#F59E0B", 4.15],
    [3.95, -158.0, "HCLOUD", "#22D3EE", 4.15],
    [-5.65, -161.2, "DO", "#38BDF8", 4.55],
    [2.95, -161.2, "OVH", "#F59E0B", 4.55],
  ].forEach(([mx, mz, label, col, badgeY]) => {
    const ledMat = col === "#F59E0B" ? softAmberMat : cyanEmissiveMat;
    const mon = new THREE.Group();
    mon.position.set(mx, 0, mz);
    const mp = new THREE.Mesh(monumentPlinthGeo, darkPlinthMat);
    mp.position.y = 0.15;
    mp.castShadow = !isMobile;
    mp.receiveShadow = true;
    mon.add(mp);

    const ms = new THREE.Mesh(monumentShaftGeo, matteObsidianMat);
    ms.position.y = 2.9;
    ms.castShadow = !isMobile;
    ms.receiveShadow = true;
    mon.add(ms);

    const cap = new THREE.Mesh(monumentCapGeo, darkPlinthMat);
    cap.position.y = 5.56;
    mon.add(cap);

    const tip = new THREE.Mesh(monumentTipGeo, ledMat);
    tip.position.y = 5.65;
    mon.add(tip);

    const spine = new THREE.Mesh(monumentSpineGeo, ledMat);
    spine.position.y = 2.9;
    mon.add(spine);

    const cloudBadge = makeFrostedPanel(0.95, 0.38, makeCloudTagCanvas(label, col), {
      framePad: 0.035,
      depth: 0.04,
      radius: 0.02,
      opacity: 0.96,
      emissiveIntensity: 0.96,
      isHeader: true,
    });
    cloudBadge.position.set(0, badgeY, 0.25);
    mon.add(cloudBadge);

    if (registerHotspot) {
      registerHotspot(mon, 4, `Multi-Cloud · ${label}`);
    }
    group.add(mon);

    // Floor data-bus conduit linking each Cloud Beacon straight to the AI Core Plinth (0, 0, -155.5)
    const startV = new THREE.Vector2(mx, mz);
    const endV = new THREE.Vector2(0, coreZ);
    const dist = startV.distanceTo(endV);
    const angle = Math.atan2(endV.x - startV.x, endV.y - startV.y);

    const busGroup = new THREE.Group();
    busGroup.position.set((mx + 0) * 0.5, 0.025, (mz + coreZ) * 0.5);
    busGroup.rotation.y = angle;
    const busBase = new THREE.Mesh(
      track(new RoundedBoxGeometry(0.28, 0.045, Math.max(1.0, dist - 2.1), 2, 0.012)),
      darkPlinthMat
    );
    busBase.receiveShadow = true;
    busGroup.add(busBase);
    const busSlit = new THREE.Mesh(
      track(new RoundedBoxGeometry(0.06, 0.016, Math.max(0.8, dist - 2.3), 2, 0.006)),
      ledMat
    );
    busSlit.position.y = 0.03;
    busGroup.add(busSlit);
    group.add(busGroup);
  });

  return { group, dsoMixers };
}

// ----------------------------------------------------------------------
// High-Resolution Frosted UI Canvas Renderers (Chapter 04)
// ----------------------------------------------------------------------

function makeCoreMonumentCanvas() {
  const c = document.createElement("canvas");
  c.width = 768;
  c.height = 208;
  const ctx = c.getContext("2d");

  ctx.fillStyle = "rgba(12, 9, 6, 0.96)";
  ctx.fillRect(0, 0, 768, 208);
  ctx.strokeStyle = "#F59E0B";
  ctx.lineWidth = 4;
  roundRectPath(ctx, 10, 10, 748, 188, 18);
  ctx.stroke();

  ctx.font = '700 30px "JetBrains Mono", monospace';
  ctx.fillStyle = "#F59E0B";
  ctx.textAlign = "center";
  ctx.fillText("dso.harshal.cloud // AI ENGINE  ↗", 384, 74);

  // Subtle interactive CTA pill strip at the bottom of the monument plaque
  ctx.fillStyle = "rgba(34, 211, 238, 0.14)";
  roundRectPath(ctx, 74, 108, 620, 56, 12);
  ctx.fill();
  ctx.strokeStyle = "rgba(34, 211, 238, 0.55)";
  ctx.lineWidth = 2;
  roundRectPath(ctx, 74, 108, 620, 56, 12);
  ctx.stroke();

  ctx.font = '600 22px "JetBrains Mono", monospace';
  ctx.fillStyle = "#22D3EE";
  ctx.fillText("17 SCANNERS · 61K+ THREATS · OPEN SITE →", 384, 144);
  return c;
}

function makeCloudTagCanvas(label, color) {
  const c = document.createElement("canvas");
  c.width = 320;
  c.height = 128;
  const ctx = c.getContext("2d");

  ctx.fillStyle = "#0b0907";
  ctx.fillRect(0, 0, 320, 128);
  ctx.strokeStyle = color;
  ctx.lineWidth = 4;
  roundRectPath(ctx, 10, 10, 300, 108, 16);
  ctx.stroke();

  ctx.font = '700 44px "JetBrains Mono", monospace';
  ctx.fillStyle = "#fff8eb";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(label, 160, 65);
  return c;
}

function makeDsoStripCanvas() {
  const c = document.createElement("canvas");
  c.width = 1024;
  c.height = 144;
  const ctx = c.getContext("2d");

  ctx.fillStyle = "rgba(18, 14, 9, 0.94)";
  ctx.fillRect(0, 0, 1024, 144);
  ctx.strokeStyle = "rgba(245, 158, 11, 0.5)";
  ctx.lineWidth = 3;
  roundRectPath(ctx, 8, 8, 1008, 128, 18);
  ctx.stroke();

  ctx.font = '700 28px "JetBrains Mono", monospace';
  ctx.fillStyle = "#F59E0B";
  ctx.fillText("DSO", 44, 82);

  ctx.font = '600 25px "JetBrains Mono", monospace';
  ctx.fillStyle = "#fef3c7";
  ctx.fillText("dso.harshal.cloud · 17 engines", 136, 82);

  ctx.fillStyle = "rgba(34, 211, 238, 0.18)";
  roundRectPath(ctx, 795, 38, 185, 68, 16);
  ctx.fill();
  ctx.strokeStyle = "#22D3EE";
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.font = '700 24px "JetBrains Mono", monospace';
  ctx.fillStyle = "#cffafe";
  ctx.fillText("LIVE AI", 834, 81);
  return c;
}

function makeTfAnsibleCanvas() {
  const c = document.createElement("canvas");
  c.width = 1024;
  c.height = 640;
  const ctx = c.getContext("2d");

  ctx.fillStyle = "rgba(18, 14, 9, 0.94)";
  ctx.fillRect(0, 0, 1024, 640);
  ctx.fillStyle = "rgba(26, 20, 12, 0.98)";
  ctx.fillRect(0, 0, 1024, 68);
  drawDots(ctx);

  ctx.font = '600 22px "JetBrains Mono", monospace';
  ctx.fillStyle = "#fde68a";
  ctx.fillText("infra/multi-cloud.tf  —  terraform", 136, 41);

  const lines = [
    ['module "aws_vpc_eks"  { asg = 6; rds = true; s3 = true }', "#F59E0B"],
    ['module "lambda_cdn"   { edge = "CloudFront"; waf = true }', "#22D3EE"],
    ['module "multi_cloud"  { hetzner = 4; do = 3; ovh = 2 }', "#7dd3fc"],
    ["", "#f1f5f9"],
    ["$ github-actions + gitlab-ci + jenkins -> EKS", "#F59E0B"],
    ["  turnaround: -45% faster · zero-downtime rollout", "#86efac"],
    ["$ wazuh-siem --verify && cloudwatch-slo --check", "#22D3EE"],
    ["  0 critical · 36K+ AI-patched across 4 clouds", "#fef3c7"],
  ];

  ctx.font = '500 26px "JetBrains Mono", monospace';
  lines.forEach(([txt, col], idx) => {
    ctx.fillStyle = "#785c38";
    ctx.fillText(String(idx + 1).padStart(2, "0"), 34, 132 + idx * 54);
    ctx.fillStyle = col;
    ctx.fillText(txt, 96, 132 + idx * 54);
  });
  return c;
}

function makeObservabilityCanvas() {
  const c = document.createElement("canvas");
  c.width = 1024;
  c.height = 640;
  const ctx = c.getContext("2d");

  ctx.fillStyle = "rgba(18, 14, 9, 0.94)";
  ctx.fillRect(0, 0, 1024, 640);
  ctx.fillStyle = "rgba(26, 20, 12, 0.98)";
  ctx.fillRect(0, 0, 1024, 68);
  drawDots(ctx);

  ctx.font = '600 22px "JetBrains Mono", monospace';
  ctx.fillStyle = "#fde68a";
  ctx.fillText("prometheus + grafana · fleet SLO", 136, 41);

  const metrics = [
    ["DEPLOY SPEED", "-45% FASTER", "#F59E0B"],
    ["AI AUTO-RESOLVED", "36,180+", "#22D3EE"],
    ["PRODUCTION SLA", "99.9% UPTIME", "#38BDF8"],
    ["SIEM & SCANNERS", "WAZUH · 17", "#FBBF24"],
  ];
  metrics.forEach(([label, val, col], idx) => {
    const bx = 56 + (idx % 2) * 470;
    const by = 112 + Math.floor(idx / 2) * 235;
    ctx.fillStyle = "rgba(28, 22, 14, 0.88)";
    roundRectPath(ctx, bx, by, 438, 198, 16);
    ctx.fill();
    ctx.strokeStyle = col;
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.font = '600 22px "JetBrains Mono", monospace';
    ctx.fillStyle = "#cbd5e1";
    ctx.fillText(label, bx + 28, by + 58);
    ctx.font = '700 46px "Space Grotesk", sans-serif';
    ctx.fillStyle = col;
    ctx.fillText(val, bx + 28, by + 138);
  });
  return c;
}

function makePipelineBoxCanvas() {
  const c = document.createElement("canvas");
  c.width = 768;
  c.height = 600;
  const ctx = c.getContext("2d");

  ctx.fillStyle = "rgba(15, 11, 8, 0.95)";
  ctx.fillRect(0, 0, 768, 600);
  ctx.fillStyle = "#17120c";
  ctx.fillRect(0, 0, 768, 64);
  drawDots(ctx);

  ctx.font = '700 22px "JetBrains Mono", monospace';
  ctx.fillStyle = "#F59E0B";
  ctx.fillText("CI/CD PIPELINE // PROD RELEASE", 132, 41);

  const stages = [
    ["01 GIT + CI/CD", "GitHub Actions · GitLab · Jenkins", "#38BDF8"],
    ["02 17 SCANNERS + WAZUH", "Semgrep · Trivy · CodePipeline", "#22D3EE"],
    ["03 TERRAFORM + AWS", "VPC · ASG · RDS · S3 · CloudFront", "#F59E0B"],
    ["04 EKS + SRE SLO (-45%)", "Prometheus · Grafana · CloudWatch", "#86efac"],
  ];

  // Vertical spine connecting stages
  ctx.strokeStyle = "rgba(245, 158, 11, 0.48)";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(86, 128);
  ctx.lineTo(86, 518);
  ctx.stroke();

  stages.forEach(([title, sub, col], idx) => {
    const y = 96 + idx * 118;
    ctx.fillStyle = "rgba(24, 19, 13, 0.9)";
    roundRectPath(ctx, 132, y, 594, 88, 14);
    ctx.fill();
    ctx.strokeStyle = col;
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.arc(86, y + 44, 13, 0, Math.PI * 2);
    ctx.fill();

    ctx.font = '700 23px "JetBrains Mono", monospace';
    ctx.fillStyle = col;
    ctx.fillText(title, 158, y + 36);

    ctx.font = '500 20px "JetBrains Mono", monospace';
    ctx.fillStyle = "#e2e8f0";
    ctx.fillText(sub, 158, y + 69);
  });
  return c;
}

function makeTerraformDeskCanvas() {
  const c = document.createElement("canvas");
  c.width = 1024;
  c.height = 600;
  const ctx = c.getContext("2d");

  ctx.fillStyle = "rgba(18, 14, 9, 0.96)";
  ctx.fillRect(0, 0, 1024, 600);
  ctx.fillStyle = "#16110b";
  ctx.fillRect(0, 0, 1024, 62);

  ctx.font = '600 22px "JetBrains Mono", monospace';
  ctx.fillStyle = "#F59E0B";
  ctx.fillText("terraform apply -auto-approve · prod-fleet", 34, 39);

  const lines = [
    ["+ aws_vpc_eks_asg_rds_s3.prod   [created]", "#F59E0B"],
    ["+ hcloud_do_ovh_mesh[0..8]      [created]", "#22D3EE"],
    ["+ cloudfront_lambda_iam.edge    [created]", "#7dd3fc"],
    ["~ wazuh_siem_ufw_hardened       [applied]", "#fde68a"],
    ["", "#f1f5f9"],
    ["-45% deploy time · 99.9% SLA verified.", "#86efac"],
  ];
  ctx.font = '500 28px "JetBrains Mono", monospace';
  lines.forEach(([txt, col], idx) => {
    ctx.fillStyle = col;
    ctx.fillText(txt, 40, 138 + idx * 66);
  });
  return c;
}

function makeAiTriageDeskCanvas() {
  const c = document.createElement("canvas");
  c.width = 768;
  c.height = 600;
  const ctx = c.getContext("2d");

  ctx.fillStyle = "rgba(18, 14, 9, 0.96)";
  ctx.fillRect(0, 0, 768, 600);
  ctx.fillStyle = "#16110b";
  ctx.fillRect(0, 0, 768, 62);

  ctx.font = '700 22px "JetBrains Mono", monospace';
  ctx.fillStyle = "#22D3EE";
  ctx.fillText("dso.harshal.cloud // AI AUTO-FIX", 32, 39);

  const cards = [
    ["SEMGREP", "Patched SQLi via PR #814", "#F59E0B"],
    ["GITLEAKS", "Key rotated + vault sealed", "#22D3EE"],
    ["TRIVY", "Base image bumped alpine:3.21", "#38BDF8"],
  ];
  cards.forEach(([tag, msg, col], idx) => {
    const y = 104 + idx * 150;
    ctx.strokeStyle = col;
    ctx.lineWidth = 3;
    roundRectPath(ctx, 32, y, 704, 118, 14);
    ctx.stroke();
    ctx.font = '700 22px "JetBrains Mono", monospace';
    ctx.fillStyle = col;
    ctx.fillText(tag, 56, y + 44);
    ctx.font = '500 24px "JetBrains Mono", monospace';
    ctx.fillStyle = "#fef3c7";
    ctx.fillText(msg, 56, y + 88);
  });
  return c;
}

function makeDsoKioskCanvas(badge, heading, rows, vizType = "scan") {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 896;
  const ctx = c.getContext("2d");

  ctx.fillStyle = "rgba(18, 14, 9, 0.94)";
  ctx.fillRect(0, 0, 512, 896);

  ctx.strokeStyle = "rgba(245, 158, 11, 0.48)";
  ctx.lineWidth = 4;
  roundRectPath(ctx, 14, 14, 484, 868, 22);
  ctx.stroke();

  ctx.fillStyle = "rgba(245, 158, 11, 0.16)";
  roundRectPath(ctx, 36, 44, 330, 54, 12);
  ctx.fill();
  ctx.font = '700 25px "JetBrains Mono", monospace';
  ctx.fillStyle = "#F59E0B";
  ctx.fillText(badge, 56, 80);

  ctx.font = '700 31px "Space Grotesk", sans-serif';
  ctx.fillStyle = "#f8fafc";
  ctx.fillText(heading, 36, 152);

  // Visualization frame tailored per pillar
  ctx.fillStyle = "rgba(245, 158, 11, 0.08)";
  roundRectPath(ctx, 36, 192, 440, 210, 14);
  ctx.fill();
  ctx.strokeStyle = "#F59E0B";
  ctx.lineWidth = 3;
  ctx.stroke();

  if (vizType === "iac") {
    // Terraform -> AWS / HCLOUD / DO topology tree
    ctx.strokeStyle = "rgba(34, 211, 238, 0.6)";
    ctx.lineWidth = 2.5;
    [
      [126, 344],
      [256, 344],
      [386, 344],
    ].forEach(([cx, cy]) => {
      ctx.beginPath();
      ctx.moveTo(256, 240);
      ctx.lineTo(cx, cy);
      ctx.stroke();
    });
    ctx.fillStyle = "#F59E0B";
    roundRectPath(ctx, 196, 212, 120, 42, 8);
    ctx.fill();
    ctx.font = '700 18px "JetBrains Mono", monospace';
    ctx.fillStyle = "#0b0907";
    ctx.fillText("TF ROOT", 216, 239);
    [
      ["AWS", 76, "#F59E0B"],
      ["HCLOUD", 206, "#22D3EE"],
      ["DO", 336, "#38BDF8"],
    ].forEach(([lbl, bx, col]) => {
      ctx.fillStyle = "rgba(12, 9, 6, 0.9)";
      roundRectPath(ctx, bx, 326, 100, 44, 8);
      ctx.fill();
      ctx.strokeStyle = col;
      ctx.lineWidth = 2.5;
      ctx.stroke();
      ctx.fillStyle = col;
      ctx.fillText(lbl, bx + (lbl.length === 2 ? 36 : 16), 354);
    });
  } else if (vizType === "obs") {
    // Prometheus / Grafana dual SLO waveform bars
    const series = [92, 128, 108, 144, 118, 152, 138, 160, 148, 164];
    series.forEach((h, idx) => {
      const bx = 56 + idx * 41;
      ctx.fillStyle = idx % 2 === 0 ? "#F59E0B" : "#22D3EE";
      roundRectPath(ctx, bx, 382 - h, 24, h, 5);
      ctx.fill();
    });
  } else if (vizType === "compliance") {
    // 7 Compliance Frameworks grid
    const fws = ["SOC2", "ISO27", "CIS", "NIST", "HIPAA", "PCI", "GDPR"];
    fws.forEach((fw, idx) => {
      const colIdx = idx % 4;
      const rowIdx = Math.floor(idx / 4);
      const bx = 52 + colIdx * 102 + (rowIdx === 1 ? 48 : 0);
      const by = 224 + rowIdx * 76;
      ctx.fillStyle = "rgba(34, 211, 238, 0.14)";
      roundRectPath(ctx, bx, by, 88, 52, 10);
      ctx.fill();
      ctx.strokeStyle = idx % 2 === 0 ? "#F59E0B" : "#22D3EE";
      ctx.lineWidth = 2.5;
      ctx.stroke();
      ctx.font = '700 18px "JetBrains Mono", monospace';
      ctx.fillStyle = "#f8fafc";
      ctx.fillText(fw, bx + 14, by + 32);
    });
  } else {
    // 17 Security Scanner Nodes Grid
    for (let i = 0; i < 17; i++) {
      const colIdx = i % 6;
      const rowIdx = Math.floor(i / 6);
      const bx = 66 + colIdx * 64;
      const by = 222 + rowIdx * 54;
      ctx.fillStyle = i % 3 === 0 ? "#22D3EE" : "#F59E0B";
      roundRectPath(ctx, bx, by, 44, 34, 8);
      ctx.fill();
    }
  }

  ctx.font = '600 24px "JetBrains Mono", monospace';
  rows.forEach(([txt, col], idx) => {
    const ry = 468 + idx * 88;
    ctx.fillStyle = "rgba(12, 9, 6, 0.84)";
    roundRectPath(ctx, 36, ry - 36, 440, 62, 10);
    ctx.fill();
    ctx.fillStyle = col;
    ctx.fillText(txt, 56, ry + 4);
  });
  return c;
}
