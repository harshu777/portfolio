import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { makeBrushedMetalCanvas } from "./wpZoneBuilder.js";

const ALERT_RED = new THREE.Color("#EF4444");
const STAGING_AMBER = new THREE.Color("#6b2d26");
const LIVE_EMERALD = new THREE.Color("#22c55e");
const SOFT_MINT = new THREE.Color("#4ade80");
const mixCol = new THREE.Color();

function roundRectPath(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

function drawChromeDots(ctx, x, y, radius = 9) {
  ["#ef4444", "#F5A623", "#22c55e"].forEach((color, idx) => {
    ctx.fillStyle = color;
    ctx.globalAlpha = 0.82;
    ctx.beginPath();
    ctx.arc(x + idx * (radius * 3), y, radius, 0, Math.PI * 2);
    ctx.fill();
  });
  ctx.globalAlpha = 1;
}

function makeEmeraldPoolCanvas() {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext("2d");
  const grad = ctx.createRadialGradient(128, 128, 8, 128, 128, 128);
  grad.addColorStop(0, "rgba(34, 197, 94, 0.45)");
  grad.addColorStop(0.45, "rgba(34, 197, 94, 0.14)");
  grad.addColorStop(1, "rgba(34, 197, 94, 0.0)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);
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
 * Builds sculpted 3D beveled shapes for the Linux Root `>_` prompt emblem.
 */
function buildRootPromptGeos(track) {
  const extrudeOpts = {
    depth: 0.055,
    bevelEnabled: true,
    bevelThickness: 0.016,
    bevelSize: 0.01,
    bevelSegments: 3,
    curveSegments: 12,
  };

  // ">" chevron on the left half
  const chevron = new THREE.Shape();
  chevron.moveTo(-0.24, 0.21);
  chevron.lineTo(-0.17, 0.26);
  chevron.lineTo(0.05, 0.03);
  chevron.lineTo(0.05, -0.03);
  chevron.lineTo(-0.17, -0.26);
  chevron.lineTo(-0.24, -0.21);
  chevron.lineTo(-0.04, 0.0);
  chevron.closePath();

  // "_" root command cursor bar on the right half
  const cursor = new THREE.Shape();
  cursor.moveTo(0.08, -0.17);
  cursor.lineTo(0.28, -0.17);
  cursor.lineTo(0.28, -0.245);
  cursor.lineTo(0.08, -0.245);
  cursor.closePath();

  return [chevron, cursor].map((shape) => track(new THREE.ExtrudeGeometry(shape, extrudeOpts)));
}

/**
 * Builds Chapter 02's foreground & flanking architectural detailing matching Chapter 01:
 * - Rounded 2-tier obsidian pedestal + emerald under-glow + 3D beveled Root `>_` medallion (right foreground)
 * - 4 frosted-glass brushed-bezel UI/CLI panels angled toward the corridor (right cluster + back stack)
 * - Grounded holo-emitter base strip under the CentOS dual-monitor workstation
 */
export function buildSysAdminApproach({ track, isMobile = false, animatedObjects, registerHotspot }) {
  const group = new THREE.Group();

  const brushed = track(new THREE.CanvasTexture(makeBrushedMetalCanvas()));
  brushed.colorSpace = THREE.NoColorSpace;
  brushed.wrapS = brushed.wrapT = THREE.RepeatWrapping;
  brushed.repeat.set(3, 3);

  const matteObsidianMat = track(
    new THREE.MeshStandardMaterial({
      color: new THREE.Color("#0b1012"),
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
      color: new THREE.Color("#070b0d"),
      roughness: 0.78,
      metalness: 0.18,
      bumpMap: brushed,
      bumpScale: 0.006,
      envMapIntensity: 0.95,
    })
  );
  const cardBezelMat = track(
    new THREE.MeshStandardMaterial({
      color: new THREE.Color("#111a16"),
      roughness: 0.56,
      metalness: 0.34,
      roughnessMap: brushed,
      envMapIntensity: 1.25,
    })
  );
  const emeraldEmissiveMat = track(
    new THREE.MeshStandardMaterial({
      color: LIVE_EMERALD,
      emissive: LIVE_EMERALD,
      emissiveIntensity: 1.48,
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
    const tex = track(new THREE.CanvasTexture(canvas));
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 8;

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

    return panel;
  };

  // ------------------------------------------------------------------
  // 1. ROUNDED 2-TIER OBSIDIAN PEDESTAL + 3D ROOT `>_` MEDALLION (LOWER-RIGHT)
  // ------------------------------------------------------------------
  const poolTex = track(new THREE.CanvasTexture(makeEmeraldPoolCanvas()));
  const pedPoolMat = track(
    new THREE.MeshBasicMaterial({
      map: poolTex,
      transparent: true,
      opacity: 0.44,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })
  );

  const rootPedestal = new THREE.Group();
  rootPedestal.position.set(4.45, 0, -59.2);
  rootPedestal.rotation.y = -0.24;

  const pedBase = new THREE.Mesh(
    track(new RoundedBoxGeometry(1.52, 0.14, 0.92, 4, 0.05)),
    darkPlinthMat
  );
  pedBase.position.y = 0.07;
  pedBase.castShadow = !isMobile;
  pedBase.receiveShadow = true;
  rootPedestal.add(pedBase);

  const pedGlowCollar = new THREE.Mesh(
    track(new RoundedBoxGeometry(1.36, 0.035, 0.78, 3, 0.015)),
    emeraldEmissiveMat
  );
  pedGlowCollar.position.y = 0.15;
  rootPedestal.add(pedGlowCollar);

  const pedDeck = new THREE.Mesh(
    track(new RoundedBoxGeometry(1.24, 0.22, 0.72, 4, 0.045)),
    matteObsidianMat
  );
  pedDeck.position.y = 0.28;
  pedDeck.castShadow = !isMobile;
  pedDeck.receiveShadow = true;
  rootPedestal.add(pedDeck);

  const pedPool = new THREE.Mesh(
    track(new THREE.CircleGeometry(1.35, 36)).rotateX(-Math.PI / 2),
    pedPoolMat
  );
  pedPool.position.y = 0.012;
  rootPedestal.add(pedPool);
  group.add(rootPedestal);

  // Sculpted 3D Root Terminal Medallion floating above pedestal
  const rootCoin = new THREE.Group();
  rootCoin.position.set(4.45, 1.18, -59.2);
  rootCoin.rotation.set(-0.01, -0.24, 0);
  rootCoin.scale.setScalar(1.2);

  const outerRing = new THREE.Mesh(
    track(new THREE.TorusGeometry(0.58, 0.064, 22, 64)),
    matteObsidianMat
  );
  outerRing.castShadow = !isMobile;
  rootCoin.add(outerRing);

  const coinCore = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.53, 0.53, 0.1, 48)).rotateX(Math.PI / 2),
    darkPlinthMat
  );
  coinCore.castShadow = !isMobile;
  rootCoin.add(coinCore);

  const reliefMat = track(
    new THREE.MeshStandardMaterial({
      color: new THREE.Color("#dcfce7"),
      emissive: new THREE.Color("#22c55e"),
      emissiveIntensity: 0.24,
      roughness: 0.28,
      metalness: 0.38,
    })
  );

  const promptGeos = buildRootPromptGeos(track);
  const innerTorusGeo = track(new THREE.TorusGeometry(0.45, 0.026, 16, 64));
  const emeraldTrimGeo = track(new THREE.TorusGeometry(0.515, 0.016, 12, 64));

  [-1, 1].forEach((dir) => {
    const zBase = dir * 0.052;
    const innerRing = new THREE.Mesh(innerTorusGeo, reliefMat);
    innerRing.position.z = zBase;
    rootCoin.add(innerRing);

    const trimRing = new THREE.Mesh(emeraldTrimGeo, emeraldEmissiveMat);
    trimRing.position.z = zBase;
    rootCoin.add(trimRing);

    const promptCluster = new THREE.Group();
    promptCluster.position.z = zBase;
    if (dir < 0) promptCluster.rotation.y = Math.PI;
    promptGeos.forEach((geo) => promptCluster.add(new THREE.Mesh(geo, reliefMat)));
    rootCoin.add(promptCluster);
  });

  if (registerHotspot) {
    registerHotspot(rootCoin, 2, "Root Access · CentOS CLI");
  }
  group.add(rootCoin);
  animatedObjects.push({ mesh: rootCoin, baseY: 1.18, speed: 1.15, amp: 0.05, rotY: 0 });

  // Grounded holo-emitter strip + soft glow pool beneath the CentOS workstation at (3.15, 0, -62.0)
  const deskPad = new THREE.Group();
  deskPad.position.set(3.15, 0.02, -62.0);
  deskPad.rotation.y = -0.42;
  const deskSlit = new THREE.Mesh(
    track(new RoundedBoxGeometry(2.15, 0.018, 0.12, 2, 0.008)),
    emeraldEmissiveMat
  );
  deskSlit.position.set(0, 0.005, 0.34);
  deskPad.add(deskSlit);
  const deskPool = new THREE.Mesh(
    track(new THREE.CircleGeometry(1.75, 36)).rotateX(-Math.PI / 2),
    pedPoolMat
  );
  deskPool.position.y = -0.008;
  deskPad.add(deskPool);
  group.add(deskPad);

  // ------------------------------------------------------------------
  // 2. FLOATING FROSTED-GLASS SYSADMIN UI PANELS (RIGHT FLANK + BACK DIAGRAM)
  // ------------------------------------------------------------------
  const rightStrip = makeFrostedPanel(2.75, 0.38, makeClusterStripCanvas(), {
    framePad: 0.04,
    depth: 0.04,
    radius: 0.025,
    opacity: 0.9,
  });
  rightStrip.position.set(5.45, 5.68, -63.4);
  rightStrip.rotation.set(0.02, -0.19, 0.01);
  group.add(rightStrip);
  animatedObjects.push({ mesh: rightStrip, baseY: 5.68, speed: 0.95, amp: 0.07, rotY: 0 });

  const rightBackFirewall = makeFrostedPanel(2.75, 1.78, makeFirewallCanvas(), { opacity: 0.89 });
  rightBackFirewall.position.set(6.55, 4.92, -66.8);
  rightBackFirewall.rotation.set(0.01, -0.22, 0);
  group.add(rightBackFirewall);
  animatedObjects.push({ mesh: rightBackFirewall, baseY: 4.92, speed: 0.85, amp: 0.08, rotY: 0 });

  const rightFrontRealm = makeFrostedPanel(2.68, 1.72, makeRealmConsoleCanvas(), { opacity: 0.93 });
  rightFrontRealm.position.set(5.05, 3.82, -63.2);
  rightFrontRealm.rotation.set(0.01, -0.23, 0);
  group.add(rightFrontRealm);
  animatedObjects.push({ mesh: rightFrontRealm, baseY: 3.82, speed: 1.0, amp: 0.085, rotY: 0 });
  if (registerHotspot) {
    registerHotspot(rightFrontRealm, 2, "Active Directory · realmctl");
  }

  const rightStackGlass = makeFrostedPanel(1.65, 1.24, makeLinuxStackCanvas(), {
    framePad: 0.04,
    depth: 0.032,
    radius: 0.024,
    opacity: 0.86,
    emissiveIntensity: 0.72,
  });
  rightStackGlass.position.set(4.28, 2.22, -67.6);
  rightStackGlass.rotation.set(0, -0.22, 0);
  group.add(rightStackGlass);
  animatedObjects.push({ mesh: rightStackGlass, baseY: 2.22, speed: 1.1, amp: 0.055, rotY: 0 });

  return { group };
}

/**
 * Builds Chapter 02's Post-Gate Server Aisle detailing (Z = -69.5 to -83.5):
 * - Under-rack radial floor glow pools + grounded floor cable conduit tracks with glowing slits
 * - 2 paired brushed-obsidian SysAdmin diagnostic kiosks between the server rows (Z = -73.0, -80.0)
 *   transitioning red -> emerald in sync with the server cabinets as Harshal walks past
 * - Overhead aisle gantry light bars synced row-by-row
 */
export function buildSysAdminPostGateAisle({ track, isMobile = false, registerHotspot }) {
  const group = new THREE.Group();
  const aisleMixers = [];

  const brushed = track(new THREE.CanvasTexture(makeBrushedMetalCanvas()));
  brushed.colorSpace = THREE.NoColorSpace;
  brushed.wrapS = brushed.wrapT = THREE.RepeatWrapping;
  brushed.repeat.set(2, 4);

  const matteChassisMat = track(
    new THREE.MeshStandardMaterial({
      color: new THREE.Color("#0b110e"),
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
      color: new THREE.Color("#070b08"),
      roughness: 0.8,
      metalness: 0.16,
      bumpMap: brushed,
      bumpScale: 0.006,
      envMapIntensity: 0.95,
    })
  );
  const trimMat = track(
    new THREE.MeshStandardMaterial({
      color: new THREE.Color("#1a2720"),
      roughness: 0.52,
      metalness: 0.42,
      roughnessMap: brushed,
      envMapIntensity: 1.2,
    })
  );

  const poolTex = track(new THREE.CanvasTexture(makeWhiteRadialPoolCanvas()));

  const geo = {
    rackPool: track(new THREE.CircleGeometry(2.15, 36)).rotateX(-Math.PI / 2),
    conduitBase: track(new RoundedBoxGeometry(1.55, 0.06, 0.34, 2, 0.015)),
    conduitSlit: track(new RoundedBoxGeometry(1.36, 0.018, 0.065, 2, 0.008)),
    plinth: track(new RoundedBoxGeometry(1.56, 0.28, 0.86, 4, 0.06)),
    pillar: track(new RoundedBoxGeometry(1.36, 3.35, 0.34, 4, 0.045)),
    cap: track(new RoundedBoxGeometry(1.48, 0.14, 0.44, 3, 0.035)),
    sideLed: track(new RoundedBoxGeometry(0.036, 2.85, 0.036, 2, 0.01)),
    badgeLed: track(new RoundedBoxGeometry(0.56, 0.045, 0.04, 2, 0.01)),
    bezel: track(new RoundedBoxGeometry(1.18, 1.98, 0.055, 4, 0.025)),
    screen: track(new THREE.PlaneGeometry(1.08, 1.88)),
    gantryBar: track(new RoundedBoxGeometry(0.74, 0.04, 0.18, 2, 0.012)),
    gantryLed: track(new RoundedBoxGeometry(0.54, 0.022, 0.09, 2, 0.006)),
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

  // 1. Floor radial glow pools + grounded conduit bridges + overhead light bars for the 3 rack rows
  [-69.5, -76.5, -83.5].forEach((rz) => {
    const rowPoolMat = track(
      new THREE.MeshBasicMaterial({
        map: poolTex,
        color: ALERT_RED,
        transparent: true,
        opacity: 0.34,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      })
    );
    const slitMat = track(
      new THREE.MeshStandardMaterial({
        color: ALERT_RED,
        emissive: ALERT_RED,
        emissiveIntensity: 1.35,
        roughness: 0.35,
        metalness: 0.12,
      })
    );

    [-1, 1].forEach((side) => {
      const pool = new THREE.Mesh(geo.rackPool, rowPoolMat);
      pool.position.set(side * 5.0, 0.012, rz);
      group.add(pool);

      const conduit = new THREE.Mesh(geo.conduitBase, darkPlinthMat);
      conduit.position.set(side * 3.55, 0.03, rz);
      conduit.receiveShadow = true;
      group.add(conduit);

      const slit = new THREE.Mesh(geo.conduitSlit, slitMat);
      slit.position.set(side * 3.55, 0.065, rz);
      group.add(slit);

      const gantry = new THREE.Mesh(geo.gantryBar, darkPlinthMat);
      gantry.position.set(side * 5.0, 4.78, rz);
      group.add(gantry);

      const gantryLed = new THREE.Mesh(geo.gantryLed, slitMat);
      gantryLed.position.set(side * 5.0, 4.75, rz);
      group.add(gantryLed);
    });

    aisleMixers.push({
      z: rz,
      mix: 0,
      setRowMix: (t) => {
        const tt = THREE.MathUtils.clamp(t, 0, 1);
        mixCol.copy(ALERT_RED).lerp(LIVE_EMERALD, tt);
        rowPoolMat.color.copy(mixCol);
        rowPoolMat.opacity = 0.28 + tt * 0.14;
        slitMat.color.copy(mixCol);
        slitMat.emissive.copy(mixCol);
        slitMat.emissiveIntensity = 1.15 + tt * 0.35;
      },
    });
    aisleMixers[aisleMixers.length - 1].setRowMix(0);
  });

  // 2. Paired brushed-obsidian SysAdmin diagnostic kiosks in bays between the 3 server rows
  const baySpecs = [
    {
      z: -73.0,
      leftCanvas: makeKioskCanvas("ROW_01 // LINUX", "CentOS & Ubuntu Ops", [
        ["CentOS & Ubuntu Fleets", "#22c55e"],
        ["Nginx + SSL/TLS Auto", "#f1f5f9"],
        ["Bash Workflow Scripts", "#7dd3fc"],
        ["VPS Fleet Provisioned", "#F5A623"],
      ]),
      rightCanvas: makeKioskCanvas("AD_DC // REALM", "Active Directory Domain", [
        ["realm: ad.harshal.local", "#22c55e"],
        ["sssd + kerberos: OK", "#f1f5f9"],
        ["sudoers GPO synced", "#7dd3fc"],
        ["users: 140+ enrolled", "#F5A623"],
      ]),
    },
    {
      z: -80.0,
      leftCanvas: makeKioskCanvas("SEC // HARDEN", "UFW · IPTables · Fail2Ban", [
        ["PermitRootLogin: no", "#22c55e"],
        ["fail2ban jails: 4/4", "#f1f5f9"],
        ["UFW + IPTables strict", "#7dd3fc"],
        ["SSL/TLS hardened: A+", "#22c55e"],
      ]),
      rightCanvas: makeKioskCanvas("NEXT -> CLUSTER", "Containers & K8s Fleet", [
        ["bash -> automation", "#7dd3fc"],
        ["systemd -> pods", "#f1f5f9"],
        ["VPS -> multi-node", "#F5A623"],
        ["stage: 03 READY", "#22c55e"],
      ]),
    },
  ];

  baySpecs.forEach((bay, bIdx) => {
    const railLedMat = track(
      new THREE.MeshStandardMaterial({
        color: STAGING_AMBER,
        emissive: STAGING_AMBER,
        emissiveIntensity: 1.0,
        roughness: 0.36,
        metalness: 0.12,
      })
    );
    const statusBarMat = track(
      new THREE.MeshStandardMaterial({
        color: ALERT_RED,
        emissive: ALERT_RED,
        emissiveIntensity: 1.15,
        roughness: 0.36,
        metalness: 0.12,
      })
    );
    const bayScreens = [];

    [-1, 1].forEach((side) => {
      const kiosk = new THREE.Group();
      kiosk.position.set(side * 4.95, 0, bay.z);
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
        const rail = new THREE.Mesh(geo.sideLed, railLedMat);
        rail.position.set(lx, 1.95, 0.18);
        kiosk.add(rail);
      });

      const statusBar = new THREE.Mesh(geo.badgeLed, statusBarMat);
      statusBar.position.set(0, 3.45, 0.19);
      kiosk.add(statusBar);

      const bezel = new THREE.Mesh(geo.bezel, trimMat);
      bezel.position.set(0, 1.94, 0.19);
      kiosk.add(bezel);

      const screenMat = makeScreenMat(side < 0 ? bay.leftCanvas : bay.rightCanvas);
      bayScreens.push(screenMat);

      const face = new THREE.Mesh(geo.screen, screenMat);
      face.position.set(0, 1.94, 0.224);
      kiosk.add(face);

      const backFace = new THREE.Mesh(geo.screen, screenMat);
      backFace.position.set(0, 1.94, -0.182);
      backFace.rotation.y = Math.PI;
      kiosk.add(backFace);

      if (bIdx === 0 && side === -1 && registerHotspot) {
        registerHotspot(kiosk, 2, "CentOS & Active Directory Telemetry");
      }
      group.add(kiosk);
    });

    aisleMixers.push({
      z: bay.z,
      mix: 0,
      setRowMix: (t) => {
        const tt = THREE.MathUtils.clamp(t, 0, 1);
        mixCol.copy(STAGING_AMBER).lerp(LIVE_EMERALD, tt);
        railLedMat.color.copy(mixCol);
        railLedMat.emissive.copy(mixCol);
        railLedMat.emissiveIntensity = 0.8 + tt * 0.85;

        mixCol.copy(ALERT_RED).lerp(SOFT_MINT, tt);
        statusBarMat.color.copy(mixCol);
        statusBarMat.emissive.copy(mixCol);
        statusBarMat.emissiveIntensity = 0.85 + tt * 0.9;

        bayScreens.forEach((m) => {
          m.emissiveIntensity = 0.56 + tt * 0.16;
        });
      },
    });
    aisleMixers[aisleMixers.length - 1].setRowMix(0);
  });

  return { group, aisleMixers };
}

// ----------------------------------------------------------------------
// Procedural High-Resolution Frosted UI Canvas Renderers
// ----------------------------------------------------------------------

function makeClusterStripCanvas() {
  const c = document.createElement("canvas");
  c.width = 1024;
  c.height = 144;
  const ctx = c.getContext("2d");

  ctx.fillStyle = "rgba(12, 18, 15, 0.9)";
  ctx.fillRect(0, 0, 1024, 144);

  ctx.strokeStyle = "rgba(34, 197, 94, 0.42)";
  ctx.lineWidth = 3;
  roundRectPath(ctx, 8, 8, 1008, 128, 18);
  ctx.stroke();

  ctx.font = '700 30px "JetBrains Mono", monospace';
  ctx.fillStyle = "#22c55e";
  ctx.fillText(">_", 48, 82);

  ctx.font = '600 26px "JetBrains Mono", monospace';
  ctx.fillStyle = "#e2ffe9";
  ctx.fillText("vps-fleet // centos-7 · ad.harshal.local", 122, 82);

  ctx.fillStyle = "rgba(34, 197, 94, 0.22)";
  roundRectPath(ctx, 795, 38, 185, 68, 16);
  ctx.fill();
  ctx.strokeStyle = "#22c55e";
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.font = '700 24px "JetBrains Mono", monospace';
  ctx.fillStyle = "#86efac";
  ctx.fillText("ACTIVE", 844, 81);
  return c;
}

function makeRealmConsoleCanvas() {
  const c = document.createElement("canvas");
  c.width = 1024;
  c.height = 640;
  const ctx = c.getContext("2d");

  ctx.fillStyle = "rgba(16, 24, 20, 0.94)";
  ctx.fillRect(0, 0, 1024, 640);
  ctx.fillStyle = "rgba(10, 16, 13, 0.98)";
  ctx.fillRect(0, 0, 1024, 68);
  drawChromeDots(ctx, 44, 34, 9);

  ctx.font = '600 22px "JetBrains Mono", monospace';
  ctx.fillStyle = "#cbd5e1";
  ctx.fillText("realm-ad-sync.sh  —  root@centos-dc01", 146, 41);

  const lines = [
    ["[root@dc01 ~]# realm list", "#22c55e"],
    ["ad.harshal.local", "#f8fafc"],
    ["  type: kerberos", "#7dd3fc"],
    ["  domain-name: ad.harshal.local", "#cbd5e1"],
    ["  client-software: sssd · winbind", "#a7f3d0"],
    ["  permitted-groups: linux-admins", "#F5A623"],
    ["", "#f1f5f9"],
    ["[root@dc01 ~]# systemctl is-active sshd sssd", "#22c55e"],
    ["active", "#86efac"],
    ["active", "#86efac"],
    ["/* 0 failed auth · GPO enforced */", "#94a3b8"],
  ];

  ctx.font = '600 28px "JetBrains Mono", monospace';
  lines.forEach(([txt, color], idx) => {
    ctx.fillStyle = "#4b6b56";
    ctx.fillText(String(idx + 1).padStart(2, "0"), 36, 126 + idx * 44);
    ctx.fillStyle = color;
    ctx.fillText(txt, 100, 126 + idx * 44);
  });
  return c;
}

function makeFirewallCanvas() {
  const c = document.createElement("canvas");
  c.width = 1024;
  c.height = 640;
  const ctx = c.getContext("2d");

  ctx.fillStyle = "rgba(16, 24, 20, 0.94)";
  ctx.fillRect(0, 0, 1024, 640);
  ctx.fillStyle = "rgba(10, 16, 13, 0.98)";
  ctx.fillRect(0, 0, 1024, 68);
  drawChromeDots(ctx, 44, 34, 9);

  ctx.font = '600 22px "JetBrains Mono", monospace';
  ctx.fillStyle = "#86efac";
  ctx.fillText("ufw + iptables + nginx · ubuntu/centos", 146, 41);

  ctx.fillStyle = "rgba(34, 197, 94, 0.16)";
  roundRectPath(ctx, 56, 98, 280, 56, 12);
  ctx.fill();
  ctx.strokeStyle = "#22c55e";
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.font = '700 28px "JetBrains Mono", monospace';
  ctx.fillStyle = "#86efac";
  ctx.fillText("FIREWALL ACTIVE", 74, 135);

  const rules = [
    ["ufw + iptables: strict ingress lock", "#e2ffe9"],
    ["nginx + ssl/tls: TLS 1.3 automated", "#7dd3fc"],
    ["ports: 22/tcp 80/tcp 443/tcp", "#cbd5e1"],
    ["fail2ban: sshd + nginx jails ACTIVE", "#F5A623"],
    ["os: CentOS + Ubuntu hardened", "#22c55e"],
    ["bash cron LVM + backup snapshots", "#cbd5e1"],
  ];
  ctx.font = '500 27px "JetBrains Mono", monospace';
  rules.forEach(([txt, col], idx) => {
    ctx.fillStyle = col;
    ctx.fillText(txt, 56, 224 + idx * 60);
  });
  return c;
}

function makeLinuxStackCanvas() {
  const c = document.createElement("canvas");
  c.width = 768;
  c.height = 600;
  const ctx = c.getContext("2d");

  ctx.fillStyle = "rgba(11, 18, 14, 0.88)";
  ctx.fillRect(0, 0, 768, 600);

  const boxes = [
    { inset: 28, stroke: "#94a3b8", dash: [12, 10], label: "VPS hypervisor", r: 16 },
    { inset: 96, stroke: "#22c55e", dash: [], label: "centos + ubuntu", r: 14 },
    { inset: 164, stroke: "#4ade80", dash: [8, 8], label: "nginx · ufw · fail2ban", r: 12 },
    { inset: 228, stroke: "#7dd3fc", dash: [], label: "ad + bash ops", r: 10 },
  ];

  boxes.forEach((b) => {
    ctx.save();
    ctx.strokeStyle = b.stroke;
    ctx.lineWidth = 4;
    ctx.setLineDash(b.dash);
    roundRectPath(
      ctx,
      b.inset,
      b.inset * 0.78,
      768 - b.inset * 2,
      600 - b.inset * 1.56,
      b.r
    );
    ctx.stroke();
    ctx.restore();

    ctx.font = '600 22px "JetBrains Mono", monospace';
    ctx.fillStyle = b.stroke;
    ctx.fillText(b.label, b.inset + 18, b.inset * 0.78 + 32);
  });
  return c;
}

function makeKioskCanvas(badge, heading, rows) {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 896;
  const ctx = c.getContext("2d");

  ctx.fillStyle = "rgba(14, 22, 18, 0.94)";
  ctx.fillRect(0, 0, 512, 896);

  ctx.strokeStyle = "rgba(34, 197, 94, 0.45)";
  ctx.lineWidth = 4;
  roundRectPath(ctx, 14, 14, 484, 868, 22);
  ctx.stroke();

  ctx.fillStyle = "rgba(34, 197, 94, 0.16)";
  roundRectPath(ctx, 36, 44, 300, 54, 12);
  ctx.fill();
  ctx.font = '700 25px "JetBrains Mono", monospace';
  ctx.fillStyle = "#22c55e";
  ctx.fillText(badge, 56, 80);

  ctx.font = '700 31px "Space Grotesk", sans-serif';
  ctx.fillStyle = "#f8fafc";
  ctx.fillText(heading, 36, 152);

  // Decorative rack telemetry sparkline / bars
  ctx.fillStyle = "rgba(34, 197, 94, 0.08)";
  roundRectPath(ctx, 36, 192, 440, 210, 14);
  ctx.fill();
  ctx.strokeStyle = "#22c55e";
  ctx.lineWidth = 3;
  ctx.stroke();

  const barHeights = [72, 118, 92, 145, 112, 162, 134, 152];
  barHeights.forEach((bh, idx) => {
    const bx = 58 + idx * 50;
    const by = 382 - bh;
    ctx.fillStyle = idx % 3 === 0 ? "#F5A623" : "#22c55e";
    roundRectPath(ctx, bx, by, 30, bh, 6);
    ctx.fill();
  });

  ctx.font = '600 24px "JetBrains Mono", monospace';
  rows.forEach(([txt, col], idx) => {
    const ry = 468 + idx * 88;
    ctx.fillStyle = "rgba(10, 15, 12, 0.78)";
    roundRectPath(ctx, 36, ry - 36, 440, 62, 10);
    ctx.fill();
    ctx.fillStyle = col;
    ctx.fillText(txt, 56, ry + 4);
  });
  return c;
}
