import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { makeBrushedMetalCanvas } from "./wpZoneBuilder.js";

const IDLE_TEAL = new THREE.Color("#2e2959");
const LIVE_MINT = new THREE.Color("#A78BFA");
const LIVE_CYAN = new THREE.Color("#22D3EE");
const mixCol = new THREE.Color();

function roundRectPath(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

function makeWhiteRadialPoolCanvas() {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext("2d");
  const grad = ctx.createRadialGradient(128, 128, 8, 128, 128, 128);
  grad.addColorStop(0, "rgba(255, 255, 255, 0.45)");
  grad.addColorStop(0.45, "rgba(255, 255, 255, 0.14)");
  grad.addColorStop(1, "rgba(255, 255, 255, 0.0)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);
  return c;
}

/**
 * Builds Chapter 03's Post-Gate Kubernetes & Hardened Container Aisle (Z = -107.5 to -120.5):
 * - 3 paired brushed-obsidian K8s node telemetry kiosks with compact top ISO container caps
 *   lighting up row-by-row from idle teal -> live mint/cyan as Harshal passes
 * - Grounded floor conduit light slits + radial floor pools per row
 * - Overhead architectural busway rails linking the 3 rows
 * - In-gate Kubernetes Ops & SecOps dual-display studio desk at (-2.65, 0, -108.0)
 */
export function buildK8sPostGateAisle({ track, isMobile = false, registerHotspot }) {
  const group = new THREE.Group();
  const aisleMixers = [];

  const brushed = track(new THREE.CanvasTexture(makeBrushedMetalCanvas()));
  brushed.colorSpace = THREE.NoColorSpace;
  brushed.wrapS = brushed.wrapT = THREE.RepeatWrapping;
  brushed.repeat.set(2, 4);

  const matteChassisMat = track(
    new THREE.MeshStandardMaterial({
      color: new THREE.Color("#0c0c18"),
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
      color: new THREE.Color("#070810"),
      roughness: 0.8,
      metalness: 0.16,
      bumpMap: brushed,
      bumpScale: 0.006,
      envMapIntensity: 0.95,
    })
  );
  const podSteelMat = track(
    new THREE.MeshStandardMaterial({
      color: new THREE.Color("#10162b"),
      roughness: 0.54,
      metalness: 0.4,
      roughnessMap: brushed,
      bumpMap: brushed,
      bumpScale: 0.006,
      envMapIntensity: 1.2,
    })
  );
  const trimMat = track(
    new THREE.MeshStandardMaterial({
      color: new THREE.Color("#1d223d"),
      roughness: 0.48,
      metalness: 0.48,
      roughnessMap: brushed,
      envMapIntensity: 1.25,
    })
  );
  const mintAccentMat = track(
    new THREE.MeshStandardMaterial({
      color: LIVE_MINT,
      emissive: LIVE_MINT,
      emissiveIntensity: 1.45,
      roughness: 0.34,
      metalness: 0.12,
    })
  );

  const poolTex = track(new THREE.CanvasTexture(makeWhiteRadialPoolCanvas()));

  const geo = {
    plinth: track(new RoundedBoxGeometry(1.58, 0.28, 0.92, 4, 0.06)),
    pillar: track(new RoundedBoxGeometry(1.38, 3.38, 0.38, 4, 0.045)),
    podCap: track(new RoundedBoxGeometry(1.54, 0.52, 0.56, 3, 0.035)),
    podRib: track(new RoundedBoxGeometry(0.05, 0.42, 0.6, 2, 0.01)),
    sideLed: track(new RoundedBoxGeometry(0.036, 2.88, 0.036, 2, 0.01)),
    badgeLed: track(new RoundedBoxGeometry(0.62, 0.045, 0.04, 2, 0.01)),
    bezel: track(new RoundedBoxGeometry(1.18, 1.98, 0.055, 4, 0.025)),
    screen: track(new THREE.PlaneGeometry(1.08, 1.88)),
    pool: track(new THREE.CircleGeometry(2.1, 36)).rotateX(-Math.PI / 2),
    conduitBase: track(new RoundedBoxGeometry(1.55, 0.06, 0.34, 2, 0.015)),
    conduitSlit: track(new RoundedBoxGeometry(1.36, 0.018, 0.065, 2, 0.008)),
    trayRail: track(new RoundedBoxGeometry(0.06, 0.09, 15.0, 2, 0.015)),
    trayCross: track(new RoundedBoxGeometry(0.68, 0.04, 0.08, 2, 0.01)),
    gantryLed: track(new RoundedBoxGeometry(0.52, 0.022, 0.09, 2, 0.006)),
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
      z: -107.5,
      leftCanvas: makeK8sKioskCanvas("POD // DOCKER", "Isolated Container Fleet", [
        ["Docker images + Compose", "#22D3EE"],
        ["TLS 1.3 + Nginx ingress", "#f1f5f9"],
        ["mTLS service isolation", "#c4b5fd"],
        ["p99 latency: 12.4ms", "#A78BFA"],
      ]),
      rightCanvas: makeK8sKioskCanvas("FLEET // 4 CLOUDS", "Hetzner · DO · OVH · AWS", [
        ["Hetzner · DO · OVH · EC2", "#A78BFA"],
        ["Docker + K8s orchestration", "#f1f5f9"],
        ["containerd · rootless", "#22D3EE"],
        ["global SLA: 99.9% uptime", "#A78BFA"],
      ]),
    },
    {
      z: -114.0,
      leftCanvas: makeK8sKioskCanvas("SEC // WAZUH", "Wazuh SIEM & ELK Logs", [
        ["Wazuh agent: all nodes", "#A78BFA"],
        ["ELK log correlation: ON", "#f1f5f9"],
        ["UFW + IPTables + Fail2Ban", "#22D3EE"],
        ["CIS L2 score: 99.4%", "#A78BFA"],
      ]),
      rightCanvas: makeK8sKioskCanvas("DR // ZERO-DOWNTIME", "Block Replicas & DB Sync", [
        ["Bit-by-bit block replicas", "#A78BFA"],
        ["Zero-downtime DB migrate", "#f1f5f9"],
        ["snapshot failover: tested", "#22D3EE"],
        ["RPO / data loss: ZERO", "#A78BFA"],
      ]),
    },
    {
      z: -120.5,
      leftCanvas: makeK8sKioskCanvas("SRE // OBSERVE", "Zabbix · New Relic · Uptime", [
        ["Zabbix host metrics: ON", "#A78BFA"],
        ["New Relic APM tracing", "#f1f5f9"],
        ["UptimeRobot synthetic probes", "#22D3EE"],
        ["bottleneck triage: active", "#A78BFA"],
      ]),
      rightCanvas: makeK8sKioskCanvas("NEXT -> DEVOPS", "EKS · Terraform · -45%", [
        ["AWS VPC · ASG · RDS · S3", "#22D3EE"],
        ["GitHub Actions · Jenkins", "#f1f5f9"],
        ["dso.harshal.cloud", "#F59E0B"],
        ["stage: 04 READY", "#A78BFA"],
      ]),
    },
  ];

  rowSpecs.forEach((row, rIdx) => {
    const railLedMat = track(
      new THREE.MeshStandardMaterial({
        color: IDLE_TEAL,
        emissive: IDLE_TEAL,
        emissiveIntensity: 0.9,
        roughness: 0.35,
        metalness: 0.12,
      })
    );
    const statusBarMat = track(
      new THREE.MeshStandardMaterial({
        color: IDLE_TEAL,
        emissive: IDLE_TEAL,
        emissiveIntensity: 0.95,
        roughness: 0.35,
        metalness: 0.12,
      })
    );
    const poolMat = track(
      new THREE.MeshBasicMaterial({
        map: poolTex,
        color: LIVE_CYAN,
        transparent: true,
        opacity: 0.24,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      })
    );

    const rowScreens = [];

    [-1, 1].forEach((side) => {
      const kiosk = new THREE.Group();
      kiosk.position.set(side * 4.95, 0, row.z);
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

      // Corrugated micro-container crown crowning each K8s kiosk
      const podCap = new THREE.Mesh(geo.podCap, podSteelMat);
      podCap.position.y = 3.88;
      podCap.castShadow = !isMobile;
      podCap.receiveShadow = true;
      kiosk.add(podCap);
      for (let r = -2; r <= 2; r++) {
        const rib = new THREE.Mesh(geo.podRib, trimMat);
        rib.position.set(r * 0.26, 3.88, 0);
        kiosk.add(rib);
      }

      [-0.69, 0.69].forEach((lx) => {
        const rail = new THREE.Mesh(geo.sideLed, railLedMat);
        rail.position.set(lx, 1.95, 0.195);
        kiosk.add(rail);
      });

      const statusBar = new THREE.Mesh(geo.badgeLed, statusBarMat);
      statusBar.position.set(0, 3.46, 0.205);
      kiosk.add(statusBar);

      const bezel = new THREE.Mesh(geo.bezel, trimMat);
      bezel.position.set(0, 1.94, 0.205);
      bezel.castShadow = !isMobile;
      kiosk.add(bezel);

      const screenMat = makeScreenMat(side < 0 ? row.leftCanvas : row.rightCanvas);
      rowScreens.push(screenMat);

      const face = new THREE.Mesh(geo.screen, screenMat);
      face.position.set(0, 1.94, 0.239);
      kiosk.add(face);

      const backFace = new THREE.Mesh(geo.screen, screenMat);
      backFace.position.set(0, 1.94, -0.2);
      backFace.rotation.y = Math.PI;
      kiosk.add(backFace);

      if (rIdx === 0 && side === -1 && registerHotspot) {
        registerHotspot(kiosk, 3, "Kubernetes & Hardened Fleet");
      }
      group.add(kiosk);

      // Grounded radial glow pool + cable conduit slit + overhead LED bar
      const pool = new THREE.Mesh(geo.pool, poolMat);
      pool.position.set(side * 4.95, 0.012, row.z);
      group.add(pool);

      const conduit = new THREE.Mesh(geo.conduitBase, darkPlinthMat);
      conduit.position.set(side * 3.55, 0.03, row.z);
      conduit.receiveShadow = true;
      group.add(conduit);

      const slit = new THREE.Mesh(geo.conduitSlit, statusBarMat);
      slit.position.set(side * 3.55, 0.065, row.z);
      group.add(slit);

      const gantryLed = new THREE.Mesh(geo.gantryLed, statusBarMat);
      gantryLed.position.set(side * 4.95, 4.82, row.z);
      group.add(gantryLed);
    });

    aisleMixers.push({
      z: row.z,
      mix: 0,
      setRowMix: (t) => {
        const tt = THREE.MathUtils.clamp(t, 0, 1);
        mixCol.copy(IDLE_TEAL).lerp(LIVE_CYAN, tt);
        railLedMat.color.copy(mixCol);
        railLedMat.emissive.copy(mixCol);
        railLedMat.emissiveIntensity = 0.7 + tt * 0.95;

        mixCol.copy(IDLE_TEAL).lerp(LIVE_MINT, tt);
        statusBarMat.color.copy(mixCol);
        statusBarMat.emissive.copy(mixCol);
        statusBarMat.emissiveIntensity = 0.75 + tt * 1.1;

        poolMat.color.copy(mixCol);
        poolMat.opacity = 0.2 + tt * 0.18;

        rowScreens.forEach((m) => {
          m.emissiveIntensity = 0.56 + tt * 0.16;
        });
      },
    });
    aisleMixers[aisleMixers.length - 1].setRowMix(0);
  });

  // Overhead cluster busway rails linking the 3 rows (z = -106.5..-121.5)
  [-4.95, 4.95].forEach((tx) => {
    [-0.3, 0.3].forEach((dx) => {
      const rail = new THREE.Mesh(geo.trayRail, darkPlinthMat);
      rail.position.set(tx + dx, 4.9, -114.0);
      group.add(rail);
    });
    for (let rz = -107.5; rz >= -120.5; rz -= 1.625) {
      const cross = new THREE.Mesh(geo.trayCross, matteChassisMat);
      cross.position.set(tx, 4.86, rz);
      group.add(cross);
    }
  });

  // In-gate K8s Control & SecOps Workstation on clear left margin (z = -108.2)
  const opsDesk = new THREE.Group();
  opsDesk.position.set(-2.65, 0, -108.2);
  opsDesk.rotation.y = 0.42;

  const deskTop = new THREE.Mesh(
    track(new RoundedBoxGeometry(2.35, 0.07, 0.82, 3, 0.02)),
    matteChassisMat
  );
  deskTop.position.y = 0.92;
  deskTop.castShadow = !isMobile;
  deskTop.receiveShadow = true;
  opsDesk.add(deskTop);

  const legGeo = track(new RoundedBoxGeometry(0.08, 0.9, 0.74, 2, 0.015));
  [-1.08, 1.08].forEach((lx) => {
    const leg = new THREE.Mesh(legGeo, darkPlinthMat);
    leg.position.set(lx, 0.45, 0);
    leg.castShadow = !isMobile;
    leg.receiveShadow = true;
    opsDesk.add(leg);
  });

  const deskKeyboard = new THREE.Mesh(
    track(new RoundedBoxGeometry(0.82, 0.026, 0.24, 2, 0.008)),
    trimMat
  );
  deskKeyboard.position.set(-0.2, 0.97, 0.2);
  opsDesk.add(deskKeyboard);

  const deskSlit = new THREE.Mesh(
    track(new RoundedBoxGeometry(2.05, 0.018, 0.1, 2, 0.008)),
    mintAccentMat
  );
  deskSlit.position.set(0, 0.015, 0.34);
  opsDesk.add(deskSlit);

  // Main K8s Pod Lens Monitor (left of desk)
  const mainMon = new THREE.Group();
  mainMon.position.set(-0.32, 1.56, -0.14);
  mainMon.rotation.y = 0.1;
  mainMon.add(new THREE.Mesh(track(new RoundedBoxGeometry(1.26, 0.78, 0.05, 3, 0.018)), trimMat));
  const mainFace = new THREE.Mesh(
    track(new THREE.PlaneGeometry(1.18, 0.7)),
    makeScreenMat(makeOpsLensCanvas())
  );
  mainFace.position.z = 0.03;
  mainMon.add(mainFace);
  const neck = new THREE.Mesh(
    track(new RoundedBoxGeometry(0.09, 0.3, 0.06, 2, 0.012)),
    darkPlinthMat
  );
  neck.position.set(0, -0.5, -0.02);
  mainMon.add(neck);
  opsDesk.add(mainMon);

  // Vertical Container Scan Monitor (right of desk)
  const scanMon = new THREE.Group();
  scanMon.position.set(0.68, 1.46, -0.1);
  scanMon.rotation.y = -0.14;
  scanMon.add(new THREE.Mesh(track(new RoundedBoxGeometry(0.44, 0.76, 0.045, 3, 0.022)), trimMat));
  const scanFace = new THREE.Mesh(
    track(new THREE.PlaneGeometry(0.38, 0.68)),
    makeScreenMat(makeTrivyScanCanvas())
  );
  scanFace.position.z = 0.027;
  scanMon.add(scanFace);
  const scanNeck = new THREE.Mesh(
    track(new RoundedBoxGeometry(0.06, 0.22, 0.05, 2, 0.01)),
    darkPlinthMat
  );
  scanNeck.position.set(0, -0.45, -0.01);
  scanMon.add(scanNeck);
  const scanLed = new THREE.Mesh(
    track(new RoundedBoxGeometry(0.28, 0.018, 0.04, 2, 0.008)),
    mintAccentMat
  );
  scanLed.position.set(0, -0.54, 0.04);
  scanMon.add(scanLed);
  opsDesk.add(scanMon);

  if (registerHotspot) {
    registerHotspot(mainMon, 3, "EKS Ops & Container Audit");
  }
  group.add(opsDesk);

  return { group, aisleMixers };
}

// ----------------------------------------------------------------------
// Frosted Canvas Renderers for Chapter 03 Aisle
// ----------------------------------------------------------------------

function makeK8sKioskCanvas(badge, heading, rows) {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 896;
  const ctx = c.getContext("2d");

  ctx.fillStyle = "rgba(10, 10, 20, 0.94)";
  ctx.fillRect(0, 0, 512, 896);

  ctx.strokeStyle = "rgba(167, 139, 250, 0.45)";
  ctx.lineWidth = 4;
  roundRectPath(ctx, 14, 14, 484, 868, 22);
  ctx.stroke();

  ctx.fillStyle = "rgba(167, 139, 250, 0.16)";
  roundRectPath(ctx, 36, 44, 290, 54, 12);
  ctx.fill();
  ctx.font = '700 25px "JetBrains Mono", monospace';
  ctx.fillStyle = "#c4b5fd";
  ctx.fillText(badge, 56, 80);

  ctx.font = '700 31px "Space Grotesk", sans-serif';
  ctx.fillStyle = "#f8fafc";
  ctx.fillText(heading, 36, 152);

  // Decorative K8s Pod topology diagram
  ctx.fillStyle = "rgba(34, 211, 238, 0.08)";
  roundRectPath(ctx, 36, 192, 440, 210, 14);
  ctx.fill();
  ctx.strokeStyle = "#22D3EE";
  ctx.lineWidth = 3;
  ctx.stroke();

  const nodes = [
    [136, 296],
    [256, 252],
    [256, 342],
    [376, 296],
  ];
  ctx.strokeStyle = "rgba(167, 139, 250, 0.5)";
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(136, 296);
  ctx.lineTo(256, 252);
  ctx.lineTo(376, 296);
  ctx.lineTo(256, 342);
  ctx.closePath();
  ctx.stroke();
  nodes.forEach(([nx, ny], idx) => {
    ctx.fillStyle = idx === 0 || idx === 3 ? "#22D3EE" : "#A78BFA";
    ctx.beginPath();
    ctx.arc(nx, ny, 16, 0, Math.PI * 2);
    ctx.fill();
  });

  ctx.font = '600 24px "JetBrains Mono", monospace';
  rows.forEach(([txt, col], idx) => {
    const ry = 468 + idx * 88;
    ctx.fillStyle = "rgba(8, 8, 16, 0.82)";
    roundRectPath(ctx, 36, ry - 36, 440, 62, 10);
    ctx.fill();
    ctx.fillStyle = col;
    ctx.fillText(txt, 56, ry + 4);
  });
  return c;
}

function makeOpsLensCanvas() {
  const c = document.createElement("canvas");
  c.width = 1024;
  c.height = 600;
  const ctx = c.getContext("2d");

  ctx.fillStyle = "rgba(10, 10, 20, 0.96)";
  ctx.fillRect(0, 0, 1024, 600);
  ctx.fillStyle = "#121226";
  ctx.fillRect(0, 0, 1024, 62);

  ctx.font = '600 22px "JetBrains Mono", monospace';
  ctx.fillStyle = "#c4b5fd";
  ctx.fillText("k9s // eks-prod-us-east · 42 pods Running", 36, 39);

  // Pod grid blocks
  for (let r = 0; r < 3; r++) {
    for (let col = 0; col < 6; col++) {
      const px = 42 + col * 158;
      const py = 100 + r * 148;
      ctx.fillStyle = "rgba(167, 139, 250, 0.12)";
      roundRectPath(ctx, px, py, 140, 118, 12);
      ctx.fill();
      ctx.strokeStyle = col % 2 === 0 ? "#A78BFA" : "#22D3EE";
      ctx.lineWidth = 3;
      ctx.stroke();

      ctx.fillStyle = "#e2e8f0";
      ctx.font = '600 18px "JetBrains Mono", monospace';
      ctx.fillText(`pod-0${r * 6 + col + 1}`, px + 18, py + 48);
      ctx.fillStyle = "#22D3EE";
      ctx.fillText("READY", px + 18, py + 84);
    }
  }
  return c;
}

function makeTrivyScanCanvas() {
  const c = document.createElement("canvas");
  c.width = 384;
  c.height = 720;
  const ctx = c.getContext("2d");

  ctx.fillStyle = "rgba(10, 10, 20, 0.96)";
  ctx.fillRect(0, 0, 384, 720);
  ctx.fillStyle = "#121226";
  ctx.fillRect(0, 0, 384, 54);

  ctx.font = '700 18px "JetBrains Mono", monospace';
  ctx.fillStyle = "#22D3EE";
  ctx.fillText("TRIVY // CIS SCAN", 26, 34);

  const items = [
    ["CRITICAL", "0", "#A78BFA"],
    ["HIGH", "0", "#A78BFA"],
    ["SECRETS", "CLEAN", "#22D3EE"],
    ["CIS K8S", "99.4%", "#A78BFA"],
  ];
  items.forEach(([k, v, col], idx) => {
    const y = 92 + idx * 144;
    ctx.strokeStyle = col;
    ctx.lineWidth = 3;
    roundRectPath(ctx, 28, y, 328, 114, 12);
    ctx.stroke();
    ctx.font = '600 20px "JetBrains Mono", monospace';
    ctx.fillStyle = "#94a3b8";
    ctx.fillText(k, 50, y + 44);
    ctx.font = '700 32px "JetBrains Mono", monospace';
    ctx.fillStyle = col;
    ctx.fillText(v, 50, y + 90);
  });
  return c;
}
