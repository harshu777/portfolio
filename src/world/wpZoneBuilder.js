import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";

/**
 * Builds Chapter 01 (WordPress Developer, 2021) soft-touch matte obsidian portal
 * & frosted-glass brushed-bezel UI/code panels around Z = -24..-34.
 */
export function buildWordPressZone({ track, isMobile = false, animatedObjects, registerHotspot }) {
  const group = new THREE.Group();
  const textures = [];

  const trackTex = (canvas, isLinear = false) => {
    const tex = track(new THREE.CanvasTexture(canvas));
    tex.colorSpace = isLinear ? THREE.NoColorSpace : THREE.SRGBColorSpace;
    tex.anisotropy = 8;
    textures.push(tex);
    return tex;
  };

  // Procedural brushed-anodized titanium micro-grain map
  const brushedCanvas = makeBrushedMetalCanvas();
  const brushedBumpTex = trackTex(brushedCanvas, true);
  brushedBumpTex.wrapS = brushedBumpTex.wrapT = THREE.RepeatWrapping;
  brushedBumpTex.repeat.set(3, 3);

  // Manufactured brushed-obsidian PBR materials catching subtle micro-specular highlights
  const matteObsidianMat = track(
    new THREE.MeshStandardMaterial({
      color: new THREE.Color("#0c1014"),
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
      color: new THREE.Color("#080b0e"),
      roughness: 0.78,
      metalness: 0.18,
      bumpMap: brushedBumpTex,
      bumpScale: 0.006,
      envMapIntensity: 0.95,
    })
  );
  const cardBezelMat = track(
    new THREE.MeshStandardMaterial({
      color: new THREE.Color("#141a21"),
      roughness: 0.56,
      metalness: 0.34,
      roughnessMap: brushedBumpTex,
      envMapIntensity: 1.25,
    })
  );
  const amberEmissiveMat = track(
    new THREE.MeshStandardMaterial({
      color: new THREE.Color("#38BDF8"),
      emissive: new THREE.Color("#38BDF8"),
      emissiveIntensity: 1.45,
      roughness: 0.35,
      metalness: 0.12,
    })
  );

  // Rounded frosted-glass UI card builder with crisp specular sheen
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
  // 1. SOFT-BEVEL MATTE MONOLITH PORTAL: 01 // WP_DEV · 2021 at Z = -31.5
  // ------------------------------------------------------------------
  const portal = new THREE.Group();
  portal.position.set(0, 0, -31.5);

  // Smooth rounded-corner arch path with outer & inner radiused chamfers
  const outerShape = new THREE.Shape();
  outerShape.moveTo(-4.42, 0.28);
  outerShape.lineTo(-4.42, 4.72);
  outerShape.quadraticCurveTo(-4.42, 5.08, -4.16, 5.34);
  outerShape.lineTo(-3.65, 5.82);
  outerShape.quadraticCurveTo(-3.4, 6.02, -3.02, 6.02);
  outerShape.lineTo(3.02, 6.02);
  outerShape.quadraticCurveTo(3.4, 6.02, 3.65, 5.82);
  outerShape.lineTo(4.16, 5.34);
  outerShape.quadraticCurveTo(4.42, 5.08, 4.42, 4.72);
  outerShape.lineTo(4.42, 0.28);

  // Inner cutout following right -> left
  outerShape.lineTo(3.36, 0.28);
  outerShape.lineTo(3.36, 4.2);
  outerShape.quadraticCurveTo(3.36, 4.45, 3.16, 4.64);
  outerShape.lineTo(2.85, 4.92);
  outerShape.quadraticCurveTo(2.65, 5.04, 2.38, 5.04);
  outerShape.lineTo(-2.38, 5.04);
  outerShape.quadraticCurveTo(-2.65, 5.04, -2.85, 4.92);
  outerShape.lineTo(-3.16, 4.64);
  outerShape.quadraticCurveTo(-3.36, 4.45, -3.36, 4.2);
  outerShape.lineTo(-3.36, 0.28);
  outerShape.closePath();

  const portalGeo = track(
    new THREE.ExtrudeGeometry(outerShape, {
      depth: 0.9,
      bevelEnabled: true,
      bevelThickness: 0.12,
      bevelSize: 0.11,
      bevelSegments: 5,
      curveSegments: 16,
    })
  );
  portalGeo.translate(0, 0, -0.45);
  const portalFrame = new THREE.Mesh(portalGeo, matteObsidianMat);
  portalFrame.castShadow = !isMobile;
  portalFrame.receiveShadow = true;
  portal.add(portalFrame);

  // Stepped anchor plinths + CNC structural collar seams on columns
  const seamCollarGeo = track(new RoundedBoxGeometry(1.16, 0.11, 1.06, 3, 0.025));
  [-3.89, 3.89].forEach((x) => {
    const plinth = new THREE.Mesh(
      track(new RoundedBoxGeometry(1.48, 0.36, 1.44, 4, 0.08)),
      darkPlinthMat
    );
    plinth.position.set(x, 0.18, 0);
    plinth.castShadow = !isMobile;
    plinth.receiveShadow = true;
    portal.add(plinth);

    [1.65, 3.48].forEach((sy) => {
      const seam = new THREE.Mesh(seamCollarGeo, darkPlinthMat);
      seam.position.set(x, sy, 0);
      portal.add(seam);
    });
  });

  // Softly beveled top crown plate centered on lintel
  const crown = new THREE.Mesh(
    track(new RoundedBoxGeometry(5.35, 0.24, 1.12, 4, 0.06)),
    darkPlinthMat
  );
  crown.position.set(0, 6.12, 0);
  portal.add(crown);

  // Soft continuous inner amber light rail tracing inside edge of arch
  const ledPoints = [
    new THREE.Vector3(-3.36, 0.42, 0.50),
    new THREE.Vector3(-3.36, 4.30, 0.50),
    new THREE.Vector3(-2.68, 4.98, 0.50),
    new THREE.Vector3(2.68, 4.98, 0.50),
    new THREE.Vector3(3.36, 4.30, 0.50),
    new THREE.Vector3(3.36, 0.42, 0.50),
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

  // Subtle rounded vertical amber accent ticks on left & right bases
  [-3.89, 3.89].forEach((x) => {
    const tick = new THREE.Mesh(
      track(new RoundedBoxGeometry(0.08, 0.54, 0.06, 3, 0.022)),
      amberEmissiveMat
    );
    tick.position.set(x, 0.88, 0.56);
    portal.add(tick);
  });

  // High-contrast 01 // WP_DEV · 2021 header plaque (WordPress Blue)
  const headerScreen = makeFrostedPanel(
    4.25,
    0.54,
    makeHeaderPlaqueCanvas("01 // WP_DEV · 2021", "#38BDF8"),
    {
      framePad: 0.055,
      depth: 0.05,
      radius: 0.03,
      opacity: 0.96,
      emissiveIntensity: 0.96,
      isHeader: true,
    }
  );
  headerScreen.position.set(0, 5.56, 0.56);
  portal.add(headerScreen);

  // Rounded "{ }" & "</>" side column badges
  const leftSymbol = makeFrostedPanel(0.58, 0.58, makeSymbolCanvas("{ }", "#38BDF8"), {
    framePad: 0.045,
    depth: 0.05,
    radius: 0.03,
    opacity: 0.96,
    emissiveIntensity: 0.96,
    isHeader: true,
  });
  leftSymbol.position.set(-3.89, 2.55, 0.56);
  portal.add(leftSymbol);

  const rightSymbol = makeFrostedPanel(0.58, 0.58, makeSymbolCanvas("</>", "#38BDF8"), {
    framePad: 0.045,
    depth: 0.05,
    radius: 0.03,
    opacity: 0.96,
    emissiveIntensity: 0.96,
    isHeader: true,
  });
  rightSymbol.position.set(3.89, 2.55, 0.56);
  portal.add(rightSymbol);

  // WordPress Blue PointLight (#38BDF8) directly under top lintel + arch fill onto avatar
  const gateLight = new THREE.PointLight("#38BDF8", 12.5, 16, 1.8);
  gateLight.position.set(0, 4.68, 0.1);
  portal.add(gateLight);

  const bounceLight = new THREE.PointLight("#38BDF8", 3.4, 11.5, 1.8);
  bounceLight.position.set(0, 1.65, 2.4);
  portal.add(bounceLight);

  const hazeTex = trackTex(makeBeamHazeCanvas());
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
    beam.rotation.y = lx * 0.12; // slight inward angle toward path center
    portal.add(beam);

    const lamp = new THREE.Mesh(
      track(new RoundedBoxGeometry(0.26, 0.03, 0.12, 2, 0.01)),
      amberEmissiveMat
    );
    lamp.position.set(lx, 5.0, 0.04);
    lamp.scale.setScalar(0.85);
    portal.add(lamp);
  });

  // Recessed floor uplight pods flanking plinth bases + soft warm gate ground glow
  const uplightPodGeo = track(new RoundedBoxGeometry(0.56, 0.08, 0.34, 3, 0.025));
  const uplightLensGeo = track(new RoundedBoxGeometry(0.42, 0.02, 0.16, 2, 0.008));
  [-3.89, 3.89].forEach((x) => {
    const pod = new THREE.Mesh(uplightPodGeo, darkPlinthMat);
    pod.position.set(x, 0.04, 1.05);
    portal.add(pod);

    const podLens = new THREE.Mesh(uplightLensGeo, amberEmissiveMat);
    podLens.position.set(x, 0.085, 1.05);
    portal.add(podLens);
  });

  const floorPoolTex = trackTex(makeFloorPoolCanvas());
  const floorPoolMat = track(
    new THREE.MeshBasicMaterial({
      map: floorPoolTex,
      transparent: true,
      opacity: 0.42,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })
  );
  const floorPool = new THREE.Mesh(track(new THREE.CircleGeometry(4.4, 48)).rotateX(-Math.PI / 2), floorPoolMat);
  floorPool.position.set(0, 0.012, 0);
  portal.add(floorPool);

  registerHotspot(portalFrame, 1, "01 // WP_DEV · 2021");
  group.add(portal);

  // ------------------------------------------------------------------
  // 2. FLOATING FROSTED-GLASS UI PANELS (ANGLED ±0.18..±0.25 TOWARD PATH)
  // ------------------------------------------------------------------
  const wireframeCanvas = makeWpWireframeCanvas();
  const codeCanvas = makeCssCodeCanvas();
  const statusCanvas = makeDebugStatusCanvas();
  const boxModelCanvas = makeBoxModelCanvas();
  const navStripCanvas = makeNavStripCanvas();

  // LEFT CLUSTER (gentle inward rotation.y: +0.19 to +0.25)
  const leftBrowser = makeFrostedPanel(3.2, 2.05, wireframeCanvas, { opacity: 0.89 });
  leftBrowser.position.set(-5.95, 2.7, -29.0);
  leftBrowser.rotation.set(0.01, 0.22, 0);
  group.add(leftBrowser);
  animatedObjects.push({ mesh: leftBrowser, baseY: 2.7, speed: 0.9, amp: 0.09, rotY: 0 });
  registerHotspot(leftBrowser, 1, "WordPress Block Architecture");

  const leftNav = makeFrostedPanel(2.35, 0.36, navStripCanvas, {
    framePad: 0.04,
    depth: 0.04,
    radius: 0.025,
    opacity: 0.88,
  });
  leftNav.position.set(-5.3, 4.18, -30.2);
  leftNav.rotation.set(0.02, 0.19, -0.01);
  group.add(leftNav);
  animatedObjects.push({ mesh: leftNav, baseY: 4.18, speed: 1.05, amp: 0.07, rotY: 0 });

  const statusPanel = makeFrostedPanel(1.98, 1.34, statusCanvas, {
    framePad: 0.055,
    depth: 0.045,
    radius: 0.03,
    opacity: 0.92,
  });
  statusPanel.position.set(-4.85, 1.34, -26.1);
  statusPanel.rotation.set(-0.01, 0.25, 0);
  group.add(statusPanel);
  animatedObjects.push({ mesh: statusPanel, baseY: 1.34, speed: 1.15, amp: 0.07, rotY: 0 });

  // Grounded low-profile holo-emitter base under 200 OK console
  const consolePad = new THREE.Group();
  consolePad.position.set(-4.85, 0.035, -26.1);
  consolePad.rotation.y = 0.25;
  const consolePadBody = new THREE.Mesh(
    track(new RoundedBoxGeometry(1.12, 0.07, 0.52, 3, 0.025)),
    darkPlinthMat
  );
  consolePadBody.castShadow = !isMobile;
  consolePadBody.receiveShadow = true;
  consolePad.add(consolePadBody);
  const consolePadSlit = new THREE.Mesh(
    track(new RoundedBoxGeometry(0.86, 0.018, 0.09, 2, 0.008)),
    amberEmissiveMat
  );
  consolePadSlit.position.y = 0.042;
  consolePad.add(consolePadSlit);
  group.add(consolePad);

  // Lower-left rounded dark pedestal with amber under-glow + sculpted 3D WordPress W emblem
  const wpPedestal = new THREE.Group();
  wpPedestal.position.set(-3.96, 0, -24.9);
  wpPedestal.rotation.y = 0.24;

  const pedBase = new THREE.Mesh(
    track(new RoundedBoxGeometry(1.52, 0.14, 0.92, 4, 0.05)),
    darkPlinthMat
  );
  pedBase.position.y = 0.07;
  pedBase.castShadow = !isMobile;
  pedBase.receiveShadow = true;
  wpPedestal.add(pedBase);

  const pedGlowCollar = new THREE.Mesh(
    track(new RoundedBoxGeometry(1.36, 0.035, 0.78, 3, 0.015)),
    amberEmissiveMat
  );
  pedGlowCollar.position.y = 0.15;
  wpPedestal.add(pedGlowCollar);

  const pedDeck = new THREE.Mesh(
    track(new RoundedBoxGeometry(1.24, 0.22, 0.72, 4, 0.045)),
    matteObsidianMat
  );
  pedDeck.position.y = 0.28;
  pedDeck.castShadow = !isMobile;
  pedDeck.receiveShadow = true;
  wpPedestal.add(pedDeck);

  const pedPool = new THREE.Mesh(
    track(new THREE.CircleGeometry(1.35, 36)).rotateX(-Math.PI / 2),
    floorPoolMat
  );
  pedPool.position.y = 0.012;
  wpPedestal.add(pedPool);
  group.add(wpPedestal);

  const wpLogoGroup = new THREE.Group();
  wpLogoGroup.position.set(-3.96, 1.18, -24.9);
  wpLogoGroup.rotation.set(-0.01, 0.24, 0);
  wpLogoGroup.scale.setScalar(1.22);

  const medOuterRing = new THREE.Mesh(
    track(new THREE.TorusGeometry(0.58, 0.064, 22, 64)),
    matteObsidianMat
  );
  medOuterRing.castShadow = !isMobile;
  wpLogoGroup.add(medOuterRing);

  const medCore = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.53, 0.53, 0.1, 48)).rotateX(Math.PI / 2),
    darkPlinthMat
  );
  medCore.castShadow = !isMobile;
  wpLogoGroup.add(medCore);

  const wpReliefMat = track(
    new THREE.MeshStandardMaterial({
      color: new THREE.Color("#e0f2fe"),
      emissive: new THREE.Color("#21759B"),
      emissiveIntensity: 0.2,
      roughness: 0.3,
      metalness: 0.38,
    })
  );

  const wpSculptGeos = buildWp3DSculptGeos(track);
  const innerTorusGeo = track(new THREE.TorusGeometry(0.45, 0.028, 16, 64));
  const amberTrimGeo = track(new THREE.TorusGeometry(0.515, 0.016, 12, 64));

  [-1, 1].forEach((dir) => {
    const zBase = dir * 0.052;
    const innerTorus = new THREE.Mesh(innerTorusGeo, wpReliefMat);
    innerTorus.position.z = zBase;
    wpLogoGroup.add(innerTorus);

    const amberTrim = new THREE.Mesh(amberTrimGeo, amberEmissiveMat);
    amberTrim.position.z = zBase;
    wpLogoGroup.add(amberTrim);

    const wCluster = new THREE.Group();
    wCluster.position.z = zBase;
    if (dir < 0) wCluster.rotation.y = Math.PI;
    wpSculptGeos.forEach((geo) => wCluster.add(new THREE.Mesh(geo, wpReliefMat)));
    wpLogoGroup.add(wCluster);
  });

  registerHotspot(wpLogoGroup, 1, "WordPress Foundation");
  group.add(wpLogoGroup);
  animatedObjects.push({ mesh: wpLogoGroup, baseY: 1.18, speed: 1.15, amp: 0.05, rotY: 0 });

  // RIGHT CLUSTER (gentle inward rotation.y: -0.18 to -0.24, clear of right HUD card)
  const rightNav = makeFrostedPanel(2.85, 0.4, navStripCanvas, {
    framePad: 0.04,
    depth: 0.04,
    radius: 0.025,
    opacity: 0.89,
  });
  rightNav.position.set(5.55, 5.62, -30.5);
  rightNav.rotation.set(0.02, -0.19, 0.01);
  group.add(rightNav);
  animatedObjects.push({ mesh: rightNav, baseY: 5.62, speed: 0.95, amp: 0.07, rotY: 0 });

  const rightBackBrowser = makeFrostedPanel(2.85, 1.85, wireframeCanvas, { opacity: 0.86 });
  rightBackBrowser.position.set(6.85, 4.6, -33.2);
  rightBackBrowser.rotation.set(0.01, -0.22, 0);
  group.add(rightBackBrowser);
  animatedObjects.push({ mesh: rightBackBrowser, baseY: 4.6, speed: 0.85, amp: 0.08, rotY: 0 });

  const rightCodeFront = makeFrostedPanel(2.82, 1.8, codeCanvas, { opacity: 0.91 });
  rightCodeFront.position.set(5.48, 4.18, -29.8);
  rightCodeFront.rotation.set(0.01, -0.23, 0);
  group.add(rightCodeFront);
  animatedObjects.push({ mesh: rightCodeFront, baseY: 4.18, speed: 1.0, amp: 0.09, rotY: 0 });

  const rightBoxGlass = makeFrostedPanel(1.65, 1.26, boxModelCanvas, {
    framePad: 0.04,
    depth: 0.03,
    radius: 0.024,
    opacity: 0.85,
    emissiveIntensity: 0.65,
  });
  rightBoxGlass.position.set(4.15, 2.15, -34.2);
  rightBoxGlass.rotation.set(0, -0.22, 0);
  group.add(rightBoxGlass);
  animatedObjects.push({ mesh: rightBoxGlass, baseY: 2.15, speed: 1.1, amp: 0.055, rotY: 0 });

  return { group, textures };
}

