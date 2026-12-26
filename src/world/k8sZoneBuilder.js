import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { makeBrushedMetalCanvas, makeHeaderPlaqueCanvas } from "./wpZoneBuilder.js";

/**
 * Builds Chapter 03 (Sr. Linux System Administrator, 2022-2026) brushed-obsidian
 * Kubernetes gateway portal, CNC column seam collars, dual lintel beams, stacked
 * ISO Docker container pods, grounded pedestal + rotating 3D K8s helm crest,
 * and staggered frosted-glass EKS/CIS/AWS telemetry panels around Z = -94..-106.
 */
export function buildK8sZone({ track, isMobile = false, animatedObjects, registerHotspot }) {
  const group = new THREE.Group();

  const trackTex = (canvas, isLinear = false) => {
    const tex = track(new THREE.CanvasTexture(canvas));
    tex.colorSpace = isLinear ? THREE.NoColorSpace : THREE.SRGBColorSpace;
    tex.anisotropy = 8;
    return tex;
  };

  const brushedTex = trackTex(makeBrushedMetalCanvas(), true);
  brushedTex.wrapS = brushedTex.wrapT = THREE.RepeatWrapping;
  brushedTex.repeat.set(3, 3);

  // Manufactured brushed-obsidian & slate PBR materials matching Chapters 01 & 02
  const matteObsidianMat = track(
    new THREE.MeshStandardMaterial({
      color: new THREE.Color("#0c0b16"),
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
      color: new THREE.Color("#07070f"),
      roughness: 0.78,
      metalness: 0.18,
      bumpMap: brushedTex,
      bumpScale: 0.006,
      envMapIntensity: 0.95,
    })
  );
  const containerBodyMat = track(
    new THREE.MeshStandardMaterial({
      color: new THREE.Color("#10152a"),
      roughness: 0.54,
      metalness: 0.4,
      roughnessMap: brushedTex,
      bumpMap: brushedTex,
      bumpScale: 0.006,
      envMapIntensity: 1.2,
    })
  );
  const containerTrimMat = track(
    new THREE.MeshStandardMaterial({
      color: new THREE.Color("#1e2340"),
      roughness: 0.44,
      metalness: 0.55,
      roughnessMap: brushedTex,
      envMapIntensity: 1.25,
    })
  );
  const cardBezelMat = track(
    new THREE.MeshStandardMaterial({
      color: new THREE.Color("#131424"),
      roughness: 0.56,
      metalness: 0.34,
      roughnessMap: brushedTex,
      envMapIntensity: 1.25,
    })
  );
  const cyanEmissiveMat = track(
    new THREE.MeshStandardMaterial({
      color: new THREE.Color("#22D3EE"),
      emissive: new THREE.Color("#22D3EE"),
      emissiveIntensity: 1.5,
      roughness: 0.34,
      metalness: 0.12,
    })
  );
  const mintEmissiveMat = track(
    new THREE.MeshStandardMaterial({
      color: new THREE.Color("#A78BFA"),
      emissive: new THREE.Color("#A78BFA"),
      emissiveIntensity: 1.5,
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

    const bezelGeo = track(
      new RoundedBoxGeometry(width + framePad * 2, height + framePad * 2, depth, 4, radius)
    );
    const bezel = new THREE.Mesh(bezelGeo, cardBezelMat);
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
  // 1. MATTE K8S CLUSTER GATEWAY PORTAL: 03 // SR_LINUX · 2022–2026
  // ------------------------------------------------------------------
  const portal = new THREE.Group();
  portal.position.set(0, 0, -102.5);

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
  });

  const crown = new THREE.Mesh(
    track(new RoundedBoxGeometry(5.5, 0.24, 1.14, 4, 0.06)),
    darkPlinthMat
  );
  crown.position.set(0, 6.12, 0);
  portal.add(crown);

  // Continuous inner cyan-mint LED trim around arch inner opening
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
      mintEmissiveMat
    );
    seg.position.copy(a).add(b).multiplyScalar(0.5);
    seg.rotation.z = Math.atan2(b.y - a.y, b.x - a.x);
    portal.add(seg);
  }

  // Vertical cyan accent ticks on lower columns
  const tickGeo = track(new RoundedBoxGeometry(0.08, 0.54, 0.06, 3, 0.022));
  [-3.98, 3.98].forEach((x) => {
    const tick = new THREE.Mesh(tickGeo, cyanEmissiveMat);
    tick.position.set(x, 0.88, 0.57);
    portal.add(tick);
  });

  // High-contrast 03 // SR_LINUX · 2022-26 plaque
  const headerScreen = makeFrostedPanel(
    4.55,
    0.54,
    makeHeaderPlaqueCanvas("03 // SR_LINUX · 2022–26", "#A78BFA"),
    {
      framePad: 0.055,
      depth: 0.05,
      radius: 0.03,
      opacity: 0.96,
      emissiveIntensity: 0.96,
      isHeader: true,
    }
  );
  headerScreen.position.set(0, 5.56, 0.57);
  portal.add(headerScreen);

  // Column badges: K8S (left) & SEC (right)
  const leftBadge = makeFrostedPanel(0.64, 0.56, makeBadgeCanvas("K8S", "#22D3EE"), {
    framePad: 0.045,
    depth: 0.05,
    radius: 0.03,
    opacity: 0.96,
    emissiveIntensity: 0.96,
    isHeader: true,
  });
  leftBadge.position.set(-3.98, 2.55, 0.57);
  portal.add(leftBadge);

  const rightBadge = makeFrostedPanel(0.64, 0.56, makeBadgeCanvas("SEC", "#A78BFA"), {
    framePad: 0.045,
    depth: 0.05,
    radius: 0.03,
    opacity: 0.96,
    emissiveIntensity: 0.96,
    isHeader: true,
  });
  rightBadge.position.set(3.98, 2.55, 0.57);
  portal.add(rightBadge);

  // Overhead violet/cyan portal downlight + arch bounce fill + dual recessed lamps + beam haze cones
  const gateLight = new THREE.PointLight("#A78BFA", 11.5, 16, 1.8);
  gateLight.position.set(0, 4.58, 0.12);
  portal.add(gateLight);

  const bounceLight = new THREE.PointLight("#22D3EE", 3.4, 11.5, 1.8);
  bounceLight.position.set(0, 1.65, 2.4);
  portal.add(bounceLight);

  const hazeTex = trackTex(makeCyanBeamHazeCanvas());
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
      mintEmissiveMat
    );
    lamp.position.set(lx, 5.0, 0.04);
    lamp.scale.setScalar(0.85);
    portal.add(lamp);
  });

  const uplightPodGeo = track(new RoundedBoxGeometry(0.56, 0.08, 0.34, 3, 0.025));
  const uplightLensGeo = track(new RoundedBoxGeometry(0.42, 0.02, 0.16, 2, 0.008));
  [-3.98, 3.98].forEach((x) => {
    const pod = new THREE.Mesh(uplightPodGeo, darkPlinthMat);
    pod.position.set(x, 0.04, 1.05);
    portal.add(pod);

    const podLens = new THREE.Mesh(uplightLensGeo, mintEmissiveMat);
    podLens.position.set(x, 0.085, 1.05);
    portal.add(podLens);
  });

  const floorPoolTex = trackTex(makeCyanFloorPoolCanvas());
  const floorPoolMat = track(
    new THREE.MeshBasicMaterial({
      map: floorPoolTex,
      transparent: true,
      opacity: 0.36,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })
  );
  const floorPool = new THREE.Mesh(
    track(new THREE.CircleGeometry(4.6, 48)).rotateX(-Math.PI / 2),
    floorPoolMat
  );
  floorPool.position.set(0, 0.014, 0);
  portal.add(floorPool);

  registerHotspot(portalFrame, 3, "03 // SR_LINUX · 2022–26");
  group.add(portal);

  // ------------------------------------------------------------------
  // 2. SHARED 3D ISO DOCKER CONTAINER POD BUILDER
  // ------------------------------------------------------------------
  const podGeos = {
    shell: track(new RoundedBoxGeometry(2.25, 1.12, 1.14, 4, 0.045)),
    rib: track(new RoundedBoxGeometry(0.06, 0.92, 1.18, 2, 0.012)),
    cornerPost: track(new RoundedBoxGeometry(0.11, 1.16, 1.18, 2, 0.02)),
    lockBar: track(new RoundedBoxGeometry(0.045, 0.94, 0.045, 2, 0.01)),
    ledBar: track(new RoundedBoxGeometry(1.72, 0.035, 0.04, 2, 0.01)),
  };

  const makeDockerPod = (tagCanvas, statusMat = mintEmissiveMat) => {
    const pod = new THREE.Group();
    const shell = new THREE.Mesh(podGeos.shell, containerBodyMat);
    shell.castShadow = !isMobile;
    shell.receiveShadow = true;
    pod.add(shell);

    // Corrugated industrial container ribs
    for (let i = -3; i <= 3; i++) {
      const rib = new THREE.Mesh(podGeos.rib, containerTrimMat);
      rib.position.x = i * 0.25;
      pod.add(rib);
    }

    // End corner structural frames & vertical door lock rods
    [-1.07, 1.07].forEach((x) => {
      const post = new THREE.Mesh(podGeos.cornerPost, matteObsidianMat);
      post.position.x = x;
      post.castShadow = !isMobile;
      pod.add(post);
    });
    [-0.18, 0.18].forEach((x) => {
      const bar = new THREE.Mesh(podGeos.lockBar, containerTrimMat);
      bar.position.set(x, 0, 0.59);
      pod.add(bar);
    });

    // Illuminated container health LED rail along upper trim
    const led = new THREE.Mesh(podGeos.ledBar, statusMat);
    led.position.set(0, 0.49, 0.59);
    pod.add(led);

    // Front etched container plate
    const tagPlate = makeFrostedPanel(1.36, 0.34, tagCanvas, {
      framePad: 0.03,
      depth: 0.025,
      radius: 0.016,
      opacity: 0.94,
      emissiveIntensity: 0.9,
      isHeader: true,
    });
    tagPlate.position.set(0, -0.05, 0.61);
    pod.add(tagPlate);

    return pod;
  };

  // Stacked left ISO Docker Pods at (-6.35, 0, -99.6) angled cleanly left of the Helm pedestal
  const leftPodBase = makeDockerPod(makeContainerTagCanvas("DOCKER // EKS-PROD", "#22D3EE"), cyanEmissiveMat);
  leftPodBase.position.set(-6.35, 0.58, -99.6);
  leftPodBase.rotation.y = 0.22;
  group.add(leftPodBase);

  const leftPodTop = makeDockerPod(makeContainerTagCanvas("ALPINE // HARDENED", "#A78BFA"), mintEmissiveMat);
  leftPodTop.position.set(-6.28, 1.72, -99.65);
  leftPodTop.rotation.y = 0.28;
  group.add(leftPodTop);
  registerHotspot(leftPodTop, 3, "Docker · Containerization");

  // ------------------------------------------------------------------
  // 3. 2-TIER OBSIDIAN PEDESTAL + SCULPTED 3D KUBERNETES HELM WHEEL (LOWER-LEFT)
  // ------------------------------------------------------------------
  const helmPedestal = new THREE.Group();
  helmPedestal.position.set(-3.5, 0, -94.4);
  helmPedestal.rotation.y = 0.24;

  const hPedBase = new THREE.Mesh(
    track(new RoundedBoxGeometry(1.52, 0.14, 0.92, 4, 0.05)),
    darkPlinthMat
  );
  hPedBase.position.y = 0.07;
  hPedBase.castShadow = !isMobile;
  hPedBase.receiveShadow = true;
  helmPedestal.add(hPedBase);

  const hPedCollar = new THREE.Mesh(
    track(new RoundedBoxGeometry(1.36, 0.035, 0.78, 3, 0.015)),
    mintEmissiveMat
  );
  hPedCollar.position.y = 0.15;
  helmPedestal.add(hPedCollar);

  const hPedDeck = new THREE.Mesh(
    track(new RoundedBoxGeometry(1.24, 0.22, 0.72, 4, 0.045)),
    matteObsidianMat
  );
  hPedDeck.position.y = 0.28;
  hPedDeck.castShadow = !isMobile;
  hPedDeck.receiveShadow = true;
  helmPedestal.add(hPedDeck);

  const hPedPool = new THREE.Mesh(
    track(new THREE.CircleGeometry(1.35, 36)).rotateX(-Math.PI / 2),
    floorPoolMat
  );
  hPedPool.position.y = 0.012;
  helmPedestal.add(hPedPool);
  group.add(helmPedestal);

  const helmGroup = new THREE.Group();
  helmGroup.position.set(-3.5, 1.24, -94.4);
  helmGroup.rotation.set(0.02, 0.24, 0);

  // Outer 7-sided Kubernetes heptagonal frame + smooth chamfered inner ring
  const outerRing = new THREE.Mesh(
    track(new THREE.TorusGeometry(0.66, 0.06, 16, 7)),
    matteObsidianMat
  );
  outerRing.castShadow = !isMobile;
  helmGroup.add(outerRing);

  const glowRing = new THREE.Mesh(
    track(new THREE.TorusGeometry(0.57, 0.024, 14, 7)),
    cyanEmissiveMat
  );
  helmGroup.add(glowRing);

  const hubCore = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.22, 0.22, 0.14, 24)).rotateX(Math.PI / 2),
    containerTrimMat
  );
  hubCore.castShadow = !isMobile;
  helmGroup.add(hubCore);

  const hubCap = new THREE.Mesh(
    track(new THREE.TorusGeometry(0.16, 0.022, 12, 28)),
    mintEmissiveMat
  );
  hubCap.position.z = 0.07;
  helmGroup.add(hubCap);

  const hubCapBack = new THREE.Mesh(
    track(new THREE.TorusGeometry(0.16, 0.022, 12, 28)),
    mintEmissiveMat
  );
  hubCapBack.position.z = -0.07;
  helmGroup.add(hubCapBack);

  const spokeGeo = track(new RoundedBoxGeometry(0.072, 0.68, 0.08, 3, 0.02));
  const gripGeo = track(new RoundedBoxGeometry(0.105, 0.15, 0.1, 3, 0.025));

  for (let i = 0; i < 7; i++) {
    const angle = (i / 7) * Math.PI * 2;
    const armPivot = new THREE.Group();
    armPivot.rotation.z = angle;

    const spoke = new THREE.Mesh(spokeGeo, containerTrimMat);
    spoke.position.y = 0.42;
    armPivot.add(spoke);

    const grip = new THREE.Mesh(gripGeo, cyanEmissiveMat);
    grip.position.y = 0.8;
    armPivot.add(grip);

    helmGroup.add(armPivot);
  }

  registerHotspot(helmGroup, 3, "Kubernetes Orchestration");
  group.add(helmGroup);
  animatedObjects.push({ mesh: helmGroup, baseY: 1.24, speed: 1.0, amp: 0.055, rotZ: 0.28 });

  // ------------------------------------------------------------------
  // 4. STAGGERED FROSTED-GLASS TELEMETRY SCREENS (LEFT + UPPER-RIGHT CLEAR SKY)
  // ------------------------------------------------------------------
  const kubectlPanel = makeFrostedPanel(3.05, 1.9, makeKubectlCanvas(), { opacity: 0.92 });
  kubectlPanel.position.set(-6.15, 4.78, -99.8);
  kubectlPanel.rotation.set(0.02, 0.22, 0);
  group.add(kubectlPanel);
  animatedObjects.push({ mesh: kubectlPanel, baseY: 4.78, speed: 0.92, amp: 0.08, rotY: 0 });
  registerHotspot(kubectlPanel, 3, "EKS Multi-AZ Cluster");

  const cisPanel = makeFrostedPanel(2.35, 1.46, makeCisHardeningCanvas(), { opacity: 0.92 });
  cisPanel.position.set(-5.35, 3.12, -96.4);
  cisPanel.rotation.set(0, 0.24, 0);
  group.add(cisPanel);
  animatedObjects.push({ mesh: cisPanel, baseY: 3.12, speed: 1.08, amp: 0.07, rotY: 0 });

  // Right cluster staggered cleanly above the CHAPTER_03 right card
  const rightFleetStrip = makeFrostedPanel(2.75, 0.38, makeClusterStripCanvas(), {
    framePad: 0.04,
    depth: 0.04,
    radius: 0.025,
    opacity: 0.92,
  });
  rightFleetStrip.position.set(5.45, 5.72, -99.2);
  rightFleetStrip.rotation.set(0.02, -0.19, 0.01);
  group.add(rightFleetStrip);
  animatedObjects.push({ mesh: rightFleetStrip, baseY: 5.72, speed: 0.95, amp: 0.065, rotY: 0 });

  const rightBackMesh = makeFrostedPanel(2.72, 1.74, makeK8sMeshCanvas(), { opacity: 0.89 });
  rightBackMesh.position.set(6.5, 4.95, -102.6);
  rightBackMesh.rotation.set(0.01, -0.22, 0);
  group.add(rightBackMesh);
  animatedObjects.push({ mesh: rightBackMesh, baseY: 4.95, speed: 0.85, amp: 0.075, rotY: 0 });

  const awsPanel = makeFrostedPanel(2.72, 1.72, makeAwsCloudSecCanvas(), { opacity: 0.93 });
  awsPanel.position.set(5.15, 3.92, -98.8);
  awsPanel.rotation.set(0.02, -0.23, 0);
  group.add(awsPanel);
  animatedObjects.push({ mesh: awsPanel, baseY: 3.92, speed: 0.96, amp: 0.08, rotY: 0 });
  registerHotspot(awsPanel, 3, "AWS Security & Compliance");

  const rightStackGlass = makeFrostedPanel(1.65, 1.24, makeK8sBoxDiagramCanvas(), {
    framePad: 0.04,
    depth: 0.032,
    radius: 0.024,
    opacity: 0.86,
    emissiveIntensity: 0.72,
  });
  rightStackGlass.position.set(4.25, 2.25, -105.0);
  rightStackGlass.rotation.set(0, -0.22, 0);
  group.add(rightStackGlass);
  animatedObjects.push({ mesh: rightStackGlass, baseY: 2.25, speed: 1.1, amp: 0.055, rotY: 0 });

  return { group };
}

