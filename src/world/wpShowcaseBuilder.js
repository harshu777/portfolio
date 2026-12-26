import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { makeBrushedMetalCanvas } from "./wpZoneBuilder.js";

const STAGING_BLUE = new THREE.Color("#1e3a5f");
const ACTIVE_WP_BLUE = new THREE.Color("#38BDF8");
const LIVE_EMERALD = new THREE.Color("#22c55e");
const glowColor = new THREE.Color();

/**
 * Builds Chapter 01's post-gate Production Shipments corridor behind Z = -31.5:
 * - 3 paired brushed-obsidian WordPress build kiosks (Z = -36.5, -42.5, -48.5)
 *   lighting up row-by-row from staging amber -> live amber/emerald as Harshal passes
 * - Compact responsive Desktop + Mobile device preview studio desk (Z = -37.2)
 * - Overhead architectural truss rails linking the 3 rows
 */
export function buildWpPostGateAisle({ track, isMobile = false, registerHotspot }) {
  const group = new THREE.Group();
  const kioskMixers = [];

  const brushed = track(new THREE.CanvasTexture(makeBrushedMetalCanvas()));
  brushed.colorSpace = THREE.NoColorSpace;
  brushed.wrapS = brushed.wrapT = THREE.RepeatWrapping;
  brushed.repeat.set(2, 4);

  const matteChassisMat = track(
    new THREE.MeshStandardMaterial({
      color: new THREE.Color("#0b1015"),
      roughness: 0.72,
      metalness: 0.24,
      roughnessMap: brushed,
      bumpMap: brushed,
      bumpScale: 0.008,
      envMapIntensity: 1.15,
    })
  );
  const darkPlinthMat = track(
    new THREE.MeshStandardMaterial({
      color: new THREE.Color("#070a0e"),
      roughness: 0.8,
      metalness: 0.16,
      bumpMap: brushed,
      bumpScale: 0.006,
      envMapIntensity: 0.95,
    })
  );
  const trimMat = track(
    new THREE.MeshStandardMaterial({
      color: new THREE.Color("#1a222b"),
      roughness: 0.52,
      metalness: 0.42,
      roughnessMap: brushed,
      envMapIntensity: 1.2,
    })
  );
  const warmAccentMat = track(
    new THREE.MeshStandardMaterial({
      color: ACTIVE_WP_BLUE,
      emissive: ACTIVE_WP_BLUE,
      emissiveIntensity: 1.4,
      roughness: 0.35,
      metalness: 0.12,
    })
  );

  // Shared kiosk geometries
  const geo = {
    plinth: track(new RoundedBoxGeometry(1.56, 0.28, 0.86, 4, 0.06)),
    pillar: track(new RoundedBoxGeometry(1.36, 3.35, 0.34, 4, 0.045)),
    cap: track(new RoundedBoxGeometry(1.48, 0.14, 0.44, 3, 0.035)),
    sideLed: track(new RoundedBoxGeometry(0.036, 2.85, 0.036, 2, 0.01)),
    badgeLed: track(new RoundedBoxGeometry(0.56, 0.045, 0.04, 2, 0.01)),
    bezel: track(new RoundedBoxGeometry(1.18, 1.98, 0.055, 4, 0.025)),
    screen: track(new THREE.PlaneGeometry(1.08, 1.88)),
    trayRail: track(new RoundedBoxGeometry(0.06, 0.09, 14.5, 2, 0.015)),
    trayCross: track(new RoundedBoxGeometry(0.68, 0.04, 0.08, 2, 0.01)),
  };

  const makeScreenMat = (canvas) => {
    const tex = track(new THREE.CanvasTexture(canvas));
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 8;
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

  const rowSpecs = [
    {
      z: -36.5,
      leftCanvas: makeKioskCanvas("ROW_01 // BLOCKS", "Gutenberg & Flex Grid", [
        ["wp_block_register()", "#38BDF8"],
        ["grid: repeat(3, 1fr)", "#f1f5f9"],
        ["mobile: 390px OK", "#7dd3fc"],
        ["status: STAGED", "#22c55e"],
      ]),
      rightCanvas: makeKioskCanvas("THEME // CSS", "Responsive Stylesheets", [
        ["clamp(1.1rem, 2vw)", "#38BDF8"],
        ["theme.json palette", "#f1f5f9"],
        ["zero-overflow: true", "#7dd3fc"],
        ["cascade: CLEAN", "#22c55e"],
      ]),
    },
    {
      z: -42.5,
      leftCanvas: makeKioskCanvas("DEBUG // LOGS", "Production Hygiene", [
        ["WP_DEBUG: false", "#22c55e"],
        ["PHP 8.0 · 0 notices", "#f1f5f9"],
        ["enqueue_defer: ON", "#7dd3fc"],
        ["uptime: 99.9%", "#38BDF8"],
      ]),
      rightCanvas: makeKioskCanvas("PERF // 98", "Lighthouse Speed Audit", [
        ["Performance: 98/100", "#22c55e"],
        ["LCP: 1.1s  CLS: 0.00", "#f1f5f9"],
        ["WebP + Minify: ON", "#7dd3fc"],
        ["TTFB: 140ms", "#38BDF8"],
      ]),
    },
    {
      z: -48.5,
      leftCanvas: makeKioskCanvas("LAUNCH // LIVE", "Client Production Go-Live", [
        ["SSL / TLS 1.3 OK", "#22c55e"],
        ["HTTP/2 200 OK", "#f1f5f9"],
        ["Client Handoff Done", "#38BDF8"],
        ["status: DEPLOYED", "#22c55e"],
      ]),
      rightCanvas: makeKioskCanvas("NEXT -> INFRA", "Scaling Beyond CMS", [
        ["VPS + Linux Root", "#7dd3fc"],
        ["CentOS Provisioning", "#f1f5f9"],
        ["Shell Automation", "#38BDF8"],
        ["stage: 02 READY", "#22c55e"],
      ]),
    },
  ];

  // Build 3 showcase kiosk pairs cleanly down Z = -36.5 -> -48.5
  rowSpecs.forEach((row, rIdx) => {
    const rowLedMat = track(
      new THREE.MeshStandardMaterial({
        color: STAGING_BLUE,
        emissive: STAGING_BLUE,
        emissiveIntensity: 0.9,
        roughness: 0.36,
        metalness: 0.12,
      })
    );
    const rowStatusMat = track(
      new THREE.MeshStandardMaterial({
        color: STAGING_BLUE,
        emissive: STAGING_BLUE,
        emissiveIntensity: 0.85,
        roughness: 0.36,
        metalness: 0.12,
      })
    );

    const rowScreens = [];

    [-1, 1].forEach((side) => {
      const kiosk = new THREE.Group();
      kiosk.position.set(side * 4.85, 0, row.z);
      kiosk.rotation.y = side * -0.18;

      const plinth = new THREE.Mesh(geo.plinth, darkPlinthMat);
      plinth.position.y = 0.14;
      plinth.castShadow = !isMobile;
      plinth.receiveShadow = true;
      kiosk.add(plinth);

      const pillar = new THREE.Mesh(geo.pillar, matteChassisMat);
      pillar.position.y = 1.94;
      pillar.castShadow = !isMobile;
      pillar.receiveShadow = true;
      kiosk.add(pillar);

      const cap = new THREE.Mesh(geo.cap, darkPlinthMat);
      cap.position.y = 3.68;
      cap.castShadow = !isMobile;
      kiosk.add(cap);

      [-0.68, 0.68].forEach((lx) => {
        const rail = new THREE.Mesh(geo.sideLed, rowLedMat);
        rail.position.set(lx, 1.95, 0.18);
        kiosk.add(rail);
      });

      const statusBar = new THREE.Mesh(geo.badgeLed, rowStatusMat);
      statusBar.position.set(0, 3.45, 0.19);
      kiosk.add(statusBar);

      const bezel = new THREE.Mesh(geo.bezel, trimMat);
      bezel.position.set(0, 1.94, 0.19);
      kiosk.add(bezel);

      const screenMat = makeScreenMat(side < 0 ? row.leftCanvas : row.rightCanvas);
      rowScreens.push(screenMat);
      const face = new THREE.Mesh(geo.screen, screenMat);
      face.position.set(0, 1.94, 0.224);
      kiosk.add(face);

      const backFace = new THREE.Mesh(geo.screen, screenMat);
      backFace.position.set(0, 1.94, -0.182);
      backFace.rotation.y = Math.PI;
      kiosk.add(backFace);

      if (rIdx === 0 && side === -1 && registerHotspot) {
        registerHotspot(kiosk, 1, "Production WordPress Shipments");
      }

      group.add(kiosk);
    });

    kioskMixers.push({
      z: row.z,
      mix: 0,
      setDeployMix: (t) => {
        const tt = THREE.MathUtils.clamp(t, 0, 1);
        glowColor.copy(STAGING_BLUE).lerp(ACTIVE_WP_BLUE, tt);
        rowLedMat.color.copy(glowColor);
        rowLedMat.emissive.copy(glowColor);
        rowLedMat.emissiveIntensity = 0.7 + tt * 0.95;

        glowColor.copy(STAGING_BLUE).lerp(LIVE_EMERALD, tt);
        rowStatusMat.color.copy(glowColor);
        rowStatusMat.emissive.copy(glowColor);
        rowStatusMat.emissiveIntensity = 0.65 + tt * 1.1;

        rowScreens.forEach((m) => {
          m.emissiveIntensity = 0.56 + tt * 0.16;
        });
      },
    });
    kioskMixers[kioskMixers.length - 1].setDeployMix(0);
  });

  // Overhead studio light ribs connecting the 3 showcase kiosk rows (z = -35.5..-49.5)
  [-4.85, 4.85].forEach((tx) => {
    [-0.3, 0.3].forEach((dx) => {
      const rail = new THREE.Mesh(geo.trayRail, darkPlinthMat);
      rail.position.set(tx + dx, 4.9, -42.5);
      group.add(rail);
    });
    for (let rz = -36.5; rz >= -48.5; rz -= 1.5) {
      const cross = new THREE.Mesh(geo.trayCross, matteChassisMat);
      cross.position.set(tx, 4.86, rz);
      group.add(cross);
    }
  });

  // Responsive Device Preview Studio Desk inside the gate on clear left approach (z = -37.2)
  const deskGroup = new THREE.Group();
  deskGroup.position.set(-2.55, 0, -37.2);
  deskGroup.rotation.y = 0.42;

  const deskTop = new THREE.Mesh(
    track(new RoundedBoxGeometry(2.35, 0.07, 0.82, 3, 0.02)),
    matteChassisMat
  );
  deskTop.position.y = 0.92;
  deskTop.castShadow = !isMobile;
  deskTop.receiveShadow = true;
  deskGroup.add(deskTop);

  const legGeo = track(new RoundedBoxGeometry(0.08, 0.9, 0.74, 2, 0.015));
  [-1.08, 1.08].forEach((lx) => {
    const leg = new THREE.Mesh(legGeo, darkPlinthMat);
    leg.position.set(lx, 0.45, 0);
    leg.castShadow = !isMobile;
    leg.receiveShadow = true;
    deskGroup.add(leg);
  });

  // Under-desk warm accent strip + slim keyboard
  const deskKey = new THREE.Mesh(
    track(new RoundedBoxGeometry(0.82, 0.026, 0.24, 2, 0.008)),
    trimMat
  );
  deskKey.position.set(-0.22, 0.97, 0.2);
  deskGroup.add(deskKey);

  // Desktop WP Theme Customizer display (left of desk)
  const desktopMon = new THREE.Group();
  desktopMon.position.set(-0.32, 1.56, -0.14);
  desktopMon.rotation.y = 0.1;
  desktopMon.add(new THREE.Mesh(track(new RoundedBoxGeometry(1.26, 0.78, 0.05, 3, 0.018)), trimMat));
  const desktopFace = new THREE.Mesh(
    track(new THREE.PlaneGeometry(1.18, 0.7)),
    makeScreenMat(makeDeskCustomizerCanvas())
  );
  desktopFace.position.z = 0.03;
  desktopMon.add(desktopFace);
  const monNeck = new THREE.Mesh(
    track(new RoundedBoxGeometry(0.09, 0.3, 0.06, 2, 0.012)),
    darkPlinthMat
  );
  monNeck.position.set(0, -0.5, -0.02);
  desktopMon.add(monNeck);
  deskGroup.add(desktopMon);

  // Upright Mobile Breakpoint preview device stand (right of desk)
  const phoneStand = new THREE.Group();
  phoneStand.position.set(0.68, 1.46, -0.1);
  phoneStand.rotation.y = -0.14;
  phoneStand.add(new THREE.Mesh(track(new RoundedBoxGeometry(0.42, 0.76, 0.045, 3, 0.022)), trimMat));
  const phoneFace = new THREE.Mesh(
    track(new THREE.PlaneGeometry(0.36, 0.68)),
    makeScreenMat(makeMobilePreviewCanvas())
  );
  phoneFace.position.z = 0.027;
  phoneStand.add(phoneFace);
  const phoneNeck = new THREE.Mesh(
    track(new RoundedBoxGeometry(0.06, 0.22, 0.05, 2, 0.01)),
    darkPlinthMat
  );
  phoneNeck.position.set(0, -0.45, -0.01);
  phoneStand.add(phoneNeck);
  const phoneLed = new THREE.Mesh(
    track(new RoundedBoxGeometry(0.28, 0.018, 0.04, 2, 0.008)),
    warmAccentMat
  );
  phoneLed.position.set(0, -0.54, 0.04);
  phoneStand.add(phoneLed);
  deskGroup.add(phoneStand);

  if (registerHotspot) {
    registerHotspot(desktopMon, 1, "Responsive WordPress Studio");
  }
  group.add(deskGroup);

  return { group, kioskMixers };
}

// ----------------------------------------------------------------------
// Frosted Canvas Renderers for Post-Gate WordPress Showcase
// ----------------------------------------------------------------------

function roundRectPath(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

function makeKioskCanvas(badge, heading, rows) {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 896;
  const ctx = c.getContext("2d");

  ctx.fillStyle = "rgba(18, 25, 32, 0.94)";
  ctx.fillRect(0, 0, 512, 896);

  ctx.strokeStyle = "rgba(56, 189, 248, 0.45)";
  ctx.lineWidth = 4;
  roundRectPath(ctx, 14, 14, 484, 868, 22);
  ctx.stroke();

  // Top badge pill
  ctx.fillStyle = "rgba(33, 117, 155, 0.22)";
  roundRectPath(ctx, 36, 44, 290, 54, 12);
  ctx.fill();
  ctx.font = '700 26px "JetBrains Mono", monospace';
  ctx.fillStyle = "#38BDF8";
  ctx.fillText(badge, 56, 80);

  ctx.font = '700 32px "Space Grotesk", sans-serif';
  ctx.fillStyle = "#f8fafc";
  ctx.fillText(heading, 36, 152);

  // Decorative wireframe hero block
  ctx.fillStyle = "rgba(56, 189, 248, 0.08)";
  roundRectPath(ctx, 36, 192, 440, 210, 14);
  ctx.fill();
  ctx.strokeStyle = "#38BDF8";
  ctx.lineWidth = 3;
  ctx.stroke();

  ctx.strokeStyle = "rgba(56, 189, 248, 0.35)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(42, 198);
  ctx.lineTo(470, 396);
  ctx.moveTo(470, 198);
  ctx.lineTo(42, 396);
  ctx.stroke();

  // Telemetry & log lines
  ctx.font = '600 25px "JetBrains Mono", monospace';
  rows.forEach(([txt, col], idx) => {
    const ry = 468 + idx * 88;
    ctx.fillStyle = "rgba(11, 15, 20, 0.78)";
    roundRectPath(ctx, 36, ry - 36, 440, 62, 10);
    ctx.fill();
    ctx.fillStyle = col;
    ctx.fillText(txt, 56, ry + 4);
  });
  return c;
}

function makeDeskCustomizerCanvas() {
  const c = document.createElement("canvas");
  c.width = 1024;
  c.height = 600;
  const ctx = c.getContext("2d");

  ctx.fillStyle = "rgba(20, 27, 34, 0.96)";
  ctx.fillRect(0, 0, 1024, 600);
  ctx.fillStyle = "#0e1319";
  ctx.fillRect(0, 0, 1024, 62);

  ctx.font = '600 22px "JetBrains Mono", monospace';
  ctx.fillStyle = "#38BDF8";
  ctx.fillText("wp-admin // customize.php · Desktop (1440px)", 36, 39);

  // Left sidebar customizer controls
  ctx.fillStyle = "#111820";
  ctx.fillRect(24, 82, 240, 492);
  ctx.fillStyle = "rgba(56, 189, 248, 0.28)";
  [112, 178, 244, 310].forEach((y) => {
    roundRectPath(ctx, 42, y, 200, 38, 8);
    ctx.fill();
  });

  // Live theme preview canvas
  ctx.strokeStyle = "#38BDF8";
  ctx.lineWidth = 3;
  roundRectPath(ctx, 290, 92, 704, 240, 12);
  ctx.stroke();

  for (let i = 0; i < 3; i++) {
    ctx.strokeStyle = "rgba(125, 211, 252, 0.65)";
    roundRectPath(ctx, 290 + i * 242, 360, 220, 198, 12);
    ctx.stroke();
  }
  return c;
}

function makeMobilePreviewCanvas() {
  const c = document.createElement("canvas");
  c.width = 384;
  c.height = 720;
  const ctx = c.getContext("2d");

  ctx.fillStyle = "rgba(20, 27, 34, 0.96)";
  ctx.fillRect(0, 0, 384, 720);
  ctx.fillStyle = "#0e1319";
  ctx.fillRect(0, 0, 384, 54);

  ctx.font = '700 18px "JetBrains Mono", monospace';
  ctx.fillStyle = "#22c55e";
  ctx.fillText("390x844 · RESPONSIVE", 26, 34);

  ctx.strokeStyle = "#38BDF8";
  ctx.lineWidth = 3;
  roundRectPath(ctx, 28, 78, 328, 190, 12);
  ctx.stroke();

  [292, 424, 556].forEach((y) => {
    ctx.strokeStyle = "rgba(125, 211, 252, 0.6)";
    roundRectPath(ctx, 28, y, 328, 110, 12);
    ctx.stroke();
  });
  return c;
}