// ----------------------------------------------------------------------
// Procedural High-Resolution Frosted UI Canvas Renderers
// ----------------------------------------------------------------------

function roundRectPath(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

function drawChromeDots(ctx, x, y, radius = 9) {
  ["#ef4444", "#F5A623", "#22c55e"].forEach((color, idx) => {
    ctx.fillStyle = color;
    ctx.globalAlpha = 0.78;
    ctx.beginPath();
    ctx.arc(x + idx * (radius * 3), y, radius, 0, Math.PI * 2);
    ctx.fill();
  });
  ctx.globalAlpha = 1;
}

function makeFloorPoolCanvas() {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext("2d");

  const grad = ctx.createRadialGradient(128, 128, 8, 128, 128, 128);
  grad.addColorStop(0, "rgba(56, 189, 248, 0.45)");
  grad.addColorStop(0.45, "rgba(33, 117, 155, 0.16)");
  grad.addColorStop(1, "rgba(33, 117, 155, 0.0)");

  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);
  return c;
}

function makeBeamHazeCanvas() {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 512;
  const ctx = c.getContext("2d");

  const grad = ctx.createRadialGradient(128, 12, 8, 128, 230, 260);
  grad.addColorStop(0, "rgba(56, 189, 248, 0.30)");
  grad.addColorStop(0.35, "rgba(33, 117, 155, 0.18)");
  grad.addColorStop(0.78, "rgba(33, 117, 155, 0.03)");
  grad.addColorStop(1, "rgba(33, 117, 155, 0.0)");

  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 512);
  return c;
}