// ----------------------------------------------------------------------
// High-Resolution Frosted UI Canvas Renderers
// ----------------------------------------------------------------------

function roundRectPath(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

function makeCyanBeamHazeCanvas() {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 512;
  const ctx = c.getContext("2d");

  const grad = ctx.createRadialGradient(128, 12, 8, 128, 230, 260);
  grad.addColorStop(0, "rgba(167, 139, 250, 0.30)");
  grad.addColorStop(0.35, "rgba(34, 211, 238, 0.18)");
  grad.addColorStop(0.78, "rgba(34, 211, 238, 0.03)");
  grad.addColorStop(1, "rgba(34, 211, 238, 0.0)");

  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 512);
  return c;
}

function makeCyanFloorPoolCanvas() {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext("2d");

  const grad = ctx.createRadialGradient(128, 128, 8, 128, 128, 128);
  grad.addColorStop(0, "rgba(167, 139, 250, 0.44)");
  grad.addColorStop(0.45, "rgba(34, 211, 238, 0.16)");
  grad.addColorStop(1, "rgba(34, 211, 238, 0.0)");

  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);
  return c;
}

export function makeBadgeCanvas(label, color) {
  const c = document.createElement("canvas");
  c.width = 280;
  c.height = 256;
  const ctx = c.getContext("2d");

  ctx.fillStyle = "#081016";
  ctx.fillRect(0, 0, 280, 256);

  ctx.strokeStyle = color;
  ctx.lineWidth = 6;
  roundRectPath(ctx, 14, 14, 252, 228, 28);
  ctx.stroke();

  ctx.font = '700 84px "JetBrains Mono", monospace';
  ctx.fillStyle = "#ecfeff";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.shadowColor = color;
  ctx.shadowBlur = 18;
  ctx.fillText(label, 140, 130);
  return c;
}

