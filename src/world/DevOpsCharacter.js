import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { DRACOLoader } from "three/addons/loaders/DRACOLoader.js";
import { MeshoptDecoder } from "three/addons/libs/meshopt_decoder.module.js";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { convertCustomMeshToSkinned } from "./autoRigCustomMesh.js";

/**
 * Paints a crisp 512x512 stylized editorial front-face CanvasTexture (warm skin shading,
 * natural brows, almond smiling eyes, confident smile, groomed beard & hairline fade).
 */
function makeCustomFaceTexture() {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext("2d");

  // Warm South-Asian matte skin base aligned to linear skinCol
  ctx.fillStyle = "#a97759";
  ctx.fillRect(0, 0, 512, 512);

  // Soft 3D cheekbone + forehead warmth gradient
  const glow = ctx.createRadialGradient(256, 232, 24, 256, 248, 245);
  glow.addColorStop(0, "rgba(222, 174, 140, 0.32)");
  glow.addColorStop(0.62, "rgba(169, 119, 89, 0.0)");
  glow.addColorStop(1, "rgba(82, 52, 36, 0.24)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, 512, 512);

  // Soft upper forehead hairline blend (y = 1.698..1.74 -> cy = 0..76)
  const hairGrad = ctx.createLinearGradient(0, 8, 0, 68);
  hairGrad.addColorStop(0, "rgba(18, 19, 22, 0.96)");
  hairGrad.addColorStop(0.6, "rgba(22, 20, 21, 0.45)");
  hairGrad.addColorStop(1, "rgba(22, 20, 21, 0)");
  ctx.fillStyle = hairGrad;
  ctx.fillRect(0, 0, 512, 72);

  // Clean nose bridge highlight + warm subtle nostril shadow (cy = 228..304)
  ctx.fillStyle = "rgba(224, 178, 146, 0.25)";
  ctx.beginPath();
  ctx.ellipse(256, 254, 11, 44, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "rgba(110, 66, 46, 0.20)";
  ctx.beginPath();
  ctx.ellipse(256, 304, 24, 10, 0, 0, Math.PI * 2);
  ctx.fill();

  // Groomed natural jawline beard with soft skin-to-beard transition (no harsh black box)
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(14, 232);
  ctx.lineTo(42, 256);
  ctx.quadraticCurveTo(68, 344, 146, 376);
  ctx.quadraticCurveTo(200, 396, 256, 394);
  ctx.quadraticCurveTo(312, 396, 366, 376);
  ctx.quadraticCurveTo(444, 344, 470, 256);
  ctx.lineTo(498, 232);
  ctx.lineTo(508, 512);
  ctx.lineTo(4, 512);
  ctx.closePath();
  ctx.filter = "blur(9px)";
  const beardGrad = ctx.createLinearGradient(0, 336, 0, 505);
  beardGrad.addColorStop(0, "rgba(44, 34, 30, 0.54)");
  beardGrad.addColorStop(0.28, "rgba(25, 20, 19, 0.88)");
  beardGrad.addColorStop(1, "rgba(16, 14, 15, 0.96)");
  ctx.fillStyle = beardGrad;
  ctx.fill();
  ctx.restore();

  // Neat moustache tapering cleanly above smile corners
  ctx.save();
  ctx.filter = "blur(2px)";
  ctx.fillStyle = "rgba(30, 24, 22, 0.92)";
  ctx.beginPath();
  ctx.moveTo(194, 352);
  ctx.quadraticCurveTo(226, 336, 256, 342);
  ctx.quadraticCurveTo(286, 336, 318, 352);
  ctx.quadraticCurveTo(286, 349, 256, 350);
  ctx.quadraticCurveTo(226, 349, 194, 352);
  ctx.fill();
  ctx.restore();

  // Natural warm closed smile (soft lip curve + subtle lower-lip highlight — reads warmly at any camera distance)
  ctx.fillStyle = "#83483b";
  ctx.beginPath();
  ctx.moveTo(198, 353);
  ctx.quadraticCurveTo(256, 368, 314, 353);
  ctx.quadraticCurveTo(256, 381, 198, 353);
  ctx.fill();

  ctx.fillStyle = "#aa6a59";
  ctx.beginPath();
  ctx.moveTo(212, 361);
  ctx.quadraticCurveTo(256, 376, 300, 361);
  ctx.quadraticCurveTo(256, 370, 212, 361);
  ctx.fill();

  ctx.strokeStyle = "#5c2f26";
  ctx.lineWidth = 3.2;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(198, 353);
  ctx.quadraticCurveTo(256, 369, 314, 353);
  ctx.stroke();

  // Friendly sculpted brows & expressive Pixar-style eyes (soft dark-espresso iris, zero harsh dots)
  [-1, 1].forEach((side) => {
    const ex = 256 + side * 100;
    const ey = 216;

    ctx.strokeStyle = "#1d1614";
    ctx.lineCap = "round";
    ctx.lineWidth = 11;
    ctx.beginPath();
    ctx.moveTo(ex - side * 42, 152);
    ctx.quadraticCurveTo(ex + side * 4, 137, ex + side * 44, 150);
    ctx.stroke();

    ctx.fillStyle = "rgba(86, 50, 34, 0.20)";
    ctx.beginPath();
    ctx.ellipse(ex, ey - 2, 30, 14, side * -0.03, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#e3dbd2";
    ctx.beginPath();
    ctx.ellipse(ex, ey, 26, 12.5, side * -0.02, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#2d1a11";
    ctx.beginPath();
    ctx.arc(ex, ey + 0.5, 13, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#0e0b0c";
    ctx.beginPath();
    ctx.arc(ex, ey + 0.5, 6.2, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "rgba(255, 255, 255, 0.92)";
    ctx.beginPath();
    ctx.arc(ex - 4.2, ey - 3.6, 2.7, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = "#18110e";
    ctx.lineWidth = 3.8;
    ctx.beginPath();
    ctx.moveTo(ex - 26, ey - 1);
    ctx.quadraticCurveTo(ex, ey - 14, ex + 26, ey - 1);
    ctx.stroke();
  });

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

/**
 * Adds a subtle view-dependent dual-tone Fresnel rim highlight (#39FF14 subtle edge + #F5A623 warm fill)
 * onto dark PBR materials without altering underlying skinning or clothing textures.
 * When `avatarDetailing` is enabled, also injects clean linear-space multi-zone PBR material
 * separation (matte dark sneakers + #39FF14 heel accents, slate cargo joggers with cuffs &
 * symmetrical back pockets, matte charcoal techwear hoodie + #39FF14 raglan seam piping,
 * exposed hands/neck skin, planar face portrait texture, and matte hair).
 */
function applyStylizedRimShader(material, options = {}) {
  const leftRim = new THREE.Color(options.leftRim || "#39FF14");
  const rightRim = new THREE.Color(options.rightRim || "#F5A623");
  const strength = options.strength ?? 0.18;
  const power = options.power ?? 3.2;
  const avatarDetailing = Boolean(options.avatarDetailing);
  const faceTex = options.faceTex || null;

  material.customProgramCacheKey = () =>
    `cyber_rim_${avatarDetailing ? "det2_" : ""}${leftRim.getHexString()}_${rightRim.getHexString()}_${strength}`;
  material.userData.rimUniforms = {
    uRimLeft: { value: leftRim },
    uRimRight: { value: rightRim },
    uRimStrength: { value: strength },
    uRimPower: { value: power },
    uFaceTex: { value: faceTex },
  };
  material.onBeforeCompile = (shader) => {
    shader.uniforms.uRimLeft = material.userData.rimUniforms.uRimLeft;
    shader.uniforms.uRimRight = material.userData.rimUniforms.uRimRight;
    shader.uniforms.uRimStrength = material.userData.rimUniforms.uRimStrength;
    shader.uniforms.uRimPower = material.userData.rimUniforms.uRimPower;
    if (faceTex) {
      shader.uniforms.uFaceTex = material.userData.rimUniforms.uFaceTex;
    }

    if (avatarDetailing) {
      shader.vertexShader = shader.vertexShader
        .replace(
          "#include <common>",
          /* glsl */ `
          #include <common>
          varying vec3 vAvatarLocalPos;
          `
        )
        .replace(
          "#include <begin_vertex>",
          /* glsl */ `
          #include <begin_vertex>
          vAvatarLocalPos = position;
          `
        );
    }

    shader.fragmentShader = shader.fragmentShader
      .replace(
        "#include <common>",
        /* glsl */ `
        #include <common>
        uniform vec3 uRimLeft;
        uniform vec3 uRimRight;
        uniform float uRimStrength;
        uniform float uRimPower;
        ${avatarDetailing ? "uniform sampler2D uFaceTex;\nvarying vec3 vAvatarLocalPos;" : ""}
        `
      );

    if (avatarDetailing) {
      shader.fragmentShader = shader.fragmentShader
        .replace(
          "#include <map_fragment>",
          /* glsl */ `
          #include <map_fragment>
          vec3 ap = vAvatarLocalPos;
          float ay = ap.y;

          // Clean linear-space matte PBR zones (#1C2127-#252B33 charcoal hoodie, slate cargo joggers, matte dark sneakers)
          vec3 shoeSoleCol = vec3(0.011, 0.013, 0.017);
          vec3 sneakerCol  = vec3(0.007, 0.009, 0.013);
          vec3 cargoCol    = vec3(0.012, 0.016, 0.022);
          vec3 cuffCol     = vec3(0.009, 0.012, 0.017);
          vec3 hoodieCol   = vec3(0.016, 0.020, 0.027);
          vec3 hoodTrimCol = vec3(0.013, 0.017, 0.023);
          vec3 skinCol     = vec3(0.35, 0.175, 0.100);
          vec3 hairCol     = vec3(0.009, 0.010, 0.013);

          // Zones by height (bottom -> top)
          float isUpperShoe = smoothstep(0.026, 0.036, ay);
          float isAnkleCuff = smoothstep(0.125, 0.140, ay) * (1.0 - smoothstep(0.165, 0.185, ay));
          float isPants     = smoothstep(0.125, 0.145, ay);
          float isWaistHem  = smoothstep(0.835, 0.855, ay) * (1.0 - smoothstep(0.885, 0.905, ay));
          float isHoodie    = smoothstep(0.845, 0.865, ay);
          float axHead      = abs(ap.x);

          // Projected front-face CanvasTexture + full natural temple hair coverage above ears (no bald fade band)
          float isNeckMask  = smoothstep(1.44, 1.47, ay) * (1.0 - smoothstep(1.56, 1.59, ay)) * (1.0 - smoothstep(0.048, 0.066, length(ap.xz)));
          float hairlineY   = 1.698 + smoothstep(0.02, 0.085, axHead) * 0.010;
          float isFrontFace = smoothstep(-0.004, 0.022, ap.z) * smoothstep(1.482, 1.505, ay) * (1.0 - smoothstep(hairlineY, hairlineY + 0.022, ay)) * (1.0 - smoothstep(0.104, 0.124, axHead));
          float isEars      = smoothstep(1.560, 1.576, ay) * (1.0 - smoothstep(1.638, 1.652, ay)) * smoothstep(0.102, 0.115, axHead) * smoothstep(-0.040, -0.010, ap.z) * (1.0 - smoothstep(0.028, 0.048, ap.z));
          float isHairTop   = smoothstep(hairlineY - 0.006, hairlineY + 0.018, ay);
          float isHairSide  = smoothstep(1.638, 1.664, ay) * smoothstep(0.046, 0.014, ap.z) * smoothstep(0.088, 0.108, axHead);
          float isHairBack  = smoothstep(1.560, 1.595, ay) * smoothstep(0.028, -0.010, ap.z) * (1.0 - isEars);
          float isHair      = clamp(max(isHairTop, max(isHairSide, isHairBack)), 0.0, 1.0) * (1.0 - isFrontFace * 0.85);

          vec2 faceUv = vec2(clamp((ap.x + 0.118) / 0.236, 0.0, 1.0), clamp((ay - 1.46) / 0.28, 0.0, 1.0));
          vec3 faceTexCol = texture2D(uFaceTex, faceUv).rgb;

          // Dropped rounded hood & dark ribbed cuffs (zero UV bleed)
          float isDroppedHood = smoothstep(1.36, 1.41, ay) * (1.0 - smoothstep(1.535, 1.565, ay)) * smoothstep(0.03, -0.05, ap.z);
          isNeckMask *= (1.0 - isDroppedHood);
          float isHand = smoothstep(0.39, 0.425, axHead) * (1.0 - smoothstep(0.91, 0.96, ay)) * smoothstep(0.70, 0.74, ay);
          float isSleeveCuff = smoothstep(0.34, 0.37, axHead) * (1.0 - smoothstep(0.385, 0.41, axHead)) * (1.0 - smoothstep(0.95, 1.02, ay));

          vec3 zoneCol = mix(shoeSoleCol, sneakerCol, isUpperShoe);
          zoneCol = mix(zoneCol, cargoCol, isPants);
          zoneCol = mix(zoneCol, hoodieCol, isHoodie);
          zoneCol = mix(zoneCol, cuffCol, clamp(isAnkleCuff + isWaistHem + isSleeveCuff, 0.0, 1.0));
          zoneCol = mix(zoneCol, hoodTrimCol, isDroppedHood * 0.78);
          zoneCol = mix(zoneCol, hairCol, isHair);
          zoneCol = mix(zoneCol, skinCol, clamp(isNeckMask + isEars + isHand, 0.0, 1.0));
          zoneCol = mix(zoneCol, faceTexCol, isFrontFace);

          // Symmetrical back seat pockets (L & R stitched rectangular outlines) + cargo thigh pocket flaps
          float axP = abs(ap.x);
          float cargoPocketEdge = smoothstep(0.012, 0.0, abs(ay - 0.61)) * smoothstep(0.145, 0.175, axP);
          float seatH = (smoothstep(0.007, 0.0, abs(ay - 0.785)) + smoothstep(0.007, 0.0, abs(ay - 0.695)))
            * smoothstep(0.030, 0.042, axP) * (1.0 - smoothstep(0.132, 0.144, axP));
          float seatV = (smoothstep(0.007, 0.0, abs(axP - 0.038)) + smoothstep(0.007, 0.0, abs(axP - 0.136)))
            * smoothstep(0.688, 0.700, ay) * (1.0 - smoothstep(0.778, 0.790, ay));
          float seatFill = smoothstep(0.036, 0.042, axP) * (1.0 - smoothstep(0.132, 0.138, axP))
            * smoothstep(0.694, 0.702, ay) * (1.0 - smoothstep(0.780, 0.788, ay));
          float backMask = smoothstep(-0.01, -0.04, ap.z);
          zoneCol *= (1.0 - clamp(cargoPocketEdge * 0.34 + (clamp(seatH + seatV, 0.0, 1.0) * 0.42 + seatFill * 0.14) * backMask, 0.0, 0.55));

          diffuseColor.rgb = zoneCol;
          `
        )
        .replace(
          "#include <roughnessmap_fragment>",
          /* glsl */ `
          #include <roughnessmap_fragment>
          float ayR = vAvatarLocalPos.y;
          float azR = vAvatarLocalPos.z;
          float rVal = mix(0.84, 0.72, smoothstep(0.028, 0.038, ayR));
          rVal = mix(rVal, 0.82, smoothstep(0.125, 0.145, ayR));
          rVal = mix(rVal, 0.78, smoothstep(0.845, 0.865, ayR));
          float faceRoughMask = smoothstep(1.46, 1.50, ayR) * (1.0 - smoothstep(1.70, 1.73, ayR)) * smoothstep(0.01, 0.04, azR);
          rVal = mix(rVal, 0.82, smoothstep(1.565, 1.600, ayR));
          rVal = mix(rVal, 0.68, faceRoughMask);
          roughnessFactor = rVal;
          `
        )
        .replace(
          "#include <emissivemap_fragment>",
          /* glsl */ `
          #include <emissivemap_fragment>
          vec3 ep = vAvatarLocalPos;
          float ax = abs(ep.x);
          // Continuous raglan shoulder & outer sleeve clean #39FF14 piping (zero cyan/blue streaks)
          float upperRaglan = 1.335 + (ax - 0.10) * 0.45;
          float sleeveSeam = 1.3755 - (ax - 0.19) * 1.48;
          float armCurve = mix(upperRaglan, sleeveSeam, smoothstep(0.18, 0.20, ax));
          float sleevePiping = smoothstep(0.0085, 0.002, abs(ep.y - armCurve))
            * smoothstep(0.105, 0.130, ax)
            * (1.0 - smoothstep(0.39, 0.42, ax))
            * smoothstep(0.07, -0.02, ep.z);

          // Symmetrical subtle neon-green (#39FF14) vertical heel accent centered on both sneaker heels
          float heelTab = smoothstep(0.015, 0.004, abs(ax - 0.143))
            * smoothstep(0.042, 0.052, ep.y)
            * (1.0 - smoothstep(0.102, 0.114, ep.y))
            * smoothstep(-0.08, -0.115, ep.z);

          vec3 seamCol = vec3(0.042, 1.0, 0.006);
          float frontFaceWarmFill = smoothstep(-0.005, 0.025, ep.z)
            * smoothstep(1.49, 1.52, ep.y)
            * (1.0 - smoothstep(1.70, 1.72, ep.y))
            * (1.0 - smoothstep(0.105, 0.128, ax));
          totalEmissiveRadiance += seamCol * (sleevePiping * 0.44 + heelTab * 0.58)
            + diffuseColor.rgb * (frontFaceWarmFill * 0.24);
          `
        );
    }

    shader.fragmentShader = shader.fragmentShader
      .replace(
        "#include <dithering_fragment>",
        /* glsl */ `
        vec3 rimViewDir = normalize(vViewPosition);
        vec3 rimNormal = normalize(normal);
        float fresnel = pow(1.0 - clamp(abs(dot(rimNormal, rimViewDir)), 0.0, 1.0), uRimPower);
        float sideMix = smoothstep(-0.35, 0.35, rimNormal.x);
        vec3 rimCol = mix(uRimLeft, uRimRight, sideMix);
        float topBias = smoothstep(-0.6, 0.75, rimNormal.y);
        gl_FragColor.rgb += rimCol * fresnel * uRimStrength * mix(0.45, 1.1, topBias);
        #include <dithering_fragment>
        `
      );
  };
  material.needsUpdate = true;
  return material;
}

/**
 * Removes forward horizontal root-motion from Ready Player Me / Mixamo Hips.position tracks
 * so the character strides cleanly in-place while scroll controls forward world Z movement.
 */
function stripHorizontalRootMotion(clip) {
  if (!clip) return clip;
  const cloned = clip.clone();
  cloned.tracks.forEach((track) => {
    if (track.name.endsWith("Hips.position")) {
      const vals = track.values;
      if (vals.length >= 3) {
        const baseX = vals[0];
        const baseZ = vals[2];
        for (let i = 0; i < vals.length; i += 3) {
          vals[i] = baseX;
          vals[i + 2] = baseZ;
        }
      }
    }
  });
  return cloned;
}

/**
 * Rigged Ready Player Me adult male avatar wearing styled dark charcoal professional
 * attire, minimalist headwear, and a side laptop messenger bag, driven by masculine
 * M_Standing_Idle_001 <-> M_Walk_001 skeletal animations.
 */
export class DevOpsCharacter {
  constructor(trackFn, options = {}) {
    this.track = trackFn || ((r) => r);
    this.useCustom = Boolean(options.useCustom);
    this.modelUrl = options.modelUrl || (this.useCustom ? "models/harshal-custom.glb" : "models/rpm-male.glb");
    this.walkUrl = this.useCustom ? null : (options.walkUrl || "models/rpm-walk.glb");
    this.idleUrl = this.useCustom ? null : (options.idleUrl || "models/rpm-idle.glb");

    this.root = new THREE.Group();
    this.root.name = "HarshalDevOpsAvatar";

    this.prevZ = 0;
    this.walkWeight = 0;
    this.isLoaded = false;
    this.mixer = null;
    this.idleAction = null;
    this.walkAction = null;
    this.modelGroup = null;
    this.laptopGroup = null;
    this.armBones = null;
    this.customRig = null;
    this.customWalkPhase = 0.65;
    this.customWalkWeight = 0;
    this.inspectTargetYaw = 0;
    this.inspectYaw = 0;
    this.isDraggingInspect = false;

    this._vA = new THREE.Vector3();
    this._vB = new THREE.Vector3();
    this._vC = new THREE.Vector3();
    this._qA = new THREE.Quaternion();
    this._qB = new THREE.Quaternion();
    this._m4 = new THREE.Matrix4();

    this.loadRiggedModel();
  }

  async loadRiggedModel() {
    const dracoLoader = new DRACOLoader();
    dracoLoader.setDecoderPath("https://www.gstatic.com/draco/versioned/decoders/1.5.7/");

    const loader = new GLTFLoader()
      .setDRACOLoader(dracoLoader)
      .setMeshoptDecoder(MeshoptDecoder);

    try {
      const [avatarGltf, walkGltf, idleGltf] = await Promise.all([
        loader.loadAsync(this.modelUrl),
        this.walkUrl ? loader.loadAsync(this.walkUrl) : Promise.resolve(null),
        this.idleUrl ? loader.loadAsync(this.idleUrl) : Promise.resolve(null),
      ]);

      const model = avatarGltf.scene;

      if (this.useCustom) {
        let sourceMesh = null;
        model.traverse((obj) => {
          if (obj.isMesh && !sourceMesh) sourceMesh = obj;
        });

        if (sourceMesh) {
          const faceTex = this.track(makeCustomFaceTexture());
          const customMat = this.track(
            applyStylizedRimShader(
              new THREE.MeshPhysicalMaterial({
                color: new THREE.Color("#ffffff"),
                roughness: 0.78,
                metalness: 0.05,
                sheen: 0.14,
                sheenColor: new THREE.Color("#2b3340"),
              }),
              {
                leftRim: "#39FF14",
                rightRim: "#F5A623",
                strength: 0.18,
                power: 3.3,
                avatarDetailing: true,
                faceTex,
              }
            )
          );

          this.customRimUniforms = customMat.userData.rimUniforms;

          const { skinned, bones } = convertCustomMeshToSkinned(sourceMesh, sourceMesh.material?.map ? sourceMesh.material : customMat);
          skinned.castShadow = true;
          skinned.receiveShadow = true;
          this.track(skinned.geometry);

          const rigRoot = new THREE.Group();
          rigRoot.rotation.y = Math.PI; // face away from camera down -Z
          rigRoot.add(skinned);
          this.modelGroup = rigRoot;
          this.customRig = bones;
          this.root.add(rigRoot);

          // Mount beveled aluminum DevOps laptop + slim crossbody messenger sleeve + crisp 3D eyeglasses
          this.attachLaptopToCustomSpine(bones.spine);
          this.attachSidebagToCustomHips(bones.hips, bones.spine);
          this.attachEyeglassesToCustomSpine(bones.spine);
          this.isLoaded = true;
          dracoLoader.dispose();
          return;
        }
      }

      // Ready Player Me faces +Z by default; rotate PI so character walks away down -Z
      model.rotation.y = Math.PI;
      model.updateMatrixWorld(true);

      const box = new THREE.Box3().setFromObject(model);
      const size = new THREE.Vector3();
      box.getSize(size);
      const targetHeight = 1.80;
      const scaleFactor = size.y > 0 ? targetHeight / size.y : 1;
      model.scale.setScalar(scaleFactor);

      model.updateMatrixWorld(true);
      const groundedBox = new THREE.Box3().setFromObject(model);
      model.position.y -= groundedBox.min.y;

      // Style outfit materials cleanly for a professional dark techwear aesthetic while preserving skin/beard/textures
      model.traverse((obj) => {
        if (!obj.isMesh) return;
        obj.castShadow = true;
        obj.receiveShadow = true;
        obj.frustumCulled = false;

        const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
        mats.forEach((mat) => {
          if (!mat) return;
          this.track(mat);
          const name = (mat.name || "").toLowerCase();

          if (this.useCustom && !mat.map) {
            // Untextured Hunyuan3D clay mesh fallback -> dark charcoal + green/cyan rim
            mat.color.set("#1C2128");
            mat.roughness = 0.62;
            mat.metalness = 0.14;
            applyStylizedRimShader(mat, { strength: 0.6, power: 2.5 });
          } else if (name.includes("outfit_top")) {
            // Matte charcoal techwear jacket/hoodie tint over texture detail
            mat.color.set("#36414F");
            mat.roughness = 0.78;
            mat.metalness = 0.08;
            applyStylizedRimShader(mat, { strength: 0.48, power: 2.7 });
          } else if (name.includes("outfit_bottom")) {
            // Dark tactical trousers
            mat.color.set("#28303B");
            mat.roughness = 0.84;
            mat.metalness = 0.05;
            applyStylizedRimShader(mat, { strength: 0.40, power: 2.9 });
          } else if (name.includes("footwear")) {
            // Matte black boots
            mat.color.set("#191E26");
            mat.roughness = 0.48;
            mat.metalness = 0.18;
            applyStylizedRimShader(mat, { strength: 0.52, power: 2.5 });
          } else if (name.includes("headwear")) {
            // Dark cap / headwear
            mat.color.set("#202630");
            mat.roughness = 0.74;
            applyStylizedRimShader(mat, { strength: 0.45, power: 2.8 });
          } else if (name.includes("skin") || name.includes("body") || name.includes("beard")) {
            mat.roughness = Math.max(mat.roughness ?? 0.7, 0.68);
            applyStylizedRimShader(mat, { strength: 0.22, power: 3.4 });
          }
        });
      });

      this.modelGroup = model;
      this.root.add(model);

      // Attach tailored dark ballistic-nylon side laptop bag + crossbody strap only when not baked into mesh
      if (!this.useCustom) {
        this.attachLaptopBag(model);
        this.setupLaptopAndHands(model);
      }

      // Wire skeletal AnimationMixer with idle & walk clips
      const allClips = [
        ...(avatarGltf.animations || []),
        ...(idleGltf?.animations || []),
        ...(walkGltf?.animations || []),
      ];

      if (allClips.length > 0) {
        this.mixer = new THREE.AnimationMixer(model);

        const idleClip = stripHorizontalRootMotion(idleGltf?.animations?.[0] || avatarGltf.animations?.[0]);
        const walkClip = stripHorizontalRootMotion(walkGltf?.animations?.[0] || avatarGltf.animations?.[1] || avatarGltf.animations?.[0]);

        if (idleClip) {
          this.idleAction = this.mixer.clipAction(idleClip);
          this.idleAction.play();
          this.idleAction.setEffectiveWeight(1);
        }
        if (walkClip && walkClip !== idleClip) {
          this.walkAction = this.mixer.clipAction(walkClip);
          this.walkAction.play();
          this.walkAction.setEffectiveWeight(0);
        }
      }

      this.isLoaded = true;
      dracoLoader.dispose();
    } catch (err) {
      console.error("Failed to load Ready Player Me male GLB:", err);
      dracoLoader.dispose();
    }
  }

  attachLaptopBag(model) {
    const hips = model.getObjectByName("Hips");
    const spine = model.getObjectByName("Spine2") || model.getObjectByName("Spine1") || hips;

    const bagMat = this.track(
      applyStylizedRimShader(
        new THREE.MeshPhysicalMaterial({
          color: new THREE.Color("#141920"),
          roughness: 0.58,
          metalness: 0.20,
          clearcoat: 0.14,
        }),
        { strength: 0.52, power: 2.6 }
      )
    );
    const trimMat = this.track(
      new THREE.MeshStandardMaterial({
        color: new THREE.Color("#232B36"),
        roughness: 0.42,
        metalness: 0.34,
      })
    );
    const claspMat = this.track(
      new THREE.MeshStandardMaterial({
        color: new THREE.Color("#00E5FF"),
        emissive: new THREE.Color("#00E5FF"),
        emissiveIntensity: 0.95,
        roughness: 0.25,
        metalness: 0.6,
      })
    );

    const bagGroup = new THREE.Group();
    bagGroup.name = "SideLaptopBag";

    const mainBody = new THREE.Mesh(this.track(new THREE.BoxGeometry(0.068, 0.25, 0.35)), bagMat);
    mainBody.castShadow = true;
    bagGroup.add(mainBody);

    const flap = new THREE.Mesh(this.track(new THREE.BoxGeometry(0.076, 0.145, 0.356)), trimMat);
    flap.position.set(0.004, 0.055, 0);
    bagGroup.add(flap);

    [-0.145, 0.145].forEach((zOff) => {
      const anchor = new THREE.Mesh(this.track(new THREE.BoxGeometry(0.028, 0.028, 0.022)), trimMat);
      anchor.position.set(0, 0.135, zOff);
      bagGroup.add(anchor);
    });

    [-0.09, 0.09].forEach((zOff) => {
      const buckle = new THREE.Mesh(this.track(new THREE.BoxGeometry(0.014, 0.04, 0.02)), trimMat);
      buckle.position.set(0.042, -0.018, zOff);
      bagGroup.add(buckle);
    });

    const ledTag = new THREE.Mesh(this.track(new THREE.BoxGeometry(0.010, 0.008, 0.036)), claspMat);
    ledTag.position.set(0.041, 0.095, -0.095);
    bagGroup.add(ledTag);

    if (hips && spine) {
      model.updateMatrixWorld(true);
      const hipsInv = new THREE.Matrix4().copy(hips.matrixWorld).invert();
      const targetWorldPos = new THREE.Vector3(0.195, 0.82, 0.085);
      bagGroup.position.copy(targetWorldPos.applyMatrix4(hipsInv));

      const worldScale = new THREE.Vector3();
      hips.getWorldScale(worldScale);
      if (worldScale.x > 0) {
        bagGroup.scale.set(1 / worldScale.x, 1 / worldScale.y, 1 / worldScale.z);
      }

      const hipsQuat = new THREE.Quaternion();
      hips.getWorldQuaternion(hipsQuat);
      bagGroup.quaternion.copy(hipsQuat).invert();
      bagGroup.rotateZ(-0.11);
      bagGroup.rotateY(0.16);
      hips.add(bagGroup);

      // Flush contoured crossbody strap looping cleanly OUTSIDE coat over top of left shoulder
      const strapPtsWorld = [
        new THREE.Vector3(0.185, 0.94, 0.21),
        new THREE.Vector3(0.08, 1.12, 0.195),
        new THREE.Vector3(-0.06, 1.32, 0.195),
        new THREE.Vector3(-0.14, 1.515, 0.05),
        new THREE.Vector3(-0.135, 1.505, -0.09),
        new THREE.Vector3(-0.01, 1.24, -0.185),
        new THREE.Vector3(0.16, 1.02, -0.12),
        new THREE.Vector3(0.185, 0.94, -0.05),
      ];
      const spineInv = new THREE.Matrix4().copy(spine.matrixWorld).invert();
      const strapLocalPts = strapPtsWorld.map((pt) => pt.clone().applyMatrix4(spineInv));
      const strapCurve = new THREE.CatmullRomCurve3(strapLocalPts);
      const strapGeo = this.track(
        new THREE.TubeGeometry(strapCurve, 36, 0.0095 / (worldScale.x || 1), 8, false)
      );
      const strapMesh = new THREE.Mesh(strapGeo, trimMat);
      spine.add(strapMesh);
    } else {
      bagGroup.position.set(0.195, 0.82, 0.085);
      this.root.add(bagGroup);
    }
  }

  /**
   * Builds a sleek open dark-aluminum DevOps laptop with glowing #ccff00 terminal screen
   * and caches arm/forearm/hand bone references for post-mixer 2-bone aiming.
   */
  setupLaptopAndHands(model) {
    const spine = model.getObjectByName("Spine2") || model.getObjectByName("Spine1");
    const leftArm = model.getObjectByName("LeftArm");
    const leftForeArm = model.getObjectByName("LeftForeArm");
    const leftHand = model.getObjectByName("LeftHand");
    const rightArm = model.getObjectByName("RightArm");
    const rightForeArm = model.getObjectByName("RightForeArm");
    const rightHand = model.getObjectByName("RightHand");
    const head = model.getObjectByName("Head");

    if (!spine || !leftArm || !leftForeArm || !leftHand || !rightArm || !rightForeArm || !rightHand) {
      return;
    }

    this.armBones = {
      spine,
      head,
      leftArm,
      leftForeArm,
      leftHand,
      rightArm,
      rightForeArm,
      rightHand,
    };

    // Build crisp 3D open laptop mounted relative to Spine2 so it stays steady in front of torso
    const laptopGroup = new THREE.Group();
    laptopGroup.name = "DevOpsWorkstationLaptop";

    const chassisMat = this.track(
      applyStylizedRimShader(
        new THREE.MeshStandardMaterial({
          color: new THREE.Color("#1A2029"),
          roughness: 0.28,
          metalness: 0.85,
        }),
        { strength: 0.55, power: 2.4 }
      )
    );
    const keyboardMat = this.track(
      new THREE.MeshStandardMaterial({
        color: new THREE.Color("#0B0F14"),
        roughness: 0.65,
        metalness: 0.2,
      })
    );

    // Canvas-generated high-contrast cyber terminal screen texture (#ccff00 + #00E5FF)
    const texCanvas = document.createElement("canvas");
    texCanvas.width = 512;
    texCanvas.height = 320;
    const ctx = texCanvas.getContext("2d");
    if (ctx) {
      ctx.fillStyle = "#060a0e";
      ctx.fillRect(0, 0, 512, 320);
      ctx.strokeStyle = "rgba(0, 229, 255, 0.35)";
      ctx.lineWidth = 3;
      ctx.strokeRect(8, 8, 496, 304);

      const lines = [
        { text: "$ kubectl get pods -A --watch", color: "#ccff00" },
        { text: "READY  STATUS   NAMESPACE   DEPLOY", color: "#64748b" },
        { text: "3/3    Running  dso-prod    api-v2", color: "#00ff9d" },
        { text: "5/5    Running  infra       gateway", color: "#00ff9d" },
        { text: "$ terraform apply -auto-approve", color: "#ccff00" },
        { text: "Apply complete! 17 scanners OK.", color: "#00E5FF" },
      ];
      ctx.font = "bold 20px monospace";
      lines.forEach((l, idx) => {
        ctx.fillStyle = l.color;
        ctx.fillText(l.text, 24, 52 + idx * 42);
      });
    }
    const screenTex = this.track(new THREE.CanvasTexture(texCanvas));
    screenTex.colorSpace = THREE.SRGBColorSpace;

    const screenMat = this.track(
      new THREE.MeshStandardMaterial({
        map: screenTex,
        emissiveMap: screenTex,
        emissive: new THREE.Color("#ffffff"),
        emissiveIntensity: 1.45,
        roughness: 0.15,
        metalness: 0.1,
      })
    );

    // Laptop base deck (tilted slightly toward torso for comfortable standing typing)
    const baseDeck = new THREE.Mesh(this.track(new THREE.BoxGeometry(0.32, 0.012, 0.22)), chassisMat);
    baseDeck.castShadow = true;
    laptopGroup.add(baseDeck);

    const keybed = new THREE.Mesh(this.track(new THREE.BoxGeometry(0.28, 0.004, 0.11)), keyboardMat);
    keybed.position.set(0, 0.008, -0.032);
    laptopGroup.add(keybed);

    const trackpad = new THREE.Mesh(this.track(new THREE.BoxGeometry(0.095, 0.003, 0.058)), keyboardMat);
    trackpad.position.set(0, 0.008, 0.064);
    laptopGroup.add(trackpad);

    // Hinged display lid (~112 deg open facing character)
    const lidPivot = new THREE.Group();
    lidPivot.position.set(0, 0.006, -0.108);
    lidPivot.rotation.x = -0.36;
    laptopGroup.add(lidPivot);

    const lidShell = new THREE.Mesh(this.track(new THREE.BoxGeometry(0.32, 0.21, 0.009)), chassisMat);
    lidShell.position.set(0, 0.105, -0.005);
    lidShell.castShadow = true;
    lidPivot.add(lidShell);

    const displayFace = new THREE.Mesh(this.track(new THREE.PlaneGeometry(0.30, 0.19)), screenMat);
    displayFace.position.set(0, 0.105, 0.001);
    lidPivot.add(displayFace);

    // Subtle terminal glow onto chest & face
    const screenGlow = new THREE.PointLight("#00ff9d", 0.9, 1.4, 2);
    screenGlow.position.set(0, 0.14, 0.14);
    laptopGroup.add(screenGlow);

    // Position laptop cleanly in front of chest/left torso (world coordinates converted to Spine2 local)
    model.updateMatrixWorld(true);
    const spineInv = new THREE.Matrix4().copy(spine.matrixWorld).invert();
    const worldScale = new THREE.Vector3();
    spine.getWorldScale(worldScale);
    const invS = worldScale.x > 0 ? 1 / worldScale.x : 1;

    // Offset slightly right & up at chest-shoulder height so the glowing terminal screen & clicking hand read clearly in Rear 3/4 view
    const laptopWorldPos = new THREE.Vector3(0.16, 1.24, -0.28);
    laptopGroup.position.copy(laptopWorldPos.applyMatrix4(spineInv));
    laptopGroup.scale.setScalar(invS);

    const spineQuat = new THREE.Quaternion();
    spine.getWorldQuaternion(spineQuat);
    laptopGroup.quaternion.copy(spineQuat).invert();
    laptopGroup.rotateY(0.58);
    laptopGroup.rotateX(0.18);
    spine.add(laptopGroup);

    this.laptopGroup = laptopGroup;
  }

  /**
   * Builds slim seamless Wayfarer-style matte-acetate 3D eyeglasses via extruded frame shapes.
   */
  attachEyeglassesToCustomSpine(spineBone) {
    if (!spineBone) return;
    const g = new THREE.Group();
    g.name = "CustomEyeglasses";
    // spineBone is at y = 1.08; eye center is 1.624 -> local y = 0.544, resting flush at z = 0.163 over nose bridge
    g.position.set(0, 0.546, 0.166);

    const frameMat = this.track(
      new THREE.MeshStandardMaterial({
        color: new THREE.Color("#0e1116"),
        roughness: 0.28,
        metalness: 0.16,
      })
    );
    const lensMat = this.track(
      new THREE.MeshPhysicalMaterial({
        color: new THREE.Color("#d8eef8"),
        roughness: 0.06,
        metalness: 0.02,
        clearcoat: 0.95,
        transparent: true,
        opacity: 0.06,
      })
    );

    const roundedRect = (w, h, r) => {
      const s = new THREE.Shape();
      const hw = w * 0.5;
      const hh = h * 0.5;
      s.moveTo(-hw + r, hh);
      s.lineTo(hw - r, hh);
      s.quadraticCurveTo(hw, hh, hw, hh - r);
      s.lineTo(hw, -hh + r * 1.35);
      s.quadraticCurveTo(hw, -hh, hw - r * 1.35, -hh);
      s.lineTo(-hw + r * 1.35, -hh);
      s.quadraticCurveTo(-hw, -hh, -hw, -hh + r * 1.35);
      s.lineTo(-hw, hh - r);
      s.quadraticCurveTo(-hw, hh, -hw + r, hh);
      return s;
    };

    const innerW = 0.050;
    const innerH = 0.034;
    const border = 0.0038;
    const frameShape = roundedRect(innerW + border * 2, innerH + border * 2, 0.009);
    frameShape.holes.push(roundedRect(innerW, innerH, 0.007));
    const rimGeo = this.track(
      new THREE.ExtrudeGeometry(frameShape, {
        depth: 0.0036,
        bevelEnabled: true,
        bevelThickness: 0.0008,
        bevelSize: 0.0008,
        bevelSegments: 2,
      })
    );
    const lensGeo = this.track(new THREE.ShapeGeometry(roundedRect(innerW, innerH, 0.005)));

    [-1, 1].forEach((side) => {
      const cx = side * 0.046;
      const rim = new THREE.Mesh(rimGeo, frameMat);
      rim.position.set(cx, 0, -0.001);
      rim.rotation.y = side * -0.06;
      g.add(rim);

      const lens = new THREE.Mesh(lensGeo, lensMat);
      lens.position.set(cx, 0, 0.001);
      lens.rotation.y = side * -0.06;
      g.add(lens);

      const arm = new THREE.Mesh(
        this.track(new RoundedBoxGeometry(0.0032, 0.0038, 0.145, 2, 0.001)),
        frameMat
      );
      // Connect hinge flush to outer frame corner (z = 0, x = +/-0.074) and angle -/+0.15 so rear rests cleanly over ear
      const armPivot = new THREE.Group();
      armPivot.position.set(cx + side * (innerW * 0.5 + border - 0.001), 0.009, 0.0);
      armPivot.rotation.y = side * -0.15;
      arm.position.set(0, 0, -0.0725);
      armPivot.add(arm);
      g.add(armPivot);
    });

    const bridge = new THREE.Mesh(
      this.track(new RoundedBoxGeometry(0.022, 0.0042, 0.0042, 2, 0.001)),
      frameMat
    );
    bridge.position.set(0, 0.009, 0.002);
    g.add(bridge);

    spineBone.add(g);
  }

  /**
   * Builds and attaches the glowing cyber laptop in front of the auto-rigged custom character.
   */
  attachLaptopToCustomSpine(spineBone) {
    const laptopGroup = new THREE.Group();
    laptopGroup.name = "CustomDevOpsLaptop";

    const chassisMat = this.track(
      applyStylizedRimShader(
        new THREE.MeshStandardMaterial({
          color: new THREE.Color("#141921"),
          roughness: 0.42,
          metalness: 0.65,
        }),
        { leftRim: "#39FF14", rightRim: "#F5A623", strength: 0.22, power: 3.0 }
      )
    );
    const keyboardMat = this.track(
      new THREE.MeshStandardMaterial({
        color: new THREE.Color("#0B0F14"),
        roughness: 0.65,
        metalness: 0.2,
      })
    );

    const texCanvas = document.createElement("canvas");
    texCanvas.width = 512;
    texCanvas.height = 320;
    const ctx = texCanvas.getContext("2d");
    if (ctx) {
      ctx.fillStyle = "#060a0e";
      ctx.fillRect(0, 0, 512, 320);
      ctx.strokeStyle = "rgba(0, 229, 255, 0.45)";
      ctx.lineWidth = 4;
      ctx.strokeRect(8, 8, 496, 304);
      const lines = [
        { text: "$ kubectl get pods -A", color: "#ccff00" },
        { text: "3/3  Running  dso-prod", color: "#00ff9d" },
        { text: "$ terraform apply --yes", color: "#ccff00" },
        { text: "17 Scanners ACTIVE", color: "#00E5FF" },
      ];
      ctx.font = "bold 24px monospace";
      lines.forEach((l, idx) => {
        ctx.fillStyle = l.color;
        ctx.fillText(l.text, 24, 62 + idx * 62);
      });
    }
    const screenTex = this.track(new THREE.CanvasTexture(texCanvas));
    screenTex.colorSpace = THREE.SRGBColorSpace;
    screenTex.anisotropy = 8;
    const screenMat = this.track(
      new THREE.MeshStandardMaterial({
        color: new THREE.Color("#2b323d"),
        map: screenTex,
        emissiveMap: screenTex,
        emissive: new THREE.Color("#ffffff"),
        emissiveIntensity: 0.78,
        roughness: 0.76,
        metalness: 0.04,
      })
    );

    const baseDeck = new THREE.Mesh(
      this.track(new RoundedBoxGeometry(0.36, 0.014, 0.23, 2, 0.004)),
      chassisMat
    );
    baseDeck.castShadow = true;
    laptopGroup.add(baseDeck);

    const keybed = new THREE.Mesh(
      this.track(new RoundedBoxGeometry(0.31, 0.004, 0.118, 2, 0.002)),
      keyboardMat
    );
    keybed.position.set(0, 0.008, -0.026);
    laptopGroup.add(keybed);

    const trackpad = new THREE.Mesh(
      this.track(new RoundedBoxGeometry(0.095, 0.003, 0.058, 2, 0.001)),
      keyboardMat
    );
    trackpad.position.set(0, 0.008, 0.072);
    laptopGroup.add(trackpad);

    // Machined cylindrical hinge barrel
    const hinge = new THREE.Mesh(
      this.track(new THREE.CylinderGeometry(0.008, 0.008, 0.28, 12)).rotateZ(Math.PI / 2),
      chassisMat
    );
    hinge.position.set(0, 0.007, 0.111);
    laptopGroup.add(hinge);

    const lidPivot = new THREE.Group();
    lidPivot.position.set(0, 0.006, 0.111); // hinge on +Z side (away from chest in custom local space)
    lidPivot.rotation.x = 0.28;
    laptopGroup.add(lidPivot);

    const lidShell = new THREE.Mesh(
      this.track(new RoundedBoxGeometry(0.36, 0.23, 0.011, 2, 0.004)),
      chassisMat
    );
    lidShell.castShadow = true;
    lidShell.position.set(0, 0.115, 0.005);
    lidPivot.add(lidShell);

    const lidAccentMat = this.track(
      new THREE.MeshStandardMaterial({
        color: new THREE.Color("#39FF14"),
        emissive: new THREE.Color("#39FF14"),
        emissiveIntensity: 0.48,
        roughness: 0.35,
        metalness: 0.2,
      })
    );
    const lidBar = new THREE.Mesh(
      this.track(new RoundedBoxGeometry(0.056, 0.010, 0.004, 2, 0.002)),
      lidAccentMat
    );
    lidBar.position.set(0, 0.125, 0.011);
    lidPivot.add(lidBar);

    const displayFace = new THREE.Mesh(this.track(new THREE.PlaneGeometry(0.335, 0.205)), screenMat);
    displayFace.position.set(0, 0.115, -0.0015);
    displayFace.rotation.y = Math.PI; // screen faces back toward character & Rear 3/4 view!
    lidPivot.add(displayFace);

    const glow = new THREE.PointLight("#a7f3d0", 0.14, 0.85, 2);
    glow.position.set(0, 0.14, -0.14);
    laptopGroup.add(glow);

    // Held open squarely in front of torso so both hands hold & type while walking forward along -Z
    laptopGroup.position.set(0.0, 0.01, 0.305);
    laptopGroup.rotation.set(0.05, 0.0, 0.0);
    spineBone.add(laptopGroup);
    this.laptopGroup = laptopGroup;
  }

  /**
   * Builds a thin rectangular 3D webbing ribbon along a curve whose flat face hugs the curved back.
   */
  buildFlatStrapGeometry(curve, segments = 44, halfWidth = 0.018, halfThick = 0.004) {
    const positions = [];
    const normals = [];
    const indices = [];

    for (let i = 0; i <= segments; i++) {
      const u = i / segments;
      const pt = curve.getPointAt(u);
      const tan = curve.getTangentAt(u).normalize();
      const approxOut = new THREE.Vector3(
        pt.x * 0.4,
        Math.max(0.0, (pt.y - 0.25) * 4.5),
        Math.abs(pt.z) < 0.02 ? (pt.z >= 0 ? 0.04 : -0.04) : pt.z
      ).normalize();
      const side = new THREE.Vector3().crossVectors(tan, approxOut).normalize();
      const out = new THREE.Vector3().crossVectors(side, tan).normalize();

      const offsets = [
        [side.x * halfWidth + out.x * halfThick, side.y * halfWidth + out.y * halfThick, side.z * halfWidth + out.z * halfThick, out.x, out.y, out.z],
        [-side.x * halfWidth + out.x * halfThick, -side.y * halfWidth + out.y * halfThick, -side.z * halfWidth + out.z * halfThick, out.x, out.y, out.z],
        [-side.x * halfWidth - out.x * halfThick, -side.y * halfWidth - out.y * halfThick, -side.z * halfWidth - out.z * halfThick, -out.x, -out.y, -out.z],
        [side.x * halfWidth - out.x * halfThick, side.y * halfWidth - out.y * halfThick, side.z * halfWidth - out.z * halfThick, -out.x, -out.y, -out.z],
      ];

      for (const [ox, oy, oz, nx, ny, nz] of offsets) {
        positions.push(pt.x + ox, pt.y + oy, pt.z + oz);
        normals.push(nx, ny, nz);
      }
    }

    for (let i = 0; i < segments; i++) {
      const b = i * 4;
      const n = (i + 1) * 4;
      for (let f = 0; f < 4; f++) {
        const fNext = (f + 1) % 4;
        indices.push(b + f, b + fNext, n + fNext);
        indices.push(b + f, n + fNext, n + f);
      }
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
    geo.setAttribute("normal", new THREE.Float32BufferAttribute(normals, 3));
    geo.setIndex(indices);
    geo.computeVertexNormals();
    return this.track(geo);
  }

  /**
   * Builds and attaches the ballistic-nylon crossbody laptop messenger bag at Harshal's RIGHT
   * side-waist, wired by a continuous curved shoulder-to-bag strap & metal slider buckle across his back.
   */
  attachSidebagToCustomHips(hipsBone, spineBone) {
    const bagGroup = new THREE.Group();
    bagGroup.name = "CustomCrossbodyBag";

    const bagMat = this.track(
      new THREE.MeshStandardMaterial({
        color: new THREE.Color("#0b0e14"),
        roughness: 0.72,
        metalness: 0.14,
      })
    );
    const buckleMat = this.track(
      new THREE.MeshStandardMaterial({
        color: new THREE.Color("#64748b"),
        roughness: 0.34,
        metalness: 0.8,
      })
    );
    const tagMat = this.track(
      new THREE.MeshStandardMaterial({
        color: new THREE.Color("#39FF14"),
        emissive: new THREE.Color("#39FF14"),
        emissiveIntensity: 0.42,
        roughness: 0.4,
        metalness: 0.15,
      })
    );

    const mainBody = new THREE.Mesh(
      this.track(new RoundedBoxGeometry(0.066, 0.21, 0.26, 3, 0.022)),
      bagMat
    );
    mainBody.castShadow = true;
    bagGroup.add(mainBody);

    const frontFlap = new THREE.Mesh(
      this.track(new RoundedBoxGeometry(0.024, 0.145, 0.25, 3, 0.012)),
      bagMat
    );
    frontFlap.position.set(-0.03, 0.028, 0);
    bagGroup.add(frontFlap);

    const clasp = new THREE.Mesh(
      this.track(new RoundedBoxGeometry(0.016, 0.036, 0.05, 2, 0.006)),
      buckleMat
    );
    clasp.position.set(-0.04, -0.036, 0);
    bagGroup.add(clasp);

    // Brushed titanium D-rings on top rear & front edges where the continuous strap harness anchors
    const dRing = new THREE.Mesh(
      this.track(new THREE.TorusGeometry(0.018, 0.005, 8, 18)).rotateY(Math.PI / 2),
      buckleMat
    );
    dRing.position.set(0, 0.112, -0.01);
    bagGroup.add(dRing);

    const dRingFront = new THREE.Mesh(
      this.track(new THREE.TorusGeometry(0.018, 0.005, 8, 18)).rotateY(Math.PI / 2),
      buckleMat
    );
    dRingFront.position.set(0, 0.112, 0.075);
    bagGroup.add(dRingFront);

    const statusTag = new THREE.Mesh(
      this.track(new RoundedBoxGeometry(0.012, 0.012, 0.065, 2, 0.004)),
      tagMat
    );
    statusTag.position.set(-0.04, 0.062, -0.055);
    bagGroup.add(statusTag);

    // Symmetrical RIGHT side-waist placement (y_bottom >= 0.78 above hip joint for zero leg clipping)
    bagGroup.position.set(-0.205, 0.085, -0.055);
    bagGroup.rotation.set(0.05, 0.22, 0.10);
    hipsBone.add(bagGroup);

    // Continuous 360° flat 3.8cm tactical webbing strap hugging both front chest & back across left shoulder into right bag D-rings
    if (spineBone) {
      const strapMat = this.track(
        new THREE.MeshStandardMaterial({
          color: new THREE.Color("#10141B"),
          roughness: 0.68,
          metalness: 0.10,
        })
      );
      const backStrapCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0.128, 0.305, -0.025),
        new THREE.Vector3(0.118, 0.248, -0.162),
        new THREE.Vector3(0.060, 0.205, -0.186),
        new THREE.Vector3(0.015, 0.165, -0.190),
        new THREE.Vector3(-0.040, 0.090, -0.206),
        new THREE.Vector3(-0.100, 0.020, -0.206),
        new THREE.Vector3(-0.160, -0.045, -0.186),
        new THREE.Vector3(-0.205, -0.083, -0.065),
      ]);
      const backStrapGeo = this.buildFlatStrapGeometry(backStrapCurve, 44, 0.019, 0.0045);
      const backStrap = new THREE.Mesh(backStrapGeo, strapMat);
      backStrap.castShadow = true;
      spineBone.add(backStrap);

      const frontStrapCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0.128, 0.305, -0.025),
        new THREE.Vector3(0.120, 0.285, 0.075),
        new THREE.Vector3(0.058, 0.185, 0.166),
        new THREE.Vector3(-0.045, 0.060, 0.176),
        new THREE.Vector3(-0.145, -0.045, 0.132),
        new THREE.Vector3(-0.205, -0.083, 0.022),
      ]);
      const frontStrapGeo = this.buildFlatStrapGeometry(frontStrapCurve, 36, 0.019, 0.0045);
      const frontStrap = new THREE.Mesh(frontStrapGeo, strapMat);
      frontStrap.castShadow = true;
      spineBone.add(frontStrap);

      // Matte-titanium strap adjuster buckles flush over mid-back & front-chest flat webbing
      const sliderMat = this.track(
        new THREE.MeshStandardMaterial({
          color: new THREE.Color("#526072"),
          roughness: 0.38,
          metalness: 0.72,
        })
      );
      const midBuckle = new THREE.Mesh(
        this.track(new RoundedBoxGeometry(0.044, 0.024, 0.014, 2, 0.004)),
        sliderMat
      );
      midBuckle.position.set(0.015, 0.165, -0.194);
      midBuckle.rotation.set(0.10, -0.06, -0.78);
      spineBone.add(midBuckle);

      const frontBuckle = new THREE.Mesh(
        this.track(new RoundedBoxGeometry(0.044, 0.024, 0.014, 2, 0.004)),
        sliderMat
      );
      frontBuckle.position.set(-0.020, 0.095, 0.180);
      frontBuckle.rotation.set(-0.10, 0.12, 0.78);
      spineBone.add(frontBuckle);
    }
  }

  updateCustomRig({ zPos, dt, elapsed, reducedMotion, showcaseWalk }) {
    if (!this.customRig) return;
    const {
      hips,
      spine,
      leftArm,
      leftForeArm,
      rightArm,
      rightForeArm,
      leftUpLeg,
      leftLeg,
      rightUpLeg,
      rightLeg,
    } = this.customRig;

    const safeDt = Math.max(0.001, Math.min(dt, 1 / 30));
    const dz = zPos - this.prevZ;
    const speed = Math.abs(dz) / safeDt;
    this.prevZ = zPos;

    if (reducedMotion) {
      this.customWalkWeight = 0.25;
      this.customWalkPhase = 0.65;
    } else if (showcaseWalk) {
      this.customWalkWeight = 1.0;
      this.customWalkPhase += safeDt * 3.4;
    } else {
      // Full knee-bend engagement even on relaxed wheel/trackpad scrolling while phasing strictly with scroll distance
      const targetW = speed < 0.05 ? 0 : THREE.MathUtils.clamp(speed / 1.4, 0, 1);
      this.customWalkWeight = THREE.MathUtils.damp(this.customWalkWeight, targetW, 8.0, safeDt);
      const phaseStep = THREE.MathUtils.clamp(dz * -1.45, -0.32, 0.32);
      this.customWalkPhase += phaseStep;
    }

    const w = this.customWalkWeight;
    const phase = this.customWalkPhase;
    const strideAmp = 0.36;
    const kneeAmp = 0.92;
    const swing = Math.sin(phase) * strideAmp * w;
    const opp = Math.sin(phase + Math.PI) * strideAmp * w;

    // Pronounced knee bend during lift-off & mid-swing recovery (straightening cleanly into heel strike)
    const leftKneeBend = Math.max(0, Math.cos(phase - 0.15)) * kneeAmp * w;
    const rightKneeBend = Math.max(0, -Math.cos(phase - 0.15)) * kneeAmp * w;

    // Double-frequency vertical gait bounce synced to hips pivot (rest y = 0.80)
    hips.position.y =
      0.80 + Math.cos(phase * 2) * 0.013 * w + Math.sin(elapsed * 2.0) * 0.005 * (1 - w);
    hips.rotation.y = Math.cos(phase) * 0.04 * w;
    spine.rotation.x = 0.04 * w + 0.04;
    spine.rotation.y = -Math.cos(phase) * 0.045 * w;

    // Straighten outward A-pose legs slightly inward (-/+0.055) while striding smoothly forward/back
    leftUpLeg.rotation.set(-swing, 0, -0.055);
    rightUpLeg.rotation.set(-opp, 0, 0.055);
    leftLeg.rotation.x = leftKneeBend + 0.03 * w;
    rightLeg.rotation.x = rightKneeBend + 0.03 * w;

    // Both arms wrap naturally in front of torso holding & typing on centered open laptop
    const clickTap = reducedMotion ? 0 : Math.sin(elapsed * 10.5) * 0.05;
    leftArm.rotation.set(0.20, 0.0, -0.20);
    leftForeArm.rotation.set(-1.35, 0.24, -0.90);

    rightArm.rotation.set(0.20, 0.10, 0.10);
    rightForeArm.rotation.set(-1.55 + clickTap, 0.18, 0.85);
  }

  /**
   * Aligns a single bone's local direction toward its child bone with a target world-space position.
   */
  aimBoneWorld(bone, childBone, targetWorldPos) {
    bone.updateMatrixWorld(true);
    const boneWorld = this._vA;
    bone.getWorldPosition(boneWorld);

    const targetDir = this._vB.copy(targetWorldPos).sub(boneWorld).normalize();
    if (targetDir.lengthSq() < 0.0001) return;

    // Transform target direction into bone's parent local space, or compute world delta quaternion
    const childWorld = this._vC;
    childBone.getWorldPosition(childWorld);
    const currentDir = childWorld.sub(boneWorld).normalize();
    if (currentDir.lengthSq() < 0.0001) return;

    const deltaWorld = this._qA.setFromUnitVectors(currentDir, targetDir);
    const worldQuat = this._qB;
    bone.getWorldQuaternion(worldQuat);
    worldQuat.premultiply(deltaWorld);

    if (bone.parent) {
      const parentWorldQuat = new THREE.Quaternion();
      bone.parent.getWorldQuaternion(parentWorldQuat);
      bone.quaternion.copy(parentWorldQuat.invert().multiply(worldQuat));
    } else {
      bone.quaternion.copy(worldQuat);
    }
    bone.updateMatrixWorld(true);
  }

  /**
   * Overrides upper-body arms after AnimationMixer update so left hand cradles the
   * open laptop and right hand clicks/types on the trackpad as the legs keep walking.
   */
  applyLaptopHandsPose(elapsed, rootZ) {
    if (!this.armBones || !this.laptopGroup) return;
    const { head, leftArm, leftForeArm, leftHand, rightArm, rightForeArm, rightHand } = this.armBones;

    // Subtle typing/clicking oscillation on right hand & slight natural bounce
    const clickBob = Math.sin(elapsed * 10.5) * 0.011;
    const clickSide = Math.cos(elapsed * 5.2) * 0.016;

    // World anchors relative to character's current Z position (character faces -Z)
    const leftElbowTarget = new THREE.Vector3(-0.24, 1.12, rootZ - 0.16);
    const leftHandTarget = new THREE.Vector3(0.06, 1.20, rootZ - 0.28);

    const rightElbowTarget = new THREE.Vector3(0.35, 1.10, rootZ - 0.06);
    const rightHandTarget = new THREE.Vector3(0.20 + clickSide, 1.27 + clickBob, rootZ - 0.26);

    this.aimBoneWorld(leftArm, leftForeArm, leftElbowTarget);
    this.aimBoneWorld(leftForeArm, leftHand, leftHandTarget);

    this.aimBoneWorld(rightArm, rightForeArm, rightElbowTarget);
    this.aimBoneWorld(rightForeArm, rightHand, rightHandTarget);

    if (head) {
      // Subtle downward focus glance toward terminal screen
      head.rotation.x += 0.18;
    }
  }

  /**
   * Returns true when Harshal is standing still / idle so click-or-drag inspection is active.
   */
  isIdle() {
    return this.customWalkWeight < 0.16 && this.walkWeight < 0.16;
  }

  /**
   * Smoothly rotates Harshal by a signed radian delta around his vertical Y axis.
   */
  rotateInspectBy(deltaRad) {
    this.inspectTargetYaw += deltaRad;
  }

  /**
   * Advances Harshal's idle inspection heading cleanly by 90 degrees on single click/tap.
   */
  stepInspect90() {
    this.inspectTargetYaw += Math.PI / 2;
  }

  /**
   * Normalizes an angle to [-PI, PI] so turning back to forward takes the shortest arc.
   */
  _wrapAnglePI(angle) {
    return ((((angle + Math.PI) % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2)) - Math.PI;
  }

  update({
    zPos = 0,
    dt = 0.016,
    elapsed = 0,
    accentHex = "#39FF14",
    rimLeftHex = "#39FF14",
    rimRightHex = "#F5A623",
    rimStrength = 0.18,
    reducedMotion = false,
    showcaseWalk = false,
  }) {
    const safeDt = Math.max(0.001, Math.min(dt, 1 / 30));
    this.root.position.z = zPos;

    if (this.customRimUniforms) {
      this.customRimUniforms.uRimLeft.value.set(rimLeftHex);
      this.customRimUniforms.uRimRight.value.set(rimRightHex);
      this.customRimUniforms.uRimStrength.value = rimStrength;
    }

    if (this.useCustom && this.customRig) {
      this.updateCustomRig({ zPos, dt, elapsed, reducedMotion, showcaseWalk });
    } else if (this.isLoaded && this.mixer) {
      const dz = zPos - this.prevZ;
      const speed = Math.abs(dz) / safeDt;
      this.prevZ = zPos;

      if (reducedMotion) {
        if (this.walkAction) {
          this.walkAction.setEffectiveWeight(0.85);
          this.walkAction.time = 0.35;
        }
        if (this.idleAction) {
          this.idleAction.setEffectiveWeight(0.15);
        }
        this.mixer.update(0);
        this.applyLaptopHandsPose(0, zPos);
      } else if (showcaseWalk) {
        this.walkWeight = 1.0;
        if (this.walkAction) {
          this.walkAction.setEffectiveTimeScale(1.0);
          this.walkAction.setEffectiveWeight(1);
        }
        if (this.idleAction) this.idleAction.setEffectiveWeight(0);
        this.mixer.update(safeDt);
      } else {
        const targetWalk = THREE.MathUtils.clamp(speed / 5.5, 0, 1);
        this.walkWeight = THREE.MathUtils.damp(this.walkWeight, targetWalk, 7.5, safeDt);

        const dir = dz <= 0 ? 1 : -1;
        const walkRate = 0.9 + this.walkWeight * 0.55;

        if (this.walkAction && this.idleAction) {
          this.walkAction.setEffectiveTimeScale(dir * walkRate);
          this.walkAction.setEffectiveWeight(this.walkWeight);
          this.idleAction.setEffectiveWeight(1 - this.walkWeight);
        }
        this.mixer.update(safeDt);
        this.applyLaptopHandsPose(elapsed, zPos);
      }
    } else {
      this.prevZ = zPos;
    }

    // Automatically ease Harshal back to facing forward (-Z) when active scrolling/walking resumes
    const isActivelyWalking = !showcaseWalk && !this.isIdle();
    if (isActivelyWalking && !this.isDraggingInspect && Math.abs(this.inspectTargetYaw) > 0.001) {
      this.inspectYaw = this._wrapAnglePI(this.inspectYaw);
      this.inspectTargetYaw = 0;
    }
    this.inspectYaw = THREE.MathUtils.damp(
      this.inspectYaw,
      this.inspectTargetYaw,
      this.isDraggingInspect ? 18 : 8.5,
      safeDt
    );
    this.root.rotation.y = this.inspectYaw;
  }

  dispose() {
    this.mixer?.stopAllAction();
  }
}