export function makeHeaderPlaqueCanvas(text, accent = "#F5A623") {
  const c = document.createElement("canvas");
  c.width = 1024;
  c.height = 144;
  const ctx = c.getContext("2d");

  // Deep dark obsidian background
  ctx.fillStyle = "#0b0f14";
  ctx.fillRect(0, 0, c.width, c.height);

  // Thin crisp accent border
  const n = parseInt(accent.replace("#", ""), 16);
  ctx.strokeStyle = accent;
  ctx.lineWidth = 3;
  roundRectPath(ctx, 12, 12, c.width - 24, c.height - 24, 16);
  ctx.stroke();

  // Bright high-contrast warm white / accent text
  ctx.font = '700 60px "JetBrains Mono", monospace';
  ctx.fillStyle = "#FFF5E1";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.shadowColor = `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, 0.55)`;
  ctx.shadowBlur = 10;
  ctx.fillText(text, c.width / 2, c.height / 2 + 1);
  return c;
}

function makeSymbolCanvas(symbol, color) {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext("2d");

  ctx.fillStyle = "#0b0f14";
  ctx.fillRect(0, 0, 256, 256);

  ctx.strokeStyle = "rgba(56, 189, 248, 0.62)";
  ctx.lineWidth = 6;
  roundRectPath(ctx, 14, 14, 228, 228, 28);
  ctx.stroke();

  ctx.font = '700 92px "JetBrains Mono", monospace';
  ctx.fillStyle = color;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.shadowColor = "rgba(56, 189, 248, 0.75)";
  ctx.shadowBlur = 18;
  ctx.fillText(symbol, 128, 132);
  return c;
}