function makeContainerTagCanvas(label, color) {
  const c = document.createElement("canvas");
  c.width = 640;
  c.height = 160;
  const ctx = c.getContext("2d");

  ctx.fillStyle = "#071117";
  ctx.fillRect(0, 0, 640, 160);

  ctx.strokeStyle = color;
  ctx.lineWidth = 4;
  roundRectPath(ctx, 10, 10, 620, 140, 16);
  ctx.stroke();

  ctx.font = '700 42px "JetBrains Mono", monospace';
  ctx.fillStyle = "#f0fdfa";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(label, 320, 82);
  return c;
}

function drawDots(ctx) {
  ["#A78BFA", "#22D3EE", "#38bdf8"].forEach((col, i) => {
    ctx.fillStyle = col;
    ctx.globalAlpha = 0.85;
    ctx.beginPath();
    ctx.arc(40 + i * 26, 34, 8, 0, Math.PI * 2);
    ctx.fill();
  });
  ctx.globalAlpha = 1;
}

function makeKubectlCanvas() {
  const c = document.createElement("canvas");
  c.width = 1024;
  c.height = 640;
  const ctx = c.getContext("2d");

  ctx.fillStyle = "rgba(10, 10, 20, 0.92)";
  ctx.fillRect(0, 0, 1024, 640);
  ctx.fillStyle = "rgba(18, 18, 36, 0.96)";
  ctx.fillRect(0, 0, 1024, 68);
  drawDots(ctx);

  ctx.font = '600 22px "JetBrains Mono", monospace';
  ctx.fillStyle = "#c4b5fd";
  ctx.fillText("kubectl get nodes,pods -n prod", 136, 41);

  const lines = [
    ["NAME               STATUS   ROLES           AGE", "#67e8f9"],
    ["eks-prod-node-01   Ready    control-plane   412d", "#A78BFA"],
    ["eks-prod-node-02   Ready    worker-fleet    412d", "#A78BFA"],
    ["", "#e2e8f0"],
    ["NAMESPACE   POD                     READY   STATUS", "#67e8f9"],
    ["ingress     nginx-controller-7f9    2/2     Running", "#e2e8f0"],
    ["security    falco-daemonset-9k2     3/3     Running", "#22D3EE"],
    ["platform    api-gateway-v4-x82      4/4     Running", "#e2e8f0"],
    ["compliance  trivy-operator-5b1      1/1     Running", "#c4b5fd"],
  ];

  ctx.font = '500 26px "JetBrains Mono", monospace';
  lines.forEach(([txt, col], idx) => {
    ctx.fillStyle = col;
    ctx.fillText(txt, 42, 126 + idx * 52);
  });
  return c;
}

