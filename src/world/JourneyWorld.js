import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";
import { DevOpsCharacter } from "./DevOpsCharacter.js";
import { EnvironmentChapters } from "./EnvironmentChapters.js";

/**
 * Persistent 3D World controller driving the camera, atmosphere, character stride,
 * dynamic background architecture, and chapter raycast hotspots.
 */
export class JourneyWorld {
  constructor(canvasHost, conductor, options = {}) {
    this.host = canvasHost;
    this.conductor = conductor;
    this.reducedMotion = Boolean(options.reducedMotion);
    this.isTouch = Boolean(options.isTouch);
    this.characterTest = Boolean(options.characterTest);
    this.useCustom = Boolean(options.useCustom);
    this.onChapterSelect = options.onChapterSelect || (() => {});
    this.onActiveChapterChange = options.onActiveChapterChange || (() => {});

    this.disposables = [];
    this.targetPointer = { x: 0, y: 0 };
    this.smoothPointer = { x: 0, y: 0 };
    this.raycaster = new THREE.Raycaster();
    this.pointerNDC = new THREE.Vector2();
    this.hoveredCard = null;
    this.charDragState = null;
    this.suppressNextCanvasClick = false;
    this.tooltipEl = document.getElementById("worldTooltip");
    this.tooltipTitleEl = document.getElementById("worldTooltipTitle");
    this.tooltipSubEl = document.getElementById("worldTooltipSub");
    this.lastActiveChapter = -1;

    this.tmpColorA = new THREE.Color();
    this.tmpColorB = new THREE.Color();
    this.tmpFogA = new THREE.Color();
    this.tmpFogB = new THREE.Color();
    this.tmpSecA = new THREE.Color();
    this.tmpSecB = new THREE.Color();
    this.tmpRimLA = new THREE.Color();
    this.tmpRimLB = new THREE.Color();
    this.tmpRimRA = new THREE.Color();
    this.tmpRimRB = new THREE.Color();
    this.camPos = new THREE.Vector3();
    this.camTarget = new THREE.Vector3();

    if (!this.host || !this.canUseWebGL()) {
      this.available = false;
      return;
    }

    this.available = true;
    this.initScene();
    this.bindEvents();

    if (this.reducedMotion) {
      this.renderFrame(0, 0);
    } else {
      this.renderer.setAnimationLoop(() => this.tick());
    }
  }

  canUseWebGL() {
    try {
      const c = document.createElement("canvas");
      return Boolean(window.WebGLRenderingContext && (c.getContext("webgl2") || c.getContext("webgl")));
    } catch {
      return false;
    }
  }

  track(resource) {
    if (resource) this.disposables.push(resource);
    return resource;
  }