function drawWireBox(ctx, x, y, w, h, stroke = "#38BDF8") {
  ctx.fillStyle = "rgba(33, 117, 155, 0.12)";
  roundRectPath(ctx, x, y, w, h, 10);
  ctx.fill();
  ctx.strokeStyle = stroke;
  ctx.lineWidth = 3;
  ctx.stroke();

  ctx.strokeStyle = "rgba(56, 189, 248, 0.42)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x + 4, y + 4);
  ctx.lineTo(x + w - 4, y + h - 4);
  ctx.moveTo(x + w - 4, y + 4);
  ctx.lineTo(x + 4, y + h - 4);
  ctx.stroke();
}

function drawWpMark(ctx, cx, cy, r) {
  ctx.save();
  ctx.translate(cx, cy);

  // Outer seal ring
  ctx.strokeStyle = "#38BDF8";
  ctx.lineWidth = Math.max(2.2, r * 0.12);
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.88, 0, Math.PI * 2);
  ctx.stroke();

  // Authentic segmented WordPress W emblem silhouette clipped inside ring
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.72, 0, Math.PI * 2);
  ctx.clip();

  const ir = r * 0.74;
  ctx.fillStyle = "#e0f2fe";

  // Left V stroke + top-left serif bar
  ctx.beginPath();
  ctx.moveTo(-ir * 0.84, -ir * 0.36);
  ctx.lineTo(-ir * 0.30, ir * 0.96);
  ctx.lineTo(-ir * 0.06, ir * 0.28);
  ctx.lineTo(-ir * 0.38, -ir * 0.44);
  ctx.lineTo(-ir * 0.54, -ir * 0.44);
  ctx.lineTo(-ir * 0.54, -ir * 0.58);
  ctx.lineTo(-ir * 0.02, -ir * 0.58);
  ctx.lineTo(-ir * 0.02, -ir * 0.44);
  ctx.lineTo(-ir * 0.18, -ir * 0.44);
  ctx.lineTo(ir * 0.22, ir * 0.62);
  ctx.lineTo(ir * 0.38, ir * 0.12);
  ctx.quadraticCurveTo(ir * 0.44, -ir * 0.14, ir * 0.31, -ir * 0.36);
  ctx.quadraticCurveTo(ir * 0.18, -ir * 0.58, ir * 0.36, -ir * 0.70);
  ctx.quadraticCurveTo(ir * 0.60, -ir * 0.74, ir * 0.68, -ir * 0.46);
  ctx.quadraticCurveTo(ir * 0.72, -ir * 0.18, ir * 0.56, ir * 0.24);
  ctx.lineTo(ir * 0.28, ir * 0.96);
  ctx.lineTo(ir * 0.05, ir * 0.96);
  ctx.lineTo(-ir * 0.04, ir * 0.62);
  ctx.lineTo(-ir * 0.24, ir * 0.96);
  ctx.lineTo(-ir * 0.48, ir * 0.96);
  ctx.closePath();
  ctx.fill();

  ctx.restore();
}