function makeCisHardeningCanvas() {
  const c = document.createElement("canvas");
  c.width = 768;
  c.height = 480;
  const ctx = c.getContext("2d");

  ctx.fillStyle = "rgba(10, 10, 20, 0.92)";
  ctx.fillRect(0, 0, 768, 480);
  ctx.fillStyle = "rgba(18, 18, 36, 0.96)";
  ctx.fillRect(0, 0, 768, 58);
  drawDots(ctx);

  ctx.font = '600 20px "JetBrains Mono", monospace';
  ctx.fillStyle = "#c4b5fd";
  ctx.fillText("wazuh-siem + cis-hardening.audit", 132, 36);

  const checks = [
    ["[PASS] ", "Wazuh SIEM log & threat alerts", "#22D3EE"],
    ["[PASS] ", "Zabbix · New Relic · UptimeRobot", "#A78BFA"],
    ["[PASS] ", "Bit-by-bit block volume replicas", "#22D3EE"],
    ["[PASS] ", "Zero-downtime DB migrations", "#7dd3fc"],
    ["[PASS] ", "99.9% uptime across 4 clouds", "#A78BFA"],
  ];

  ctx.font = '600 24px "JetBrains Mono", monospace';
  checks.forEach(([tag, txt, col], idx) => {
    ctx.fillStyle = col;
    ctx.fillText(tag, 38, 126 + idx * 66);
    ctx.fillStyle = "#e2e8f0";
    ctx.fillText(txt, 148, 126 + idx * 66);
  });
  return c;
}

