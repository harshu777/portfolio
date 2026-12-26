import * as THREE from "three";
import { buildBootZone } from "./bootZoneBuilder.js";
import { buildWordPressZone } from "./wpZoneBuilder.js";
import { buildWpPostGateAisle } from "./wpShowcaseBuilder.js";
import { buildSysAdminApproach, buildSysAdminPostGateAisle } from "./sysAdminShowcaseBuilder.js";
import { buildK8sZone } from "./k8sZoneBuilder.js";
import { buildK8sPostGateAisle } from "./k8sShowcaseBuilder.js";
import { buildDevOpsZone } from "./devopsZoneBuilder.js";
import {
  buildAdminConsole,
  buildServerRack,
  buildSysAdminGateway,
  createMonitorAssets,
  createServerRackAssets,
} from "./serverRackBuilder.js";

const RACK_RED = new THREE.Color("#EF4444");
const RACK_EMERALD = new THREE.Color("#22c55e");
const rackTint = new THREE.Color();

/**
 * Builds the continuous 3D Infrastructure Floor (custom GLSL cyber-grid shader)
 * plus the 4 era landmark zones along -Z so as Harshal walks forward, the
 * background architecture transforms from WordPress -> Linux -> K8s -> AI DevSecOps.
 */
export class EnvironmentChapters {
  constructor(trackFn, isMobile = false) {
    this.track = trackFn || ((r) => r);
    this.isMobile = isMobile;
    this.root = new THREE.Group();
    this.animatedObjects = [];
    this.hotspots = [];
    this.bootMixers = [];
    this.rackGlowMixers = [];
    this.wpKioskMixers = [];
    this.sysAisleMixers = [];
    this.k8sAisleMixers = [];
    this.dsoMixers = [];

    this.buildCyberFloor();
    this.buildEraLandmarks();
    // buildAmbientPackets() removed — no starfield dots behind Chapter 1 portal
  }

  buildCyberFloor() {
    const floorGeo = this.track(new THREE.PlaneGeometry(90, 220, 1, 1));
    floorGeo.rotateX(-Math.PI / 2);

    this.floorUniforms = {
      uTime: { value: 0 },
      uCharZ: { value: 0 },
      uAccent: { value: new THREE.Color("#a3e635") },
      uSecondary: { value: new THREE.Color("#38bdf8") },
      uIntensity: { value: 0.7 },
    };

    const floorMat = this.track(
      new THREE.ShaderMaterial({
        uniforms: this.floorUniforms,
        vertexShader: /* glsl */ `
          varying vec3 vWorldPos;
          void main() {
            vec4 wp = modelMatrix * vec4(position, 1.0);
            vWorldPos = wp.xyz;
            gl_Position = projectionMatrix * viewMatrix * wp;
          }
        `,
        fragmentShader: /* glsl */ `
          uniform float uTime;
          uniform float uCharZ;
          uniform vec3 uAccent;
          uniform vec3 uSecondary;
          uniform float uIntensity;
          varying vec3 vWorldPos;

          float gridLine(vec2 coord, float scale, float thickness) {
            vec2 p = coord * scale;
            vec2 grid = abs(fract(p - 0.5) - 0.5) / fwidth(p);
            float line = min(grid.x, grid.y);
            return 1.0 - min(line / thickness, 1.0);
          }

          void main() {
            vec2 xz = vWorldPos.xz;
            float distFromPath = abs(xz.x);

            // Linear-space dark obsidian (#070B0E) & slate (#141B22) floor blending cleanly into fog
            vec3 skyObsidian = vec3(0.002, 0.003, 0.004);
            vec3 floorBase = vec3(0.0045, 0.0068, 0.0098);

            // Subtle slate architectural grid hairlines (#141B22 / accent blend)
            float major = gridLine(xz, 0.25, 1.35);
            float minor = gridLine(xz, 1.0, 0.95) * 0.28;

            // Softly diffused walkway edge guide rails at x = +-1.65 (no harsh sharp stripes)
            float rail = smoothstep(0.11, 0.0, abs(distFromPath - 1.65));
            float centerTint = smoothstep(1.65, 0.15, distFromPath) * 0.015;

            // Gentle restrained data pulse sliding forward down the guide rails
            float packet = exp(-pow(fract((xz.y * 0.05) + uTime * 0.25) - 0.5, 2.0) * 32.0);
            float aura = exp(-length(xz - vec2(0.0, uCharZ)) * 0.30);

            vec3 gridColor = mix(uSecondary, uAccent, smoothstep(12.0, 0.0, distFromPath));
            float gridMask = clamp(major + minor, 0.0, 1.0);

            float fadeSides = smoothstep(26.0, 1.5, distFromPath);
            float fadeEnds = smoothstep(52.0, 8.0, abs(xz.y - uCharZ));
            float horizonFade = smoothstep(32.0, 4.0, distFromPath) * smoothstep(56.0, 10.0, abs(xz.y - uCharZ));

            vec3 col = mix(skyObsidian, floorBase, horizonFade);
            col += gridColor * centerTint * fadeEnds;
            col += gridColor * gridMask * 0.052 * uIntensity * fadeSides * fadeEnds;
            col += uAccent * rail * (0.18 + packet * 0.30) * fadeEnds;
            col += uAccent * aura * 0.048 * uIntensity;

            gl_FragColor = vec4(col, 1.0);
            #include <tonemapping_fragment>
            #include <colorspace_fragment>
          }
        `,
      })
    );

    const floor = new THREE.Mesh(floorGeo, floorMat);
    floor.position.set(0, 0, -76);
    this.root.add(floor);

    // Shadow-catcher overlay so character boots & portals cast live shadows over cyber grid
    const shadowCatcher = new THREE.Mesh(
      floorGeo,
      this.track(new THREE.ShadowMaterial({ opacity: 0.48 }))
    );
    shadowCatcher.position.set(0, 0.005, -76);
    shadowCatcher.receiveShadow = true;
    this.root.add(shadowCatcher);
  }