function buildWp3DSculptGeos(track) {
  const extrudeOpts = {
    depth: 0.055,
    bevelEnabled: true,
    bevelThickness: 0.016,
    bevelSize: 0.01,
    bevelSegments: 3,
    curveSegments: 16,
  };

  const leftV = new THREE.Shape();
  leftV.moveTo(-0.315, 0.135);
  leftV.lineTo(-0.315, 0.19);
  leftV.lineTo(-0.085, 0.19);
  leftV.lineTo(-0.085, 0.135);
  leftV.lineTo(-0.16, 0.135);
  leftV.lineTo(-0.105, -0.15);
  leftV.lineTo(-0.025, 0.055);
  leftV.lineTo(0.005, 0.015);
  leftV.lineTo(-0.095, -0.31);
  leftV.lineTo(-0.15, -0.31);
  leftV.lineTo(-0.245, 0.135);
  leftV.closePath();

  const centerLeg = new THREE.Shape();
  centerLeg.moveTo(-0.045, 0.135);
  centerLeg.lineTo(-0.045, 0.19);
  centerLeg.lineTo(0.175, 0.19);
  centerLeg.lineTo(0.175, 0.135);
  centerLeg.lineTo(0.10, 0.135);
  centerLeg.lineTo(0.17, -0.31);
  centerLeg.lineTo(0.11, -0.31);
  centerLeg.lineTo(0.02, 0.135);
  centerLeg.closePath();

  const rightTail = new THREE.Shape();
  rightTail.moveTo(0.125, -0.31);
  rightTail.lineTo(0.175, -0.31);
  rightTail.lineTo(0.305, -0.02);
  rightTail.quadraticCurveTo(0.355, 0.12, 0.295, 0.215);
  rightTail.quadraticCurveTo(0.245, 0.275, 0.19, 0.23);
  rightTail.quadraticCurveTo(0.165, 0.18, 0.22, 0.075);
  rightTail.quadraticCurveTo(0.265, -0.01, 0.21, -0.14);
  rightTail.closePath();

  return [leftV, centerLeg, rightTail].map((shape) =>
    track(new THREE.ExtrudeGeometry(shape, extrudeOpts))
  );
}