  initScene() {
    const w = this.host.clientWidth || window.innerWidth;
    const h = this.host.clientHeight || window.innerHeight;
    this.isMobileViewport = w <= 860;

    this.renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: false,
      powerPreference: "high-performance",
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, this.isMobileViewport ? 1.5 : 2));
    this.renderer.setSize(w, h);
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.05;
    this.renderer.shadowMap.enabled = !this.isMobileViewport;
    this.renderer.shadowMap.type = THREE.PCFShadowMap;

    this.canvas = this.renderer.domElement;
    this.canvas.className = "journey-canvas";
    this.host.appendChild(this.canvas);

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color("#070B0E");
    this.scene.fog = new THREE.FogExp2("#070B0E", 0.026);

    // Metallic/glass PBR reflections
    const pmrem = new THREE.PMREMGenerator(this.renderer);
    const roomEnv = new RoomEnvironment();
    this.envRT = this.track(pmrem.fromScene(roomEnv, 0.04));
    this.scene.environment = this.envRT.texture;
    this.scene.environmentIntensity = 0.55;
    roomEnv.dispose();
    pmrem.dispose();

    this.camera = new THREE.PerspectiveCamera(42, w / h, 0.15, 190);

    // Gentle soft cool hemisphere fill + warm/cyber era lighting
    this.ambientLight = new THREE.HemisphereLight("#2c3e50", "#070b0e", 0.72);
    this.scene.add(this.ambientLight);

    this.keyLight = new THREE.DirectionalLight("#dbeafe", 1.85);
    this.keyLight.position.set(2, 9, 6);
    if (!this.isMobileViewport) {
      this.keyLight.castShadow = true;
      this.keyLight.shadow.mapSize.set(1024, 1024);
      this.keyLight.shadow.camera.near = 1;
      this.keyLight.shadow.camera.far = 42;
      this.keyLight.shadow.camera.left = -9;
      this.keyLight.shadow.camera.right = 9;
      this.keyLight.shadow.camera.top = 9;
      this.keyLight.shadow.camera.bottom = -9;
      this.keyLight.shadow.bias = -0.0005;
      this.keyLight.shadow.normalBias = 0.02;
    }
    this.scene.add(this.keyLight);
    this.scene.add(this.keyLight.target);

    // Soft #39FF14 edge separation + gentle warm #F5A623 fill from ahead so Harshal blends organically into #070B0E
    this.greenRimLight = new THREE.DirectionalLight("#39FF14", 0.72);
    this.greenRimLight.position.set(-3.8, 3.0, -5.5);
    this.scene.add(this.greenRimLight);
    this.scene.add(this.greenRimLight.target);

    this.cyanRimLight = new THREE.DirectionalLight("#F5A623", 1.15);
    this.cyanRimLight.position.set(2.8, 3.2, -5.8);
    this.scene.add(this.cyanRimLight);
    this.scene.add(this.cyanRimLight.target);

    this.eraLight = new THREE.PointLight("#F5A623", 1.6, 18, 1.6);
    this.eraLight.position.set(0, 2.5, -3.2);
    this.scene.add(this.eraLight);

    // World actors
    this.environment = new EnvironmentChapters((r) => this.track(r), this.isMobileViewport);
    this.scene.add(this.environment.root);

    this.character = new DevOpsCharacter((r) => this.track(r), { useCustom: this.useCustom });
    this.scene.add(this.character.root);

    // Subtle desktop post-processing optical bloom (keeps emissive LEDs organic, preserves crisp UI)
    if (!this.isMobileViewport) {
      this.composer = new EffectComposer(this.renderer);
      this.composer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      this.composer.setSize(w, h);
      this.composer.addPass(new RenderPass(this.scene, this.camera));
      this.bloomPass = new UnrealBloomPass(new THREE.Vector2(w, h), 0.22, 0.42, 1.08);
      this.composer.addPass(this.bloomPass);
      this.composer.addPass(new OutputPass());
    }

    this.timer = new THREE.Timer();
    this.timer.connect(document);
  }

  renderOut() {
    if (this.composer && !this.isMobileViewport) {
      this.composer.render();
    } else {
      this.renderer.render(this.scene, this.camera);
    }
  }

  bindEvents() {
    this.onResize = () => {
      if (!this.host || !this.renderer || !this.camera) return;
      const w = this.host.clientWidth || window.innerWidth;
      const h = this.host.clientHeight || window.innerHeight;
      this.isMobileViewport = w <= 860;
      this.camera.aspect = w / h;
      this.camera.updateProjectionMatrix();
      this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, this.isMobileViewport ? 1.5 : 2));
      this.renderer.setSize(w, h);
      if (this.composer) {
        this.composer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
        this.composer.setSize(w, h);
      }
      if (this.bloomPass) {
        this.bloomPass.resolution.set(w, h);
      }
    };
    window.addEventListener("resize", this.onResize, { passive: true });

    this.onPointerDown = (e) => {
      if (e.button !== 0 && e.pointerType === "mouse") return;
      if (e.target?.closest?.("a, button, nav, .chapter-card, .hud-header, .journey-footer")) return;
      if (!(this.characterTest || this.character?.isIdle())) return;
      if (!this.isPointerOnCharacter(e.clientX, e.clientY)) return;

      this.charDragState = {
        pointerId: e.pointerId,
        lastX: e.clientX,
        movedPx: 0,
      };
      this.character.isDraggingInspect = true;
      this.hoveredCard = null;
      if (this.tooltipEl) this.tooltipEl.hidden = true;
      if (this.canvas) this.canvas.style.cursor = "grabbing";
    };
    window.addEventListener("pointerdown", this.onPointerDown);

    this.onPointerMove = (e) => {
      if (this.charDragState && e.pointerId === this.charDragState.pointerId) {
        const dx = e.clientX - this.charDragState.lastX;
        this.charDragState.movedPx += Math.abs(dx);
        this.charDragState.lastX = e.clientX;
        this.character?.rotateInspectBy(dx * 0.012);
        return;
      }

      if (this.isTouch) return;

      if (!this.reducedMotion) {
        this.targetPointer.x = (e.clientX / window.innerWidth - 0.5) * 2;
        this.targetPointer.y = (e.clientY / window.innerHeight - 0.5) * 2;
      }
      this.pointerNDC.x = (e.clientX / window.innerWidth) * 2 - 1;
      this.pointerNDC.y = -(e.clientY / window.innerHeight) * 2 + 1;
      this.updateHoverTooltip(e);
    };
    this.onPointerUp = (e) => {
      if (!this.charDragState || e.pointerId !== this.charDragState.pointerId) return;
      const moved = this.charDragState.movedPx;
      this.charDragState = null;
      if (this.character) this.character.isDraggingInspect = false;
      this.suppressNextCanvasClick = true;

      if (moved < 5) {
        this.character?.stepInspect90();
      }
      if (this.canvas) {
        this.canvas.style.cursor = this.isPointerOnCharacter(e.clientX, e.clientY) ? "grab" : "";
      }
    };
    this.onPointerLeave = () => {
      if (this.charDragState) {
        this.charDragState = null;
        if (this.character) this.character.isDraggingInspect = false;
      }
      this.clearHoverTooltip();
    };
    window.addEventListener("pointermove", this.onPointerMove, { passive: true });
    window.addEventListener("pointerup", this.onPointerUp);
    window.addEventListener("pointercancel", this.onPointerUp);
    document.addEventListener("mouseleave", this.onPointerLeave, { passive: true });
    window.addEventListener("blur", this.onPointerLeave, { passive: true });

    this.onClick = (e) => {
      if (this.suppressNextCanvasClick) {
        this.suppressNextCanvasClick = false;
        return;
      }
      if (!this.camera || !this.environment?.hotspots?.length) return;
      // Ignore clicks on UI controls
      if (e.target.closest("a, button, nav, .chapter-card")) return;

      const obj = this.findHotspotAtClient(e.clientX, e.clientY);
      if (obj?.userData.externalUrl) {
        window.open(obj.userData.externalUrl, "_blank", "noopener,noreferrer");
        return;
      }
      if (obj?.userData.chapterIndex !== undefined) {
        this.onChapterSelect(obj.userData.chapterIndex);
      }
    };
    window.addEventListener("click", this.onClick);
  }

  isPointerOnCharacter(clientX, clientY) {
    if (!this.camera || !this.character?.root) return false;
    const x = (clientX / window.innerWidth) * 2 - 1;
    const y = -(clientY / window.innerHeight) * 2 + 1;
    this.raycaster.setFromCamera({ x, y }, this.camera);
    return this.raycaster.intersectObject(this.character.root, true).length > 0;
  }

  findHotspotAtClient(clientX, clientY) {
    if (!this.camera || !this.environment?.hotspots?.length) return null;
    const x = (clientX / window.innerWidth) * 2 - 1;
    const y = -(clientY / window.innerHeight) * 2 + 1;
    this.raycaster.setFromCamera({ x, y }, this.camera);
    const hits = this.raycaster.intersectObjects(this.environment.hotspots, true);
    if (!hits.length) return null;

    let obj = hits[0].object;
    while (obj && obj.userData.chapterIndex === undefined && !obj.userData.externalUrl && obj.parent) {
      obj = obj.parent;
    }
    return obj && (obj.userData.externalUrl || obj.userData.chapterIndex !== undefined) ? obj : null;
  }

  clearHoverTooltip() {
    this.hoveredCard = null;
    if (this.canvas && !this.charDragState) this.canvas.style.cursor = "";
    if (this.tooltipEl) this.tooltipEl.hidden = true;
  }

  showTooltipAt(clientX, clientY, title, subtitle) {
    if (!this.tooltipEl) return;
    if (this.tooltipTitleEl) this.tooltipTitleEl.textContent = title;
    if (this.tooltipSubEl) this.tooltipSubEl.textContent = subtitle;
    this.tooltipEl.hidden = false;
    const tw = this.tooltipEl.offsetWidth || 260;
    const th = this.tooltipEl.offsetHeight || 58;
    const tx = Math.min(Math.max(12, clientX + 16), window.innerWidth - tw - 12);
    const ty = Math.max(12, clientY - th - 14);
    this.tooltipEl.style.transform = `translate3d(${tx}px, ${ty}px, 0)`;
  }

  updateHoverTooltip(e) {
    if (e.target?.closest?.("a, button, nav, .chapter-card, .hud-header, .journey-footer")) {
      this.clearHoverTooltip();
      return;
    }

    const obj = this.findHotspotAtClient(e.clientX, e.clientY);
    if (obj?.userData.externalUrl) {
      this.hoveredCard = obj;
      if (this.canvas) this.canvas.style.cursor = "pointer";
      this.showTooltipAt(
        e.clientX,
        e.clientY,
        obj.userData.tooltipTitle || obj.userData.label || "Open Link ↗",
        obj.userData.tooltipSubtitle || obj.userData.externalUrl
      );
      return;
    }

    if ((this.characterTest || this.character?.isIdle()) && this.isPointerOnCharacter(e.clientX, e.clientY)) {
      this.hoveredCard = null;
      if (this.canvas) this.canvas.style.cursor = "grab";
      this.showTooltipAt(
        e.clientX,
        e.clientY,
        "Harshal Baviskar // 3D Inspect",
        "Click or drag horizontally to rotate"
      );
      return;
    }

    this.clearHoverTooltip();
  }

  tick() {
    this.timer.update();
    const dt = this.timer.getDelta();
    const elapsed = this.timer.getElapsed();
    this.renderFrame(dt, elapsed);
  }

  renderFrame(dt, elapsed) {
    if (!this.renderer || !this.scene || !this.camera) return;

    if (this.characterTest) {
      // Focused Rear 3/4 Character Studio Shot centered on the perspective cyber path
      const ptrStrength = this.isTouch || this.reducedMotion ? 0 : 1;
      this.smoothPointer.x += (this.targetPointer.x * ptrStrength - this.smoothPointer.x) * 0.06;
      this.smoothPointer.y += (this.targetPointer.y * ptrStrength - this.smoothPointer.y) * 0.06;

      this.scene.background.set("#070B0E");
      this.scene.fog.color.set("#070B0E");
      this.scene.fog.density = 0.028;

      this.camera.fov = this.isMobileViewport ? 44 : 36;
      this.camera.updateProjectionMatrix();
      this.camera.position.set(
        (this.isMobileViewport ? 1.15 : 1.35) + this.smoothPointer.x * 0.45,
        1.52 + -this.smoothPointer.y * 0.22,
        3.25
      );
      this.camera.lookAt(0, 1.02, -0.8);

      this.keyLight.position.set(1.5, 7.5, 3.5);
      this.keyLight.target.position.set(0, 1.0, 0);
      this.greenRimLight.color.set("#39FF14");
      this.greenRimLight.intensity = 0.68;
      this.greenRimLight.position.set(-3.2, 2.6, -3.8);
      this.greenRimLight.target.position.set(0, 1.0, 0);
      this.cyanRimLight.color.set("#F5A623");
      this.cyanRimLight.intensity = 1.15;
      this.cyanRimLight.position.set(2.4, 2.8, -4.0);
      this.cyanRimLight.target.position.set(0, 1.0, 0);
      this.eraLight.color.set("#F5A623");
      this.eraLight.intensity = 1.45;
      this.eraLight.position.set(0, 2.3, -2.8);

      this.character.update({
        zPos: 0,
        dt,
        elapsed,
        accentHex: "#F5A623",
        rimLeftHex: "#39FF14",
        rimRightHex: "#F5A623",
        rimStrength: 0.18,
        reducedMotion: this.reducedMotion,
        showcaseWalk: true,
      });

      const safeDt = Math.max(0.001, Math.min(dt, 1 / 24));
    if (this.environment?.hotspots?.length) {
      this.environment.hotspots.forEach((spot) => {
        if (!spot.userData.hoverScale) return;
        const isHot = spot === this.hoveredCard;
        const targetScale = isHot && !this.reducedMotion ? spot.userData.hoverScale : 1;
        const nextScale = THREE.MathUtils.damp(spot.scale.x, targetScale, 12, safeDt);
        spot.scale.setScalar(nextScale);
        if (spot.userData.faceMat) {
          const baseEm = spot.userData.baseEmissive ?? 0.7;
          spot.userData.faceMat.emissiveIntensity = THREE.MathUtils.damp(
            spot.userData.faceMat.emissiveIntensity,
            isHot ? 0.96 : baseEm,
            12,
            safeDt
          );
        }
      });
    }

    this.environment.update({
        elapsed,
        charZ: 0,
        accentHex: "#39FF14",
        secondaryHex: "#00E5FF",
        gridIntensity: 0.9,
        reducedMotion: this.reducedMotion,
      });

      this.renderOut();
      return;
    }

    const { smooth } = this.conductor.update(dt);
    const { a, b, t, nearestIndex } = this.conductor.segmentState(smooth);

    if (nearestIndex !== this.lastActiveChapter) {
      this.lastActiveChapter = nearestIndex;
      this.onActiveChapterChange(nearestIndex);
    }

    // Lerp world colors & parameters smoothly between chapters
    this.tmpColorA.set(a.world.accent);
    this.tmpColorB.set(b.world.accent);
    const accent = `#${this.tmpColorA.lerp(this.tmpColorB, t).getHexString()}`;

    this.tmpSecA.set(a.world.secondary);
    this.tmpSecB.set(b.world.secondary);
    const secondary = `#${this.tmpSecA.lerp(this.tmpSecB, t).getHexString()}`;

    this.tmpFogA.set(a.world.fogColor);
    this.tmpFogB.set(b.world.fogColor);
    this.tmpFogA.lerp(this.tmpFogB, t);
    this.scene.background.copy(this.tmpFogA);
    this.scene.fog.color.copy(this.tmpFogA);
    this.scene.fog.density = THREE.MathUtils.lerp(a.world.fogDensity, b.world.fogDensity, t);

    const gridIntensity = THREE.MathUtils.lerp(a.world.gridIntensity, b.world.gridIntensity, t);
    const keyIntensity = THREE.MathUtils.lerp(a.world.keyIntensity, b.world.keyIntensity, t);
    const gearLevel = THREE.MathUtils.lerp(a.world.gearLevel, b.world.gearLevel, t);
    const charZ = THREE.MathUtils.lerp(a.characterZ, b.characterZ, t);

    // Damped mouse look offset (disabled on touch/reducedMotion)
    const ptrStrength = this.isTouch || this.reducedMotion ? 0 : 1;
    this.smoothPointer.x += (this.targetPointer.x * ptrStrength - this.smoothPointer.x) * 0.06;
    this.smoothPointer.y += (this.targetPointer.y * ptrStrength - this.smoothPointer.y) * 0.06;

    // Camera composition per chapter (uses mobile framing overrides on small viewports)
    const camA = this.isMobileViewport ? a.camera.mobile : a.camera;
    const camB = this.isMobileViewport ? b.camera.mobile : b.camera;

    this.camPos.set(
      THREE.MathUtils.lerp(camA.pos[0], camB.pos[0], t) + this.smoothPointer.x * 0.55,
      THREE.MathUtils.lerp(camA.pos[1], camB.pos[1], t) + -this.smoothPointer.y * 0.28,
      THREE.MathUtils.lerp(camA.pos[2], camB.pos[2], t)
    );
    this.camTarget.set(
      THREE.MathUtils.lerp(camA.target[0], camB.target[0], t) + -this.smoothPointer.x * 0.25,
      THREE.MathUtils.lerp(camA.target[1], camB.target[1], t) + -this.smoothPointer.y * 0.14,
      THREE.MathUtils.lerp(camA.target[2], camB.target[2], t)
    );

    const fov = THREE.MathUtils.lerp(camA.fov, camB.fov, t);
    if (Math.abs(this.camera.fov - fov) > 0.02) {
      this.camera.fov = fov;
      this.camera.updateProjectionMatrix();
    }

    this.camera.position.copy(this.camPos);
    this.camera.lookAt(this.camTarget);

    // Blend character & backlight rims softly (warm amber/off-white in Ch1, cyber rim elsewhere)
    this.tmpRimLA.set(a.world.rimLeft || "#39FF14");
    this.tmpRimLB.set(b.world.rimLeft || "#39FF14");
    const rimLeftHex = `#${this.tmpRimLA.lerp(this.tmpRimLB, t).getHexString()}`;

    this.tmpRimRA.set(a.world.rimRight || "#00E5FF");
    this.tmpRimRB.set(b.world.rimRight || "#00E5FF");
    const rimRightHex = `#${this.tmpRimRA.lerp(this.tmpRimRB, t).getHexString()}`;

    const rimStrength = THREE.MathUtils.lerp(
      a.world.rimStrength ?? 0.18,
      b.world.rimStrength ?? 0.18,
      t
    );
    const rimIntensityRatio = THREE.MathUtils.clamp((rimStrength - 0.12) / 0.14, 0, 1);

    // Move key, subtle #39FF14 edge + warm #F5A623 fill ahead alongside Harshal
    this.keyLight.intensity = keyIntensity;
    this.keyLight.position.set(2, 9, charZ + 6);
    this.keyLight.target.position.set(0, 1.0, charZ);
    this.keyLight.target.updateMatrixWorld();
    this.greenRimLight.color.set(rimLeftHex);
    this.greenRimLight.intensity = THREE.MathUtils.lerp(0.45, 0.85, rimIntensityRatio);
    this.greenRimLight.position.set(-3.8, 3.0, charZ - 5.2);
    this.greenRimLight.target.position.set(0, 1.1, charZ);
    this.cyanRimLight.color.set(rimRightHex);
    this.cyanRimLight.intensity = THREE.MathUtils.lerp(0.85, 1.35, rimIntensityRatio);
    this.cyanRimLight.position.set(2.4, 2.9, charZ - 5.6);
    this.cyanRimLight.target.position.set(0, 1.1, charZ);
    this.eraLight.color.set("#F5A623");
    this.eraLight.intensity = 1.2;
    this.eraLight.position.set(0, 2.6, charZ - 3.2);

    this.character.update({
      zPos: charZ,
      dt,
      elapsed,
      accentHex: accent,
      rimLeftHex,
      rimRightHex,
      rimStrength,
      reducedMotion: this.reducedMotion,
    });

    const safeDt = Math.max(0.001, Math.min(dt, 1 / 24));
    if (this.environment?.hotspots?.length) {
      this.environment.hotspots.forEach((spot) => {
        if (!spot.userData.hoverScale) return;
        const isHot = spot === this.hoveredCard;
        const targetScale = isHot && !this.reducedMotion ? spot.userData.hoverScale : 1;
        const nextScale = THREE.MathUtils.damp(spot.scale.x, targetScale, 12, safeDt);
        spot.scale.setScalar(nextScale);
        if (spot.userData.faceMat) {
          const baseEm = spot.userData.baseEmissive ?? 0.7;
          spot.userData.faceMat.emissiveIntensity = THREE.MathUtils.damp(
            spot.userData.faceMat.emissiveIntensity,
            isHot ? 0.96 : baseEm,
            12,
            safeDt
          );
        }
      });
    }

    this.environment.update({
      dt,
      elapsed,
      charZ,
      accentHex: accent,
      secondaryHex: secondary,
      gridIntensity,
      reducedMotion: this.reducedMotion,
    });

    this.renderOut();
  }

  snapToScroll() {
    this.conductor.syncImmediate();
    if (this.reducedMotion) {
      this.renderFrame(0, 0);
    }
  }

  dispose() {
    this.renderer?.setAnimationLoop(null);
    this.timer?.dispose();
    this.character?.dispose();
    window.removeEventListener("resize", this.onResize);
    if (this.onPointerDown) window.removeEventListener("pointerdown", this.onPointerDown);
    if (this.onPointerMove) window.removeEventListener("pointermove", this.onPointerMove);
    if (this.onPointerUp) {
      window.removeEventListener("pointerup", this.onPointerUp);
      window.removeEventListener("pointercancel", this.onPointerUp);
    }
    if (this.onPointerLeave) {
      document.removeEventListener("mouseleave", this.onPointerLeave);
      window.removeEventListener("blur", this.onPointerLeave);
    }
    this.clearHoverTooltip();
    if (this.onClick) window.removeEventListener("click", this.onClick);
    this.disposables.forEach((d) => {
      if (typeof d.dispose === "function") d.dispose();
    });
    this.composer?.dispose();
    this.renderer?.dispose();
    this.canvas?.remove();
  }
}
