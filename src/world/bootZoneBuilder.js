import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";

/**
 * Builds Chapter 00 ([00] BOOT · Route To Root) launchpad architecture,
 * brushed-obsidian Origin Gate, 3D Route Compass pedestal, staggered
 * frosted-glass telemetry panels, and runway waypoint pylons leading into Chapter 01.
 */
export function buildBootZone({ track, isMobile = false, animatedObjects, registerHotspot }) {
  const group = new THREE.Group();
  const bootMixers = [];

  const trackTex = (canvas, isLinear = false) => {
    const tex = track(new THREE.CanvasTexture(canvas));
    tex.colorSpace = isLinear ? THREE.NoColorSpace : THREE.SRGBColorSpace;
    tex.anisotropy = 8;
    return tex;
  };

  // Brushed anodized titanium micro-grain matching Chapters 01–04
  const brushedBumpTex = trackTex(makeBrushedMetalCanvas(), true);
  brushedBumpTex.wrapS = brushedBumpTex.wrapT = THREE.RepeatWrapping;
  brushedBumpTex.repeat.set(3, 3);

  const matteObsidianMat = track(
    new THREE.MeshStandardMaterial({
      color: new THREE.Color("#0c1015"),
      roughness: 0.72,
      metalness: 0.24,
      roughnessMap: brushedBumpTex,
      bumpMap: brushedBumpTex,
      bumpScale: 0.008,
      envMapIntensity: 1.15,
    })
  );

  const darkPlinthMat = track(
    new THREE.MeshStandardMaterial({
      color: new THREE.Color("#080b0f"),
      roughness: 0.78,
      metalness: 0.18,
      bumpMap: brushedBumpTex,
      bumpScale: 0.006,
      envMapIntensity: 0.95,
    })
  );

  const cardBezelMat = track(
    new THREE.MeshStandardMaterial({
      color: new THREE.Color("#141b23"),
      roughness: 0.56,
      metalness: 0.34,
      roughnessMap: brushedBumpTex,
      envMapIntensity: 1.25,
    })
  );

  const platinumMat = track(
    new THREE.MeshStandardMaterial({
      color: new THREE.Color("#E2E8F0"),
      emissive: new THREE.Color("#E2E8F0"),
      emissiveIntensity: 0.28,
      roughness: 0.35,
      metalness: 0.32,
    })
  );

  const cyanTrimMat = track(
    new THREE.MeshStandardMaterial({
      color: new THREE.Color("#38BDF8"),
      emissive: new THREE.Color("#38BDF8"),
      emissiveIntensity: 0.52,
      roughness: 0.36,
      metalness: 0.22,
    })
  );

  const makeRadialPoolMat = (hex, opacity = 0.22) => {
    const tex = trackTex(makeGlowPoolCanvas(hex));
    return track(
      new THREE.MeshBasicMaterial({
        map: tex,
        transparent: true,
        opacity,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      })
    );
  };

  const makeFrostedPanel = (width, height, canvas, opts = {}) => {
    const {
      opacity = 0.95,
      framePad = 0.075,
      depth = 0.055,
      radius = 0.032,
      hasBezel = true,
      emissiveIntensity = 0.68,
    } = opts;

    const panel = new THREE.Group();
    const tex = trackTex(canvas);

    if (hasBezel) {
      const bezelGeo = track(
        new RoundedBoxGeometry(width + framePad * 2, height + framePad * 2, depth, 4, radius)
      );
      const bezel = new THREE.Mesh(bezelGeo, cardBezelMat);
      bezel.castShadow = !isMobile;
      bezel.receiveShadow = true;
      panel.add(bezel);
    }

    const screenGeo = track(new THREE.PlaneGeometry(width, height));
    const calibratedEmissive = Math.min(emissiveIntensity, 0.72);
    const frostedMat = track(
      new THREE.MeshPhysicalMaterial({
        color: new THREE.Color("#2b323d"),
        map: tex,
        emissiveMap: tex,
        emissive: new THREE.Color("#ffffff"),
        emissiveIntensity: calibratedEmissive,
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
  // 1. ARCHITECTURAL BOOT LAUNCHPAD UNDER HARSHAL AT Z = 0
  // ------------------------------------------------------------------
  const padGroup = new THREE.Group();
  padGroup.position.set(0, 0, 0);

  const outerPad = new THREE.Mesh(
    track(new THREE.CylinderGeometry(1.78, 1.92, 0.04, 48)),
    darkPlinthMat
  );
  outerPad.position.y = 0.02;
  outerPad.receiveShadow = true;
  padGroup.add(outerPad);

  const innerPad = new THREE.Mesh(
    track(new THREE.CylinderGeometry(1.42, 1.48, 0.048, 48)),
    matteObsidianMat
  );
  innerPad.position.y = 0.024;
  innerPad.receiveShadow = true;
  padGroup.add(innerPad);

  const platRing = new THREE.Mesh(
    track(new THREE.RingGeometry(1.44, 1.485, 64)),
    track(
      new THREE.MeshBasicMaterial({
        color: new THREE.Color("#E2E8F0"),
        transparent: true,
        opacity: 0.52,
        side: THREE.DoubleSide,
      })
    )
  );
  platRing.rotation.x = -Math.PI / 2;
  platRing.position.y = 0.052;
  padGroup.add(platRing);

  const cyanRing = new THREE.Mesh(
    track(new THREE.RingGeometry(1.72, 1.765, 64)),
    track(
      new THREE.MeshBasicMaterial({
        color: new THREE.Color("#38BDF8"),
        transparent: true,
        opacity: 0.36,
        side: THREE.DoubleSide,
      })
    )
  );
  cyanRing.rotation.x = -Math.PI / 2;
  cyanRing.position.y = 0.046;
  padGroup.add(cyanRing);

  // Cardinal tick inlays on the launchpad
  const tickGeo = track(new RoundedBoxGeometry(0.12, 0.016, 0.42, 2, 0.004));
  for (let i = 0; i < 4; i++) {
    const angle = (i * Math.PI) / 2;
    const tick = new THREE.Mesh(tickGeo, i % 2 === 0 ? cyanTrimMat : platinumMat);
    tick.position.set(Math.sin(angle) * 1.6, 0.048, Math.cos(angle) * 1.6);
    tick.rotation.y = angle;
    padGroup.add(tick);
  }

  const padPool = new THREE.Mesh(
    track(new THREE.PlaneGeometry(6.4, 6.4)),
    makeRadialPoolMat("#38BDF8", 0.16)
  );
  padPool.rotation.x = -Math.PI / 2;
  padPool.position.y = 0.012;
  padGroup.add(padPool);

  group.add(padGroup);

  // ------------------------------------------------------------------
  // 2. ORIGIN MONOLITH PORTAL: 00 // ROUTE_TO_ROOT · 2021 → 2026 (Z = -6.0)
  // Wide opening so Ch01 WP_DEV stays cleanly framed straight down the aisle
  // ------------------------------------------------------------------
  const portal = new THREE.Group();
  portal.position.set(0, 0, -6.0);

  const outerShape = new THREE.Shape();
  outerShape.moveTo(-4.65, 0.28);
  outerShape.lineTo(-4.65, 4.78);
  outerShape.quadraticCurveTo(-4.65, 5.14, -4.38, 5.4);
  outerShape.lineTo(-3.84, 5.88);
  outerShape.quadraticCurveTo(-3.58, 6.08, -3.18, 6.08);
  outerShape.lineTo(3.18, 6.08);
  outerShape.quadraticCurveTo(3.58, 6.08, 3.84, 5.88);
  outerShape.lineTo(4.38, 5.4);
  outerShape.quadraticCurveTo(4.65, 5.14, 4.65, 4.78);
  outerShape.lineTo(4.65, 0.28);

  outerShape.lineTo(3.64, 0.28);
  outerShape.lineTo(3.64, 4.26);
  outerShape.quadraticCurveTo(3.64, 4.54, 3.44, 4.74);
  outerShape.lineTo(3.1, 5.02);
  outerShape.quadraticCurveTo(2.9, 5.14, 2.62, 5.14);
  outerShape.lineTo(-2.62, 5.14);
  outerShape.quadraticCurveTo(-2.9, 5.14, -3.1, 5.02);
  outerShape.lineTo(-3.44, 4.74);
  outerShape.quadraticCurveTo(-3.64, 4.54, -3.64, 4.26);
  outerShape.lineTo(-3.64, 0.28);
  outerShape.closePath();

  const portalGeo = track(
    new THREE.ExtrudeGeometry(outerShape, {
      depth: 0.78,
      bevelEnabled: true,
      bevelThickness: 0.11,
      bevelSize: 0.1,
      bevelSegments: 5,
    })
  );
  portalGeo.translate(0, 0, -0.39);
  const portalArch = new THREE.Mesh(portalGeo, matteObsidianMat);
  portalArch.castShadow = !isMobile;
  portalArch.receiveShadow = true;
  portal.add(portalArch);

  const footGeo = track(new RoundedBoxGeometry(1.48, 0.34, 1.32, 4, 0.05));
  [-4.14, 4.14].forEach((x) => {
    const foot = new THREE.Mesh(footGeo, darkPlinthMat);
    foot.position.set(x, 0.17, 0);
    foot.receiveShadow = true;
    portal.add(foot);
  });

  // Architectural CNC seam collars
  const collarGeo = track(new RoundedBoxGeometry(1.16, 0.045, 1.04, 3, 0.015));
  [-4.14, 4.14].forEach((x) => {
    [1.3, 2.55, 3.75].forEach((y) => {
      const collar = new THREE.Mesh(collarGeo, darkPlinthMat);
      collar.position.set(x, y, 0);
      portal.add(collar);
    });
  });

  // Crisp inner sky-cyan trim strips & Platinum top bar
  const pillarStripGeo = track(new RoundedBoxGeometry(0.05, 3.45, 0.075, 3, 0.02));
  [-3.61, 3.61].forEach((x) => {
    const strip = new THREE.Mesh(pillarStripGeo, cyanTrimMat);
    strip.position.set(x, 2.25, 0.44);
    portal.add(strip);
  });

  const headerTrim = new THREE.Mesh(
    track(new RoundedBoxGeometry(4.4, 0.045, 0.07, 3, 0.018)),
    platinumMat
  );
  headerTrim.position.set(0, 5.14, 0.44);
  portal.add(headerTrim);

  // Dual under-arch lintel lamps + soft cyan beam haze cones
  const lintelLedGeo = track(new RoundedBoxGeometry(0.32, 0.032, 0.12, 2, 0.01));
  const beamTex = trackTex(makeBeamHazeCanvas("#38BDF8"));
  const beamGeo = track(new THREE.PlaneGeometry(1.9, 3.1));
  const beamMat = track(
    new THREE.MeshBasicMaterial({
      map: beamTex,
      transparent: true,
      opacity: 0.14,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
    })
  );

  [-2.05, 2.05].forEach((x) => {
    const lamp = new THREE.Mesh(lintelLedGeo, cyanTrimMat);
    lamp.position.set(x, 5.1, 0.06);
    portal.add(lamp);

    const beamA = new THREE.Mesh(beamGeo, beamMat);
    beamA.position.set(x * 0.92, 3.6, 0.06);
    beamA.rotation.y = x < 0 ? 0.36 : -0.36;
    portal.add(beamA);

    const beamB = new THREE.Mesh(beamGeo, beamMat);
    beamB.position.set(x * 0.92, 3.6, 0.06);
    beamB.rotation.y = x < 0 ? -0.36 : 0.36;
    portal.add(beamB);
  });

  // Glare-free dark obsidian header plaque
  const headerPlaque = makeFrostedPanel(
    3.45,
    0.44,
    makeBannerCanvas("00 // ROUTE_TO_ROOT · 2021 → 2026", "#E2E8F0", "#38BDF8"),
    { opacity: 0.98, depth: 0.07, framePad: 0.055, radius: 0.028, emissiveIntensity: 0.72, isHeader: true }
  );
  headerPlaque.position.set(0, 5.58, 0.46);
  portal.add(headerPlaque);

  const leftBadge = makeFrostedPanel(
    0.66,
    0.48,
    makeBadgeCanvas("PUNE", "#E2E8F0"),
    { opacity: 0.95, depth: 0.05, framePad: 0.04, radius: 0.022, emissiveIntensity: 0.74, isHeader: true }
  );
  leftBadge.position.set(-4.14, 2.6, 0.46);
  portal.add(leftBadge);

  const rightBadge = makeFrostedPanel(
    0.66,
    0.48,
    makeBadgeCanvas("BOOT", "#38BDF8"),
    { opacity: 0.95, depth: 0.05, framePad: 0.04, radius: 0.022, emissiveIntensity: 0.74, isHeader: true }
  );
  rightBadge.position.set(4.14, 2.6, 0.46);
  portal.add(rightBadge);

  // Under-arch downlight + soft floor pool
  const gateLight = new THREE.PointLight("#E2E8F0", 7.5, 14, 1.85);
  gateLight.position.set(0, 4.45, 0.45);
  portal.add(gateLight);

  const cyanBounce = new THREE.PointLight("#38BDF8", 4.0, 9.5, 1.8);
  cyanBounce.position.set(0, 0.85, 0.35);
  portal.add(cyanBounce);

  const gateFloorPool = new THREE.Mesh(
    track(new THREE.PlaneGeometry(7.2, 4.2)),
    makeRadialPoolMat("#38BDF8", 0.14)
  );
  gateFloorPool.rotation.x = -Math.PI / 2;
  gateFloorPool.position.set(0, 0.014, 0.2);
  portal.add(gateFloorPool);

  group.add(portal);
  registerHotspot?.(portal, 1, "Chapter 01: WordPress Developer");

  // ------------------------------------------------------------------
  // 3. RIGHT-FLANK 2-TIER PEDESTAL + 3D ROUTE COMPASS TOTEM (3.75, 0, -1.25)
  // Positioned cleanly to the right of the path (clear of left BOOT card)
  // ------------------------------------------------------------------
  const totemPedestal = new THREE.Group();
  totemPedestal.position.set(3.75, 0, -1.25);

  const pedPool = new THREE.Mesh(
    track(new THREE.PlaneGeometry(3.2, 3.2)),
    makeRadialPoolMat("#38BDF8", 0.14)
  );
  pedPool.rotation.x = -Math.PI / 2;
  pedPool.position.y = 0.013;
  totemPedestal.add(pedPool);

  const tier1 = new THREE.Mesh(
    track(new RoundedBoxGeometry(1.38, 0.2, 1.38, 4, 0.06)),
    darkPlinthMat
  );
  tier1.position.y = 0.1;
  tier1.receiveShadow = true;
  totemPedestal.add(tier1);

  const tier2 = new THREE.Mesh(
    track(new RoundedBoxGeometry(1.06, 0.42, 1.06, 4, 0.055)),
    matteObsidianMat
  );
  tier2.position.y = 0.41;
  tier2.castShadow = !isMobile;
  tier2.receiveShadow = true;
  totemPedestal.add(tier2);

  // Subtle recessed cyan collar perimeter trim (keeps top deck matte obsidian, no bloom glare)
  const collarTrimMat = track(
    new THREE.MeshStandardMaterial({
      color: new THREE.Color("#0c141d"),
      emissive: new THREE.Color("#38BDF8"),
      emissiveIntensity: 0.42,
      roughness: 0.45,
      metalness: 0.35,
    })
  );
  const pedCollar = new THREE.Mesh(
    track(new RoundedBoxGeometry(1.09, 0.024, 1.09, 3, 0.012)),
    collarTrimMat
  );
  pedCollar.position.y = 0.61;
  totemPedestal.add(pedCollar);

  const tier2Cap = new THREE.Mesh(
    track(new RoundedBoxGeometry(1.06, 0.036, 1.06, 3, 0.016)),
    matteObsidianMat
  );
  tier2Cap.position.y = 0.635;
  tier2Cap.receiveShadow = true;
  totemPedestal.add(tier2Cap);

  // Sculpted 3D Route Compass / Root Terminal Emblem above pedestal
  const compassEmblem = new THREE.Group();
  compassEmblem.position.set(0, 1.24, 0);
  compassEmblem.rotation.y = -0.35;

  const outerHexMat = track(
    new THREE.MeshStandardMaterial({
      color: new THREE.Color("#162130"),
      roughness: 0.34,
      metalness: 0.76,
    })
  );
  const silverEmblemMat = track(
    new THREE.MeshStandardMaterial({
      color: new THREE.Color("#E2E8F0"),
      emissive: new THREE.Color("#38BDF8"),
      emissiveIntensity: 0.24,
      roughness: 0.3,
      metalness: 0.62,
    })
  );
  const coreNodeMat = track(
    new THREE.MeshStandardMaterial({
      color: new THREE.Color("#38BDF8"),
      emissive: new THREE.Color("#38BDF8"),
      emissiveIntensity: 0.45,
      roughness: 0.28,
      metalness: 0.35,
    })
  );

  // Chamfered outer bezel ring
  const outerRing = new THREE.Mesh(track(new THREE.TorusGeometry(0.42, 0.048, 16, 48)), outerHexMat);
  compassEmblem.add(outerRing);

  const innerCyanRing = new THREE.Mesh(track(new THREE.TorusGeometry(0.355, 0.018, 12, 48)), coreNodeMat);
  compassEmblem.add(innerCyanRing);

  // Sculpted 3D `>` + `_` root shell glyphs centered inside the compass ring
  const chevronShape = new THREE.Shape();
  chevronShape.moveTo(-0.16, 0.14);
  chevronShape.lineTo(0.045, 0.0);
  chevronShape.lineTo(-0.16, -0.14);
  chevronShape.lineTo(-0.1, -0.2);
  chevronShape.lineTo(0.14, -0.02);
  chevronShape.lineTo(0.14, 0.02);
  chevronShape.lineTo(-0.1, 0.2);
  chevronShape.closePath();

  const chevronGeo = track(
    new THREE.ExtrudeGeometry(chevronShape, {
      depth: 0.07,
      bevelEnabled: true,
      bevelThickness: 0.014,
      bevelSize: 0.012,
      bevelSegments: 3,
    })
  );
  chevronGeo.translate(-0.07, 0.02, -0.035);
  compassEmblem.add(new THREE.Mesh(chevronGeo, silverEmblemMat));

  const cursorBar = new THREE.Mesh(
    track(new RoundedBoxGeometry(0.17, 0.055, 0.07, 2, 0.012)),
    coreNodeMat
  );
  cursorBar.position.set(0.14, -0.12, 0);
  compassEmblem.add(cursorBar);

  // Four orbiting cardinal career nodes around the compass
  const nodeGeo = track(new RoundedBoxGeometry(0.075, 0.075, 0.075, 2, 0.014));
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2;
    const node = new THREE.Mesh(nodeGeo, i === 0 ? coreNodeMat : silverEmblemMat);
    node.position.set(Math.cos(a) * 0.51, Math.sin(a) * 0.51, 0);
    node.rotation.z = a + Math.PI / 4;
    compassEmblem.add(node);
  }

  totemPedestal.add(compassEmblem);
  group.add(totemPedestal);
  animatedObjects.push({ mesh: compassEmblem, baseY: 1.24, amp: 0.04, speed: 1.35, rotY: 0.28 });
  registerHotspot?.(totemPedestal, 1, "Chapter 01: WordPress Developer");

  // ------------------------------------------------------------------
  // 4. RIGHT-FLANK STAGGERED FROSTED PANELS & ORIGIN LECTERN
  // ------------------------------------------------------------------
  const rightTopStrip = makeFrostedPanel(
    2.45,
    0.38,
    makeBootStripCanvas("SYS_INIT // ROUTE_TO_ROOT", "SCROLL DOWN TO BEGIN WALK"),
    { opacity: 0.94 }
  );
  rightTopStrip.position.set(4.55, 5.45, -6.2);
  rightTopStrip.rotation.y = -0.24;
  group.add(rightTopStrip);

  const rightBackRoute = makeFrostedPanel(2.85, 1.74, makeCareerRouteCanvas(), { opacity: 0.93 });
  rightBackRoute.position.set(5.45, 4.38, -7.85);
  rightBackRoute.rotation.y = -0.26;
  group.add(rightBackRoute);
  animatedObjects.push({ mesh: rightBackRoute, baseY: 4.38, amp: 0.032, speed: 1.0 });

  const rightFrontProfile = makeFrostedPanel(2.45, 1.56, makeBootProfileCanvas(), { opacity: 0.94 });
  rightFrontProfile.position.set(4.35, 2.58, -4.65);
  rightFrontProfile.rotation.y = -0.28;
  group.add(rightFrontProfile);
  animatedObjects.push({ mesh: rightFrontProfile, baseY: 2.58, amp: 0.036, speed: 1.15 });

  // Grounded Boot Command Lectern behind pedestal on right flank
  const lectern = buildBootLectern({ track, isMobile, makeFrostedPanel, matteObsidianMat, darkPlinthMat, cyanTrimMat, makeRadialPoolMat });
  lectern.position.set(2.95, 0, -4.4);
  lectern.rotation.y = -0.44;
  group.add(lectern);

  // ------------------------------------------------------------------
  // 5. RUNWAY WAYPOINT PYLONS BRIDGING Z = 0 -> CHAPTER 01 (Z = -12.8 & -19.2)
  // Illuminate gently as Harshal approaches along the corridor
  // ------------------------------------------------------------------
  const waypointRows = [
    { z: -12.8, leftTag: "01 // ORIGIN · 2021", leftSub: "WP THEME + CSS ARCH", rightTag: "02 // KERNEL · 2021", rightSub: "CENTOS · AD · SSH HARDEN" },
    { z: -19.2, leftTag: "03 // CLUSTER · 2022", leftSub: "KUBERNETES · EKS · CILIUM", rightTag: "04 // SANCTUM · 2026", rightSub: "DSO.HARSHAL.CLOUD // AI" },
  ];

  const pylonBodyGeo = track(new RoundedBoxGeometry(0.68, 2.05, 0.34, 4, 0.04));
  const pylonBaseGeo = track(new RoundedBoxGeometry(0.92, 0.16, 0.56, 3, 0.035));
  const pylonCapGeo = track(new RoundedBoxGeometry(0.76, 0.08, 0.4, 3, 0.02));
  const slitGeo = track(new RoundedBoxGeometry(0.045, 1.56, 0.05, 2, 0.015));

  waypointRows.forEach((row) => {
    const rowMaterials = [];
    const rowPools = [];

    [-1, 1].forEach((side) => {
      const pylon = new THREE.Group();
      pylon.position.set(side * 4.55, 0, row.z);
      pylon.rotation.y = side * -0.22;

      const base = new THREE.Mesh(pylonBaseGeo, darkPlinthMat);
      base.position.y = 0.08;
      base.receiveShadow = true;
      pylon.add(base);

      const body = new THREE.Mesh(pylonBodyGeo, matteObsidianMat);
      body.position.y = 1.18;
      body.castShadow = !isMobile;
      body.receiveShadow = true;
      pylon.add(body);

      const cap = new THREE.Mesh(pylonCapGeo, cardBezelMat);
      cap.position.y = 2.24;
      pylon.add(cap);

      const accentMat = track(
        new THREE.MeshStandardMaterial({
          color: new THREE.Color("#64748b"),
          emissive: new THREE.Color("#38BDF8"),
          emissiveIntensity: 0.35,
          roughness: 0.32,
          metalness: 0.25,
        })
      );
      rowMaterials.push(accentMat);

      const innerSlit = new THREE.Mesh(slitGeo, accentMat);
      innerSlit.position.set(side * -0.29, 1.18, 0.175);
      pylon.add(innerSlit);

      const tag = side < 0 ? row.leftTag : row.rightTag;
      const sub = side < 0 ? row.leftSub : row.rightSub;
      const screen = makeFrostedPanel(1.38, 0.72, makeWaypointCanvas(tag, sub), {
        opacity: 0.94,
        depth: 0.04,
        framePad: 0.045,
        radius: 0.022,
        emissiveIntensity: 0.68,
        isHeader: true,
      });
      screen.position.set(0, 1.38, 0.21);
      pylon.add(screen);

      const poolMat = makeRadialPoolMat("#38BDF8", 0.12);
      rowPools.push(poolMat);
      const pool = new THREE.Mesh(track(new THREE.PlaneGeometry(2.6, 2.2)), poolMat);
      pool.rotation.x = -Math.PI / 2;
      pool.position.y = 0.012;
      pylon.add(pool);

      group.add(pylon);
    });

    const dimCol = new THREE.Color("#475569");
    const liveCol = new THREE.Color("#38BDF8");
    const tmpCol = new THREE.Color();

    bootMixers.push({
      z: row.z,
      mix: 0,
      setRowMix: (mix) => {
        tmpCol.copy(dimCol).lerp(liveCol, mix);
        rowMaterials.forEach((m) => {
          m.color.copy(tmpCol);
          m.emissiveIntensity = 0.28 + mix * 0.95;
        });
        rowPools.forEach((p) => {
          p.opacity = 0.08 + mix * 0.16;
        });
      },
    });
  });

  return { group, bootMixers };
}

function buildBootLectern({ track, isMobile, makeFrostedPanel, matteObsidianMat, darkPlinthMat, cyanTrimMat, makeRadialPoolMat }) {
  const lectern = new THREE.Group();

  const pool = new THREE.Mesh(
    track(new THREE.PlaneGeometry(3.0, 2.4)),
    makeRadialPoolMat("#38BDF8", 0.14)
  );
  pool.rotation.x = -Math.PI / 2;
  pool.position.y = 0.012;
  lectern.add(pool);

  const base = new THREE.Mesh(
    track(new RoundedBoxGeometry(1.18, 0.1, 0.72, 3, 0.025)),
    darkPlinthMat
  );
  base.position.y = 0.05;
  base.receiveShadow = true;
  lectern.add(base);

  const column = new THREE.Mesh(
    track(new RoundedBoxGeometry(0.42, 0.88, 0.34, 3, 0.04)),
    matteObsidianMat
  );
  column.position.y = 0.52;
  column.castShadow = !isMobile;
  column.receiveShadow = true;
  lectern.add(column);

  const strip = new THREE.Mesh(
    track(new RoundedBoxGeometry(0.036, 0.72, 0.036, 2, 0.01)),
    cyanTrimMat
  );
  strip.position.set(-0.16, 0.54, 0.17);
  lectern.add(strip);

  // Positive X rotation tilts top (+Y) toward +Z camera for unobstructed screen view
  const deskHead = new THREE.Group();
  deskHead.position.set(0, 0.98, 0.04);
  deskHead.rotation.x = 0.56;

  const deskPlate = new THREE.Mesh(
    track(new RoundedBoxGeometry(1.32, 0.055, 0.74, 3, 0.02)),
    darkPlinthMat
  );
  deskHead.add(deskPlate);

  const consolePanel = makeFrostedPanel(1.22, 0.64, makeBootConsoleCanvas(), {
    opacity: 0.96,
    depth: 0.034,
    framePad: 0.036,
    radius: 0.018,
    emissiveIntensity: 0.76,
    isHeader: true,
  });
  consolePanel.rotation.x = -Math.PI / 2;
  consolePanel.position.set(0, 0.052, 0);
  deskHead.add(consolePanel);

  lectern.add(deskHead);

  return lectern;
}

function makeBrushedMetalCanvas() {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext("2d");
  ctx.fillStyle = "#888888";
  ctx.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 2) {
    const shade = 122 + Math.floor(Math.sin(y * 0.41) * 16 + (y % 6) * 2.5);
    ctx.fillStyle = `rgb(${shade},${shade},${shade})`;
    ctx.fillRect(0, y, 256, 1);
  }
  return c;
}

function makeGlowPoolCanvas(hex) {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext("2d");
  const g = ctx.createRadialGradient(128, 128, 6, 128, 128, 124);
  g.addColorStop(0, hex);
  g.addColorStop(0.45, `${hex}55`);
  g.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 256, 256);
  return c;
}

function makeBeamHazeCanvas(hex) {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 512;
  const ctx = c.getContext("2d");
  const vg = ctx.createLinearGradient(0, 0, 0, 512);
  vg.addColorStop(0, `${hex}55`);
  vg.addColorStop(0.55, `${hex}18`);
  vg.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = vg;
  ctx.fillRect(0, 0, 256, 512);
  ctx.globalCompositeOperation = "destination-in";
  const hg = ctx.createRadialGradient(128, 120, 14, 128, 220, 130);
  hg.addColorStop(0, "rgba(255,255,255,1)");
  hg.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = hg;
  ctx.fillRect(0, 0, 256, 512);
  return c;
}

function makeBannerCanvas(text, primaryHex, accentHex) {
  const c = document.createElement("canvas");
  c.width = 1024;
  c.height = 144;
  const ctx = c.getContext("2d");
  ctx.fillStyle = "#0b0f15";
  ctx.fillRect(0, 0, c.width, c.height);
  ctx.strokeStyle = accentHex;
  ctx.lineWidth = 3;
  ctx.strokeRect(10, 10, c.width - 20, c.height - 20);
  ctx.fillStyle = primaryHex;
  ctx.font = "bold 46px 'JetBrains Mono', monospace";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(text, c.width / 2, c.height / 2);
  return c;
}

function makeBadgeCanvas(label, accentHex) {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 192;
  const ctx = c.getContext("2d");
  ctx.fillStyle = "#0b0f15";
  ctx.fillRect(0, 0, c.width, c.height);
  ctx.strokeStyle = accentHex;
  ctx.lineWidth = 4;
  ctx.strokeRect(10, 10, c.width - 20, c.height - 20);
  ctx.fillStyle = accentHex;
  ctx.font = "bold 60px 'JetBrains Mono', monospace";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(label, c.width / 2, c.height / 2);
  return c;
}

function makeBootStripCanvas(title, subtitle) {
  const c = document.createElement("canvas");
  c.width = 768;
  c.height = 128;
  const ctx = c.getContext("2d");
  ctx.fillStyle = "#0e141b";
  ctx.fillRect(0, 0, c.width, c.height);
  ctx.strokeStyle = "rgba(56,189,248,0.45)";
  ctx.lineWidth = 3;
  ctx.strokeRect(6, 6, c.width - 12, c.height - 12);
  ctx.fillStyle = "#E2E8F0";
  ctx.font = "bold 28px 'JetBrains Mono', monospace";
  ctx.fillText(title, 28, 52);
  ctx.fillStyle = "#38BDF8";
  ctx.font = "500 22px 'JetBrains Mono', monospace";
  ctx.fillText(subtitle, 28, 92);
  return c;
}

function makeCareerRouteCanvas() {
  const c = document.createElement("canvas");
  c.width = 860;
  c.height = 520;
  const ctx = c.getContext("2d");
  ctx.fillStyle = "#111720";
  ctx.fillRect(0, 0, c.width, c.height);
  ctx.strokeStyle = "rgba(226,232,240,0.22)";
  ctx.lineWidth = 3;
  ctx.strokeRect(8, 8, c.width - 16, c.height - 16);

  ctx.fillStyle = "#0b1017";
  ctx.fillRect(10, 10, c.width - 20, 62);
  ctx.fillStyle = "#E2E8F0";
  ctx.font = "bold 24px 'JetBrains Mono', monospace";
  ctx.fillText("career-route.map // Chandorkar Tech (5+ Yrs)", 28, 48);

  const stops = [
    { code: "01", era: "2021", title: "WP_DEV · Linux Web Infra & WordPress", col: "#38BDF8" },
    { code: "02", era: "2021", title: "SYS_ADMIN · CentOS · Ubuntu · UFW · AD", col: "#22C55E" },
    { code: "03", era: "2022–26", title: "SR_LINUX · 4 Clouds · 99.9% · Wazuh", col: "#A78BFA" },
    { code: "04", era: "2026", title: "DEVOPS_AI · EKS · -45% Deploy · DSO", col: "#F59E0B" },
  ];

  stops.forEach((s, i) => {
    const y = 104 + i * 96;
    ctx.fillStyle = "rgba(255,255,255,0.035)";
    ctx.fillRect(32, y, c.width - 64, 76);
    ctx.strokeStyle = s.col;
    ctx.lineWidth = 2.5;
    ctx.strokeRect(32, y, c.width - 64, 76);

    ctx.fillStyle = s.col;
    ctx.font = "bold 26px 'JetBrains Mono', monospace";
    ctx.fillText(`[${s.code}]`, 52, y + 46);

    ctx.fillStyle = "#F8FAFC";
    ctx.font = "600 24px 'JetBrains Mono', monospace";
    ctx.fillText(s.title, 140, y + 46);

    ctx.fillStyle = "#94A3B8";
    ctx.font = "500 20px 'JetBrains Mono', monospace";
    ctx.textAlign = "right";
    ctx.fillText(s.era, c.width - 52, y + 46);
    ctx.textAlign = "left";
  });

  return c;
}

function makeBootProfileCanvas() {
  const c = document.createElement("canvas");
  c.width = 720;
  c.height = 460;
  const ctx = c.getContext("2d");
  ctx.fillStyle = "#111720";
  ctx.fillRect(0, 0, c.width, c.height);
  ctx.strokeStyle = "rgba(56,189,248,0.34)";
  ctx.lineWidth = 3;
  ctx.strokeRect(8, 8, c.width - 16, c.height - 16);

  ctx.fillStyle = "#0b1017";
  ctx.fillRect(10, 10, c.width - 20, 58);
  ctx.fillStyle = "#38BDF8";
  ctx.font = "bold 22px 'JetBrains Mono', monospace";
  ctx.fillText("boot.profile.json // Pune, IN", 26, 46);

  const lines = [
    ["$ role // Pune, IN (5+ Yrs Exp)", "#94A3B8"],
    ["DevOps | SRE | AWS Cloud Architect", "#F8FAFC"],
    ["$ company // 2021 → Present", "#94A3B8"],
    ["Chandorkar Technologies OPC Pvt. Ltd.", "#38BDF8"],
    ["$ education", "#94A3B8"],
    ["MSBTE E&TC '15 · RNTU BCA '23", "#E2E8F0"],
    ["[READY] Scroll forward to trace the path →", "#22C55E"],
  ];

  lines.forEach(([txt, col], idx) => {
    ctx.fillStyle = col;
    ctx.font = idx % 2 === 1 ? "bold 23px 'JetBrains Mono', monospace" : "500 21px 'JetBrains Mono', monospace";
    ctx.fillText(txt, 28, 114 + idx * 48);
  });

  return c;
}

function makeBootConsoleCanvas() {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 280;
  const ctx = c.getContext("2d");
  ctx.fillStyle = "#0c1118";
  ctx.fillRect(0, 0, c.width, c.height);
  ctx.strokeStyle = "#38BDF8";
  ctx.lineWidth = 3;
  ctx.strokeRect(8, 8, c.width - 16, c.height - 16);

  ctx.fillStyle = "#E2E8F0";
  ctx.font = "bold 26px 'JetBrains Mono', monospace";
  ctx.fillText("SYS_BOOT // v2026.04", 24, 54);
  ctx.fillStyle = "#38BDF8";
  ctx.font = "500 20px 'JetBrains Mono', monospace";
  ctx.fillText("ORIGIN: Pune, IN", 24, 102);
  ctx.fillText("START Z: +000.0 → -146.0", 24, 142);
  ctx.fillStyle = "#94A3B8";
  ctx.fillText("MODE: SCROLL / TELEPORT", 24, 184);
  ctx.fillStyle = "#22C55E";
  ctx.font = "bold 22px 'JetBrains Mono', monospace";
  ctx.fillText("GATE_01 READY [28m AHEAD]", 24, 232);
  return c;
}

function makeWaypointCanvas(title, subtitle) {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 256;
  const ctx = c.getContext("2d");
  ctx.fillStyle = "#0d131b";
  ctx.fillRect(0, 0, c.width, c.height);
  ctx.strokeStyle = "rgba(56,189,248,0.48)";
  ctx.lineWidth = 4;
  ctx.strokeRect(10, 10, c.width - 20, c.height - 20);
  ctx.fillStyle = "#E2E8F0";
  ctx.font = "bold 34px 'JetBrains Mono', monospace";
  ctx.textAlign = "center";
  ctx.fillText(title, c.width / 2, 102);
  ctx.fillStyle = "#38BDF8";
  ctx.font = "500 24px 'JetBrains Mono', monospace";
  ctx.fillText(subtitle, c.width / 2, 162);
  return c;
}