function makeWpWireframeCanvas() {
  const c = document.createElement("canvas");
  c.width = 1024;
  c.height = 640;
  const ctx = c.getContext("2d");

  ctx.fillStyle = "rgba(20, 27, 34, 0.94)";
  ctx.fillRect(0, 0, 1024, 640);

  ctx.fillStyle = "rgba(14, 19, 25, 0.98)";
  ctx.fillRect(0, 0, 1024, 68);
  drawChromeDots(ctx, 44, 34, 9);
  drawWpMark(ctx, 165, 34, 18);

  ctx.fillStyle = "rgba(255, 255, 255, 0.14)";
  roundRectPath(ctx, 215, 22, 260, 24, 12);
  ctx.fill();

  drawWireBox(ctx, 64, 104, 896, 228);

  for (let i = 0; i < 3; i++) {
    const bx = 64 + i * 312;
    drawWireBox(ctx, bx, 368, 272, 138);
    ctx.fillStyle = "rgba(56, 189, 248, 0.34)";
    roundRectPath(ctx, bx, 526, 220, 14, 7);
    ctx.fill();
    ctx.fillStyle = "rgba(255, 255, 255, 0.16)";
    roundRectPath(ctx, bx, 554, 175, 11, 6);
    ctx.fill();
  }
  return c;
}