function makeAwsCloudSecCanvas() {
  const c = document.createElement("canvas");
  c.width = 960;
  c.height = 600;
  const ctx = c.getContext("2d");

  ctx.fillStyle = "rgba(10, 10, 20, 0.92)";
  ctx.fillRect(0, 0, 960, 600);
  ctx.fillStyle = "rgba(18, 18, 36, 0.96)";
  ctx.fillRect(0, 0, 960, 64);
  drawDots(ctx);

  ctx.font = '600 22px "JetBrains Mono", monospace';
  ctx.fillStyle = "#c4b5fd";
  ctx.fillText("aws-cloud-posture.json", 136, 39);

  const lines = [
    ["{", "#67e8f9"],
    ['  "clouds": "Hetzner · DO · OVH · AWS",', "#e2e8f0"],
    ['  "runtime": "docker + kubernetes",', "#22D3EE"],
    ['  "siem": "Wazuh · ELK Stack",', "#A78BFA"],
    ['  "monitoring": "Zabbix · New Relic",', "#7dd3fc"],
    ['  "dr": "block-replicas + zero-downtime-db",', "#22D3EE"],
    ['  "fleet_uptime": "99.9% SLA"', "#c4b5fd"],
    ["}", "#67e8f9"],
  ];

  ctx.font = '500 28px "JetBrains Mono", monospace';
  lines.forEach(([txt, col], idx) => {
    ctx.fillStyle = "#475569";
    ctx.fillText(String(idx + 1).padStart(2, "0"), 34, 132 + idx * 54);
    ctx.fillStyle = col;
    ctx.fillText(txt, 96, 132 + idx * 54);
  });
  return c;
}