  makeGlowMat(hex, opacity = 0.85, wireframe = false) {
    return this.track(
      new THREE.MeshBasicMaterial({
        color: new THREE.Color(hex),
        transparent: opacity < 1,
        opacity,
        wireframe,
      })
    );
  }

  makeGlassMat(hex, emissiveHex) {
    return this.track(
      new THREE.MeshStandardMaterial({
        color: new THREE.Color(hex),
        emissive: new THREE.Color(emissiveHex),
        emissiveIntensity: 0.45,
        roughness: 0.18,
        metalness: 0.65,
        transparent: true,
        opacity: 0.8,
      })
    );
  }

  registerHotspot(mesh, chapterIndex, label, options = {}) {
    mesh.userData.chapterIndex = chapterIndex;
    mesh.userData.label = label;
    if (options.url) mesh.userData.externalUrl = options.url;
    if (options.tooltipTitle) mesh.userData.tooltipTitle = options.tooltipTitle;
    if (options.tooltipSubtitle) mesh.userData.tooltipSubtitle = options.tooltipSubtitle;
    if (options.hoverScale) mesh.userData.hoverScale = options.hoverScale;
    this.hotspots.push(mesh);
  }

  buildEraLandmarks() {
    // ------------------------------------------------------------------
    // ZONE 0 (z = 0..-19): Boot Launchpad + Origin Gate -> Runway Waypoints
    // ------------------------------------------------------------------
    const bootZone = buildBootZone({
      track: this.track,
      isMobile: this.isMobile,
      animatedObjects: this.animatedObjects,
      registerHotspot: (mesh, idx, label) => this.registerHotspot(mesh, idx, label),
    });
    this.bootMixers = bootZone.bootMixers;
    this.root.add(bootZone.group);

    // ------------------------------------------------------------------
    // ZONE 1 (z = -23..-34): WordPress Developer — Portal + Browser/CSS Studio
    // ------------------------------------------------------------------
    const wpZone = buildWordPressZone({
      track: this.track,
      isMobile: this.isMobile,
      animatedObjects: this.animatedObjects,
      registerHotspot: (mesh, idx, label) => this.registerHotspot(mesh, idx, label),
    });
    this.root.add(wpZone.group);

    const wpAisle = buildWpPostGateAisle({
      track: this.track,
      isMobile: this.isMobile,
      registerHotspot: (mesh, idx, label) => this.registerHotspot(mesh, idx, label),
    });
    this.wpKioskMixers = wpAisle.kioskMixers;
    this.root.add(wpAisle.group);

    // ------------------------------------------------------------------
    // ZONE 2 (z = -62): SysAdmin Portal Gateway -> Server Cabinets Behind
    // ------------------------------------------------------------------
    const rackGroup = new THREE.Group();

    const sysGate = buildSysAdminGateway({
      track: this.track,
      isMobile: this.isMobile,
      registerHotspot: (mesh, idx, label) => this.registerHotspot(mesh, idx, label),
    });
    this.sysAdminLintelLedMat = sysGate.ledMat;
    this.sysAdminBeamMat = sysGate.beamMat;
    this.sysAdminGateLight = sysGate.gateLight;
    this.sysAdminBounceLight = sysGate.bounceLight;
    this.sysAdminFloorPoolMat = sysGate.floorPoolMat;
    this.sysAdminGateMix = 0;
    rackGroup.add(sysGate.portal);

    const sysApproach = buildSysAdminApproach({
      track: this.track,
      isMobile: this.isMobile,
      animatedObjects: this.animatedObjects,
      registerHotspot: (mesh, idx, label) => this.registerHotspot(mesh, idx, label),
    });
    rackGroup.add(sysApproach.group);

    const sysAisle = buildSysAdminPostGateAisle({
      track: this.track,
      isMobile: this.isMobile,
      registerHotspot: (mesh, idx, label) => this.registerHotspot(mesh, idx, label),
    });
    this.sysAisleMixers = sysAisle.aisleMixers;
    rackGroup.add(sysAisle.group);

    // 6 detailed Linux server cabinets lined behind the 02 // SYS_ADMIN gate
    const rackAssets = createServerRackAssets(this.track, "#22c55e");
    for (let i = 0; i < 6; i++) {
      const side = i % 2 === 0 ? -1 : 1;
      const row = Math.floor(i / 2);
      const zPos = -69.5 - row * 7.0;
      const rack = buildServerRack({
        assets: rackAssets,
        track: this.track,
        isMobile: this.isMobile,
        seed: i,
        chapterIndex: 2,
        label: i === 1 ? "CentOS · VPS · Active Directory" : null,
        registerHotspot: (mesh, idx, label) => this.registerHotspot(mesh, idx, label),
      });
      this.rackGlowMixers.push({
        z: zPos,
        mix: 0,
        state: 0,
        switchT: 99,
        pulse: 1,
        setGlowMix: rack.userData.setGlowMix,
      });
      rack.position.set(side * 5.0, 0, zPos);
      rack.rotation.y = side * -0.14;
      rackGroup.add(rack);
    }

    // Dual-monitor CentOS workstation clear of left card & Root emblem pedestal on right approach
    const monitorAssets = createMonitorAssets(this.track, "#22c55e");
    const consoleDesk = buildAdminConsole({
      assets: monitorAssets,
      isMobile: this.isMobile,
      registerHotspot: (mesh, idx, label) => this.registerHotspot(mesh, idx, label),
    });
    consoleDesk.position.set(3.15, 0, -62.0);
    consoleDesk.rotation.y = -0.42;
    rackGroup.add(consoleDesk);

    this.root.add(rackGroup);

    // ------------------------------------------------------------------
    // ZONE 3 (z = -94..-108): Sr. Linux SysAdmin — K8s Portal & Docker Cluster
    // ------------------------------------------------------------------
    const k8sZone = buildK8sZone({
      track: this.track,
      isMobile: this.isMobile,
      animatedObjects: this.animatedObjects,
      registerHotspot: (mesh, idx, label) => this.registerHotspot(mesh, idx, label),
    });
    this.root.add(k8sZone.group);

    const k8sAisle = buildK8sPostGateAisle({
      track: this.track,
      isMobile: this.isMobile,
      registerHotspot: (mesh, idx, label) => this.registerHotspot(mesh, idx, label),
    });
    this.k8sAisleMixers = k8sAisle.aisleMixers;
    this.root.add(k8sAisle.group);

    // ------------------------------------------------------------------
    // ZONE 4 (z = -132..-158): DevOps Engineer & dso.harshal.cloud Core
    // ------------------------------------------------------------------
    const dsoZone = buildDevOpsZone({
      track: this.track,
      isMobile: this.isMobile,
      animatedObjects: this.animatedObjects,
      registerHotspot: (mesh, idx, label, opts) => this.registerHotspot(mesh, idx, label, opts),
    });
    this.dsoMixers = dsoZone.dsoMixers;
    this.root.add(dsoZone.group);
  }