function makeCssCodeCanvas() {
  const c = document.createElement("canvas");
  c.width = 1024;
  c.height = 640;
  const ctx = c.getContext("2d");

  ctx.fillStyle = "rgba(20, 27, 34, 0.94)";
  ctx.fillRect(0, 0, 1024, 640);

  ctx.fillStyle = "rgba(14, 19, 25, 0.98)";
  ctx.fillRect(0, 0, 1024, 68);
  drawChromeDots(ctx, 44, 34, 9);
  ctx.font = '600 22px "JetBrains Mono", monospace';
  ctx.fillStyle = "#cbd5e1";
  ctx.fillText("theme-architecture.css", 146, 41);

  const lines = [
    [".wp-grid {", "#38BDF8"],
    ["  display: grid;", "#f1f5f9"],
    ["  grid-template-columns: repeat(3, 1fr);", "#7dd3fc"],
    ["  gap: 24px;", "#86efac"],
    ["}", "#38BDF8"],
    ["", "#f1f5f9"],
    [".wp-block-group {", "#38BDF8"],
    ["  border: 1px solid rgba(56, 189, 248, 0.48);", "#f1f5f9"],
    ["  padding: 2rem;", "#86efac"],
    ["  background: rgba(12, 16, 20, 0.85);", "#7dd3fc"],
    ["}", "#38BDF8"],
    ["/* custom responsive CSS theme */", "#94a3b8"],
  ];

  ctx.font = '600 29px "JetBrains Mono", monospace';
  lines.forEach(([txt, color], idx) => {
    ctx.fillStyle = "#64748b";
    ctx.fillText(String(idx + 1).padStart(2, "0"), 38, 126 + idx * 42);
    ctx.fillStyle = color;
    ctx.fillText(txt, 102, 126 + idx * 42);
  });
  return c;
}