function makeClusterStripCanvas() {
  const c = document.createElement("canvas");
  c.width = 1024;
  c.height = 144;
  const ctx = c.getContext("2d");

  ctx.fillStyle = "rgba(10, 10, 20, 0.92)";
  ctx.fillRect(0, 0, 1024, 144);

  ctx.strokeStyle = "rgba(167, 139, 250, 0.5)";
  ctx.lineWidth = 3;
  roundRectPath(ctx, 8, 8, 1008, 128, 18);
  ctx.stroke();

  ctx.font = '700 28px "JetBrains Mono", monospace';
  ctx.fillStyle = "#22D3EE";
  ctx.fillText("K8S", 48, 82);

  ctx.font = '600 26px "JetBrains Mono", monospace';
  ctx.fillStyle = "#ede9fe";
  ctx.fillText("eks-fleet // multi-az · 6 nodes", 136, 82);

  ctx.fillStyle = "rgba(167, 139, 250, 0.22)";
  roundRectPath(ctx, 795, 38, 185, 68, 16);
  ctx.fill();
  ctx.strokeStyle = "#A78BFA";
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.font = '700 24px "JetBrains Mono", monospace';
  ctx.fillStyle = "#ddd6fe";
  ctx.fillText("READY", 848, 81);
  return c;
}