  update({ dt = 0.016, elapsed, charZ, accentHex, secondaryHex, gridIntensity, reducedMotion }) {
    this.floorUniforms.uTime.value = elapsed;
    this.floorUniforms.uCharZ.value = charZ;
    this.floorUniforms.uAccent.value.set(accentHex);
    this.floorUniforms.uSecondary.value.set(secondaryHex);
    this.floorUniforms.uIntensity.value = gridIntensity;

    const safeDt = Math.max(0.001, Math.min(dt, 1 / 24));

    this.bootMixers.forEach((entry) => {
      const target = -charZ >= -entry.z - 5.0 ? 1 : 0;
      if (reducedMotion) {
        entry.mix = target;
      } else {
        const k = 1 - Math.exp(-9 * safeDt);
        entry.mix += (target - entry.mix) * k;
      }
      entry.setRowMix(entry.mix);
    });

    // Chapter 02 rack glow: each row stays red, snaps to green when you're in line with it,
    // with a brief flicker during the switch (reduced-motion: steady, no flicker).
    this.rackGlowMixers.forEach((entry) => {
      const d = -charZ - -entry.z; // distance past the row (positive = behind you)
      const target = d >= -0.35 ? 1 : 0;
      if (reducedMotion) {
        entry.mix = target;
        entry.switchT = 99;
      } else {
        if (target !== entry.state) {
          entry.state = target;
          entry.switchT = 0;
        }
        entry.switchT += safeDt;
        const k = 1 - Math.exp(-10 * safeDt);
        entry.mix += (target - entry.mix) * k;
        // brief relay-style flicker right around the in-line switch moment
        const flicker =
          entry.switchT < 0.75 ? 0.72 + 0.28 * Math.sin(entry.switchT * 52) * Math.sin(entry.switchT * 19) : 1;
        entry.pulse = 0.84 + 0.16 * flicker;
      }
      const pulse = reducedMotion ? 1 : (entry.pulse ?? 1);
      entry.setGlowMix(entry.mix, pulse);
    });

    this.wpKioskMixers.forEach((entry) => {
      const target = -charZ >= -entry.z - 0.5 ? 1 : 0;
      if (reducedMotion) {
        entry.mix = target;
      } else {
        const k = 1 - Math.exp(-9 * safeDt);
        entry.mix += (target - entry.mix) * k;
      }
      entry.setDeployMix(entry.mix);
    });
    this.sysAisleMixers.forEach((entry) => {
      const target = -charZ >= -entry.z - 0.45 ? 1 : 0;
      if (reducedMotion) {
        entry.mix = target;
      } else {
        const k = 1 - Math.exp(-9 * safeDt);
        entry.mix += (target - entry.mix) * k;
      }
      entry.setRowMix(entry.mix);
    });

    this.k8sAisleMixers.forEach((entry) => {
      const target = -charZ >= -entry.z - 0.45 ? 1 : 0;
      if (reducedMotion) {
        entry.mix = target;
      } else {
        const k = 1 - Math.exp(-9 * safeDt);
        entry.mix += (target - entry.mix) * k;
      }
      entry.setRowMix(entry.mix);
    });

    this.dsoMixers.forEach((entry) => {
      const target = -charZ >= -entry.z - 8.5 ? 1 : 0;
      if (reducedMotion) {
        entry.mix = target;
      } else {
        const k = 1 - Math.exp(-9 * safeDt);
        entry.mix += (target - entry.mix) * k;
      }
      entry.setRowMix(entry.mix);
    });

    const gateTarget = -charZ >= 60.5 ? 1 : 0;
    this.sysAdminGateMix = reducedMotion
      ? gateTarget
      : this.sysAdminGateMix + (gateTarget - this.sysAdminGateMix) * (1 - Math.exp(-9 * safeDt));
    rackTint.copy(RACK_RED).lerp(RACK_EMERALD, this.sysAdminGateMix);
    this.sysAdminLintelLedMat.color.copy(rackTint);
    this.sysAdminLintelLedMat.emissive.copy(rackTint);
    this.sysAdminBeamMat.color.copy(rackTint);
    this.sysAdminGateLight.color.copy(rackTint);
    this.sysAdminBounceLight.color.copy(rackTint);
    this.sysAdminFloorPoolMat.color.copy(rackTint);

    if (reducedMotion) return;

    this.animatedObjects.forEach((item) => {
      if (item.amp > 0) {
        item.mesh.position.y = item.baseY + Math.sin(elapsed * item.speed) * item.amp;
      }
      if (item.rotY) item.mesh.rotation.y += item.rotY * safeDt * 0.75;
      if (item.rotX) item.mesh.rotation.x += item.rotX * safeDt * 0.75;
      if (item.rotZ) item.mesh.rotation.z += item.rotZ * safeDt * 0.75;
    });
  }
}