function makeDebugStatusCanvas() {
  const c = document.createElement("canvas");
  c.width = 768;
  c.height = 512;
  const ctx = c.getContext("2d");

  ctx.fillStyle = "rgba(20, 27, 34, 0.94)";
  ctx.fillRect(0, 0, 768, 512);
  ctx.fillStyle = "rgba(14, 19, 25, 0.98)";
  ctx.fillRect(0, 0, 768, 58);
  drawChromeDots(ctx, 38, 29, 8);

  ctx.fillStyle = "rgba(34, 197, 94, 0.22)";
  roundRectPath(ctx, 46, 86, 178, 52, 12);
  ctx.fill();
  ctx.strokeStyle = "#4ade80";
  ctx.lineWidth = 3;
  ctx.stroke();

  ctx.font = '700 32px "JetBrains Mono", monospace';
  ctx.fillStyle = "#86efac";
  ctx.fillText("200 OK", 76, 122);

  const logs = [
    ["wp_enqueue_style('theme-core')", "#38BDF8"],
    ["GET /wp-json/wp/v2/blocks  14ms", "#f1f5f9"],
    ["CSS Cascade Verified · 0 Errors", "#cbd5e1"],
    ["Production Cache Purged", "#7dd3fc"],
  ];
  ctx.font = '500 26px "JetBrains Mono", monospace';
  logs.forEach(([txt, col], idx) => {
    ctx.fillStyle = col;
    ctx.fillText(txt, 46, 210 + idx * 62);
  });
  return c;
}

function makeBoxModelCanvas() {
  const c = document.createElement("canvas");
  c.width = 768;
  c.height = 600;
  const ctx = c.getContext("2d");

  ctx.fillStyle = "rgba(11, 15, 20, 0.86)";
  ctx.fillRect(0, 0, 768, 600);

  const boxes = [
    { inset: 28, stroke: "#94a3b8", dash: [12, 10], label: "margin", r: 16 },
    { inset: 96, stroke: "#38BDF8", dash: [], label: "border", r: 14 },
    { inset: 164, stroke: "#60a5fa", dash: [8, 8], label: "padding", r: 12 },
    { inset: 228, stroke: "#bae6fd", dash: [], label: "content grid", r: 10 },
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

function makeNavStripCanvas() {
  const c = document.createElement("canvas");
  c.width = 1024;
  c.height = 144;
  const ctx = c.getContext("2d");

  ctx.fillStyle = "rgba(12, 16, 20, 0.88)";
  ctx.fillRect(0, 0, 1024, 144);
  drawWpMark(ctx, 74, 72, 30);

  ctx.fillStyle = "rgba(255, 255, 255, 0.18)";
  [185, 335, 485, 635].forEach((x) => {
    roundRectPath(ctx, x, 58, 112, 28, 14);
    ctx.fill();
  });

  ctx.fillStyle = "rgba(56, 189, 248, 0.24)";
  roundRectPath(ctx, 815, 38, 165, 68, 16);
  ctx.fill();
  ctx.strokeStyle = "#38BDF8";
  ctx.lineWidth = 4;
  ctx.stroke();
  return c;
}

export function makeBrushedMetalCanvas() {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext("2d");

  ctx.fillStyle = "rgb(140, 140, 140)";
  ctx.fillRect(0, 0, 256, 256);

  // Subtle horizontal brushed-titanium micro-streaks for soft anisotropic specular grain
  for (let y = 0; y < 256; y += 2) {
    const shade = 115 + Math.round((Math.sin(y * 13.7) * 0.5 + 0.5) * 48);
    ctx.fillStyle = `rgb(${shade}, ${shade}, ${shade})`;
    ctx.fillRect(0, y, 256, 1);
  }
  return c;
}