function makeK8sMeshCanvas() {
  const c = document.createElement("canvas");
  c.width = 1024;
  c.height = 640;
  const ctx = c.getContext("2d");

  ctx.fillStyle = "rgba(10, 10, 20, 0.92)";
  ctx.fillRect(0, 0, 1024, 640);
  ctx.fillStyle = "rgba(18, 18, 36, 0.96)";
  ctx.fillRect(0, 0, 1024, 68);
  drawDots(ctx);

  ctx.font = '600 22px "JetBrains Mono", monospace';
  ctx.fillStyle = "#c4b5fd";
  ctx.fillText("cilium-network-policy · zero-trust", 136, 41);

  const lines = [
    ["apiVersion: cilium.io/v2", "#22D3EE"],
    ["kind: CiliumClusterwideNetworkPolicy", "#A78BFA"],
    ["spec:", "#e2e8f0"],
    ["  ingress: [fromEndpoints: ingress-waf]", "#7dd3fc"],
    ["  egress: [toPorts: 443/TCP, KMS-VPC]", "#A78BFA"],
    ["  encryption: wireguard · strict", "#e2e8f0"],
    ["  audit: falco-ebpf · 0 violations", "#22D3EE"],
  ];

  ctx.font = '500 27px "JetBrains Mono", monospace';
  lines.forEach(([txt, col], idx) => {
    ctx.fillStyle = "#475569";
    ctx.fillText(String(idx + 1).padStart(2, "0"), 34, 134 + idx * 62);
    ctx.fillStyle = col;
    ctx.fillText(txt, 96, 134 + idx * 62);
  });
  return c;
}

function makeK8sBoxDiagramCanvas() {
  const c = document.createElement("canvas");
  c.width = 768;
  c.height = 600;
  const ctx = c.getContext("2d");

  ctx.fillStyle = "rgba(10, 10, 20, 0.88)";
  ctx.fillRect(0, 0, 768, 600);

  const boxes = [
    { inset: 28, stroke: "#94a3b8", dash: [12, 10], label: "Hetzner · DO · OVH · AWS", r: 16 },
    { inset: 96, stroke: "#22D3EE", dash: [], label: "Docker + Kubernetes", r: 14 },
    { inset: 164, stroke: "#A78BFA", dash: [8, 8], label: "Wazuh SIEM · ELK", r: 12 },
    { inset: 228, stroke: "#c4b5fd", dash: [], label: "Zabbix · 99.9% DR", r: 10 },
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
