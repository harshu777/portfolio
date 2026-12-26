import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { makeBrushedMetalCanvas, makeHeaderPlaqueCanvas } from "./wpZoneBuilder.js";
import { makeBadgeCanvas } from "./k8sZoneBuilder.js";

const RED = new THREE.Color("#EF4444");
const HOT_RED = new THREE.Color("#FF6B5B");
const EMERALD = new THREE.Color("#22c55e");
const CHASSIS_RED = new THREE.Color("#180c0d");
const CHASSIS_GREEN = new THREE.Color("#0b110e");
const BLADE_RED = new THREE.Color("#211213");
const BLADE_GREEN = new THREE.Color("#131c17");
const TRIM_RED = new THREE.Color("#331c1d");
const TRIM_GREEN = new THREE.Color("#202e27");
const glowMixColor = new THREE.Color();

function makeBeamHazeCanvas() {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 512;
  const ctx = c.getContext("2d");
  const grad = ctx.createRadialGradient(128, 12, 8, 128, 230, 260);
  grad.addColorStop(0, "rgba(255, 255, 255, 0.30)");
  grad.addColorStop(0.35, "rgba(255, 255, 255, 0.18)");
  grad.addColorStop(0.78, "rgba(255, 255, 255, 0.03)");
  grad.addColorStop(1, "rgba(255, 255, 255, 0.0)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 512);
  return c;
}

function makeRadialPoolCanvas() {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext("2d");
  const grad = ctx.createRadialGradient(128, 128, 8, 128, 128, 128);
  grad.addColorStop(0, "rgba(255, 255, 255, 0.52)");
  grad.addColorStop(0.45, "rgba(255, 255, 255, 0.16)");
  grad.addColorStop(1, "rgba(255, 255, 255, 0.0)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);
  return c;
}

function getBrushedMap(track, rx = 3, ry = 3) {
  const tex = track(new THREE.CanvasTexture(makeBrushedMetalCanvas()));
  tex.colorSpace = THREE.NoColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(rx, ry);
  return tex;
}

/**
 * Builds detailed 19-inch server cabinet meshes for Chapter 02 (SYS_ADMIN).
 * All geometries/materials are created once via createServerRackAssets() and
 * shared across the 6 cabinets so the extra 3D detail stays cheap.
 *
 * Local space: base at y = 0, total height 4.8, footprint 1.4 x 1.4,
 * front face toward +Z.
 */

function makeVentCanvas() {
  const c = document.createElement("canvas");
  c.width = 128;
  c.height = 64;
  const ctx = c.getContext("2d");
  ctx.fillStyle = "#101613";
  ctx.fillRect(0, 0, c.width, c.height);
  ctx.fillStyle = "#030504";
  for (let y = 6; y < c.height; y += 8) {
    for (let x = 6; x < c.width; x += 8) {
      ctx.beginPath();
      ctx.arc(x, y, 2.2, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.strokeStyle = "rgba(180, 200, 190, 0.16)";
  ctx.lineWidth = 1.5;
  ctx.strokeRect(1, 1, c.width - 2, c.height - 2);
  return c;
}

export function createServerRackAssets(track, accent = "#22c55e") {
  const accentColor = new THREE.Color(accent);
  const ventTex = track(new THREE.CanvasTexture(makeVentCanvas()));
  ventTex.colorSpace = THREE.SRGBColorSpace;
  const brushed = getBrushedMap(track, 2, 4);

  const mat = {
    chassis: track(
      new THREE.MeshStandardMaterial({
        color: new THREE.Color("#0b110e"),
        roughness: 0.64,
        metalness: 0.36,
        roughnessMap: brushed,
        bumpMap: brushed,
        bumpScale: 0.008,
        envMapIntensity: 1.15,
      })
    ),
    recess: track(
      new THREE.MeshStandardMaterial({
        color: new THREE.Color("#040705"),
        roughness: 0.88,
        metalness: 0.2,
      })
    ),
    blade: track(
      new THREE.MeshStandardMaterial({
        color: new THREE.Color("#131c17"),
        roughness: 0.54,
        metalness: 0.45,
        roughnessMap: brushed,
        bumpMap: brushed,
        bumpScale: 0.006,
        envMapIntensity: 1.1,
      })
    ),
    trim: track(
      new THREE.MeshStandardMaterial({
        color: new THREE.Color("#202e27"),
        roughness: 0.46,
        metalness: 0.55,
        roughnessMap: brushed,
        envMapIntensity: 1.25,
      })
    ),
    vent: track(
      new THREE.MeshStandardMaterial({
        map: ventTex,
        roughness: 0.68,
        metalness: 0.45,
      })
    ),
    led: track(
      new THREE.MeshStandardMaterial({
        color: accentColor,
        emissive: accentColor,
        emissiveIntensity: 1.45,
        roughness: 0.36,
        metalness: 0.1,
      })
    ),
    ledAmber: track(
      new THREE.MeshStandardMaterial({
        color: new THREE.Color("#F5A623"),
        emissive: new THREE.Color("#F5A623"),
        emissiveIntensity: 1.15,
        roughness: 0.36,
        metalness: 0.1,
      })
    ),
  };

  const geo = {
    cap: track(new RoundedBoxGeometry(1.44, 0.16, 1.44, 3, 0.03)),
    upright: track(new RoundedBoxGeometry(0.11, 4.52, 0.11, 2, 0.015)),
    sidePanel: track(new RoundedBoxGeometry(0.045, 4.46, 1.24, 2, 0.012)),
    backPanel: track(new THREE.BoxGeometry(1.24, 4.46, 0.04)),
    cavity: track(new THREE.BoxGeometry(1.14, 4.38, 0.04)),
    doorRailH: track(new RoundedBoxGeometry(1.3, 0.075, 0.05, 2, 0.012)),
    doorRailV: track(new RoundedBoxGeometry(0.075, 4.46, 0.05, 2, 0.012)),
    accentStrip: track(new THREE.BoxGeometry(0.018, 4.24, 0.012)),
    doorHandle: track(new RoundedBoxGeometry(0.045, 0.34, 0.055, 2, 0.012)),
    bladeBody: track(new RoundedBoxGeometry(1.1, 0.37, 1.02, 2, 0.015)),
    faceplate: track(new RoundedBoxGeometry(1.13, 0.39, 0.04, 2, 0.01)),
    vent: track(new THREE.PlaneGeometry(0.56, 0.24)),
    driveBay: track(new RoundedBoxGeometry(0.11, 0.22, 0.024, 2, 0.008)),
    ear: track(new RoundedBoxGeometry(0.055, 0.32, 0.035, 2, 0.008)),
    led: track(new THREE.BoxGeometry(0.036, 0.028, 0.016)),
    bladeGlow: track(new THREE.BoxGeometry(0.98, 0.014, 0.012)),
    port: track(new THREE.BoxGeometry(0.065, 0.05, 0.018)),
  };

  return { mat, geo };
}

export function buildServerRack({
  assets,
  track = (r) => r,
  isMobile = false,
  seed = 0,
  registerHotspot,
  chapterIndex = 2,
  label,
}) {
  const { mat, geo } = assets;
  // Per-rack materials so each cabinet can shift red -> green as you pass it
  const ledMat = track(mat.led.clone());
  const accentLedMat = track(mat.ledAmber.clone());
  const chassisMat = track(mat.chassis.clone());
  const bladeMat = track(mat.blade.clone());
  const trimMat = track(mat.trim.clone());
  const rack = new THREE.Group();
  rack.userData.setGlowMix = (t, pulse = 1) => {
    const tt = THREE.MathUtils.clamp(t, 0, 1);
    glowMixColor.copy(RED).lerp(EMERALD, tt);
    ledMat.color.copy(glowMixColor);
    ledMat.emissive.copy(glowMixColor);
    ledMat.emissiveIntensity = (1.8 - tt * 0.3) * pulse;
    glowMixColor.copy(HOT_RED).lerp(EMERALD, Math.min(1, tt * 1.15));
    accentLedMat.color.copy(glowMixColor);
    accentLedMat.emissive.copy(glowMixColor);
    accentLedMat.emissiveIntensity = (1.6 - tt * 0.5) * pulse;
    chassisMat.color.copy(CHASSIS_RED).lerp(CHASSIS_GREEN, tt);
    bladeMat.color.copy(BLADE_RED).lerp(BLADE_GREEN, tt);
    trimMat.color.copy(TRIM_RED).lerp(TRIM_GREEN, tt);
  };
  rack.userData.setGlowMix(0, 1);

  // Plinth + top cap (shadows anchored to floor)
  const base = new THREE.Mesh(geo.cap, chassisMat);
  base.position.y = 0.08;
  base.castShadow = !isMobile;
  base.receiveShadow = true;
  rack.add(base);
  const cap = new THREE.Mesh(geo.cap, chassisMat);
  cap.position.y = 4.72;
  cap.castShadow = !isMobile;
  cap.receiveShadow = true;
  rack.add(cap);

  // Four corner uprights
  [-0.635, 0.635].forEach((x) => {
    [-0.635, 0.635].forEach((z) => {
      const upright = new THREE.Mesh(geo.upright, trimMat);
      upright.position.set(x, 2.4, z);
      upright.castShadow = !isMobile;
      rack.add(upright);
    });
  });

  // Solid side & back panels plus dark recessed interior
  [-0.678, 0.678].forEach((x) => {
    const side = new THREE.Mesh(geo.sidePanel, chassisMat);
    side.position.set(x, 2.4, 0);
    side.castShadow = !isMobile;
    side.receiveShadow = true;
    rack.add(side);
  });
  const back = new THREE.Mesh(geo.backPanel, chassisMat);
  back.position.set(0, 2.4, -0.678);
  rack.add(back);
  const cavity = new THREE.Mesh(geo.cavity, mat.recess);
  cavity.position.set(0, 2.4, -0.57);
  rack.add(cavity);

  // Open front door frame with slim upright accent strips
  [0.13, 4.67].forEach((y) => {
    const bar = new THREE.Mesh(geo.doorRailH, trimMat);
    bar.position.set(0, y, 0.7);
    rack.add(bar);
  });
  [-0.635, 0.635].forEach((x) => {
    const stile = new THREE.Mesh(geo.doorRailV, trimMat);
    stile.position.set(x, 2.4, 0.7);
    rack.add(stile);
    const strip = new THREE.Mesh(geo.accentStrip, ledMat);
    strip.position.set(x, 2.4, 0.736);
    rack.add(strip);
  });
  const handle = new THREE.Mesh(geo.doorHandle, trimMat);
  handle.position.set(0.635, 2.45, 0.752);
  rack.add(handle);

  // 8 stacked 2U server blades with faceplate, perforated vent, drive bays & LEDs
  for (let b = 0; b < 8; b++) {
    const y = 0.48 + b * 0.5;
    const blade = new THREE.Group();
    blade.position.y = y;

    const body = new THREE.Mesh(geo.bladeBody, bladeMat);
    body.position.z = 0.04;
    blade.add(body);

    const face = new THREE.Mesh(geo.faceplate, chassisMat);
    face.position.z = 0.575;
    blade.add(face);

    const vent = new THREE.Mesh(geo.vent, mat.vent);
    vent.position.set(-0.2, 0, 0.601);
    blade.add(vent);

    // Three hot-swap drive caddies on the right half
    [0.24, 0.37, 0.5].forEach((x) => {
      const bay = new THREE.Mesh(geo.driveBay, mat.recess);
      bay.position.set(x, 0, 0.605);
      blade.add(bay);
    });

    // Rack-mount ears
    [-0.525, 0.525].forEach((x) => {
      const ear = new THREE.Mesh(geo.ear, trimMat);
      ear.position.set(x, 0, 0.605);
      blade.add(ear);
    });

    // Status LEDs (mostly primary glow, occasional warmer accent for realism)
    const led1 = new THREE.Mesh(geo.led, (b + seed) % 4 === 0 ? accentLedMat : ledMat);
    led1.position.set(-0.49, 0.065, 0.612);
    blade.add(led1);
    const led2 = new THREE.Mesh(geo.led, ledMat);
    led2.position.set(-0.49, -0.065, 0.612);
    blade.add(led2);

    // Thin under-blade glow line on alternating units
    if ((b + seed) % 2 === 0) {
      const glow = new THREE.Mesh(geo.bladeGlow, ledMat);
      glow.position.set(0, -0.202, 0.603);
      blade.add(glow);
    }

    rack.add(blade);
  }

  // Top-of-rack patch switch with port bank
  const switchFace = new THREE.Mesh(geo.faceplate, bladeMat);
  switchFace.position.set(0, 4.46, 0.575);
  rack.add(switchFace);
  for (let p = 0; p < 8; p++) {
    const port = new THREE.Mesh(geo.port, mat.recess);
    port.position.set(-0.42 + p * 0.12, 4.46, 0.607);
    rack.add(port);
    const linkLed = new THREE.Mesh(geo.led, p % 3 === 0 ? accentLedMat : ledMat);
    linkLed.position.set(-0.42 + p * 0.12, 4.505, 0.612);
    rack.add(linkLed);
  }

  if (registerHotspot && label) {
    registerHotspot(rack, chapterIndex, label);
  }
  return rack;
}

// ---------------------------------------------------------------------------
// Chapter 02 sysadmin monitors + compact ops workstation
// ---------------------------------------------------------------------------

function drawTerminalLines(ctx, lines, x, y, lineH) {
  ctx.font = '21px "JetBrains Mono", monospace';
  ctx.textAlign = "left";
  ctx.textBaseline = "alphabetic";
  lines.forEach((line, i) => {
    let cx = x;
    if (typeof line === "string") {
      ctx.fillStyle = "#c6f6d5";
      ctx.fillText(line, cx, y + i * lineH);
      return;
    }
    line.forEach(([text, color]) => {
      ctx.fillStyle = color;
      ctx.fillText(text, cx, y + i * lineH);
      cx += ctx.measureText(text).width;
    });
  });
}

function makeMonitorFrame(ctx, title) {
  ctx.fillStyle = "#050a07";
  ctx.fillRect(0, 0, 1024, 640);
  ctx.fillStyle = "#0d1a12";
  ctx.fillRect(0, 0, 1024, 54);
  ["#22c55e", "#F5A623", "#4ade80"].forEach((col, i) => {
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.arc(26 + i * 24, 27, 6, 0, Math.PI * 2);
    ctx.fill();
  });
  ctx.fillStyle = "#22c55e";
  ctx.font = '700 22px "JetBrains Mono", monospace';
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  ctx.fillText(title, 110, 28);
  ctx.fillStyle = "rgba(34, 197, 94, 0.18)";
  ctx.fillRect(0, 54, 1024, 2);
}

function makeBashCanvas() {
  const c = document.createElement("canvas");
  c.width = 1024;
  c.height = 640;
  const ctx = c.getContext("2d");
  makeMonitorFrame(ctx, "root@centos-vps:~  —  ssh");
  drawTerminalLines(
    ctx,
    [
      [["[root@centos-vps ~]# ", "#22c55e"], ["systemctl status sshd", "#e8fff0"]],
      "   Active: active (running) · OpenSSH 7.4",
      "   Main PID: 1184 (sshd) · 0 failures",
      [["[root@centos-vps ~]# ", "#22c55e"], ["vps-provision.sh --node 04", "#e8fff0"]],
      [["  > ", "#4ade80"], ["yum update -y && yum install -y fail2ban", "#c6f6d5"]],
      [["  > ", "#4ade80"], ["firewall-cmd --permanent --add-service=ssh", "#c6f6d5"]],
      [["  > ", "#4ade80"], ["realm join ad.harshal.local", "#c6f6d5"]],
      [["  OK ", "#22c55e"], ["node-04 joined · AD auth enabled", "#fff5e1"]],
      [["[root@centos-vps ~]# ", "#22c55e"], ["df -h /var", "#e8fff0"]],
      "   /dev/vda1   40G   18G   21G  47% /",
      [["[root@centos-vps ~]# ", "#22c55e"], ["_", "#22c55e"]],
    ],
    30,
    106,
    44
  );
  return c;
}

function makeScriptCanvas() {
  const c = document.createElement("canvas");
  c.width = 1024;
  c.height = 640;
  const ctx = c.getContext("2d");
  makeMonitorFrame(ctx, "vim /usr/local/sbin/bootstrap.sh");
  drawTerminalLines(
    ctx,
    [
      [["1  ", "#4b6b56"], ["#!/bin/bash", "#F5A623"]],
      [["2  ", "#4b6b56"], ["set -euo pipefail", "#22c55e"]],
      [["3  ", "#4b6b56"], ["HOST=$(hostname -s)", "#c6f6d5"]],
      [["4  ", "#4b6b56"], ["echo \"[+] hardening $HOST\"", "#e8fff0"]],
      [["5  ", "#4b6b56"], ["systemctl disable --now telnet", "#c6f6d5"]],
      [["6  ", "#4b6b56"], ["sed -i 's/PermitRootLogin yes/no/' \\", "#c6f6d5"]],
      [["7  ", "#4b6b56"], ["  /etc/ssh/sshd_config", "#c6f6d5"]],
      [["8  ", "#4b6b56"], ["systemctl restart sshd", "#22c55e"]],
      [["9  ", "#4b6b56"], ["realm join ad.harshal.local -U admin", "#c6f6d5"]],
      [["10 ", "#4b6b56"], ["useradd -m -G wheel deploy", "#c6f6d5"]],
      [["11 ", "#4b6b56"], ["echo \"[✓] $HOST ready\"", "#F5A623"]],
    ],
    30,
    106,
    44
  );
  return c;
}

function makeStatusCanvas() {
  const c = document.createElement("canvas");
  c.width = 1024;
  c.height = 640;
  const ctx = c.getContext("2d");
  makeMonitorFrame(ctx, "NODE MONITOR // CentOS · VPS");

  const bars = [
    ["CPU", 0.42, "#22c55e"],
    ["MEM", 0.68, "#4ade80"],
    ["SWP", 0.11, "#22c55e"],
    ["LOAD", 0.34, "#F5A623"],
  ];
  ctx.font = '700 24px "JetBrains Mono", monospace';
  ctx.textAlign = "left";
  bars.forEach(([label, pct, color], i) => {
    const y = 100 + i * 62;
    ctx.fillStyle = "#c6f6d5";
    ctx.fillText(label, 30, y + 20);
    ctx.fillStyle = "#10241a";
    ctx.fillRect(140, y, 700, 30);
    ctx.fillStyle = color;
    ctx.fillRect(140, y, 700 * pct, 30);
    ctx.fillStyle = "#e8fff0";
    ctx.fillText(`${Math.round(pct * 100)}%`, 860, y + 22);
  });

  ctx.fillStyle = "rgba(34, 197, 94, 0.3)";
  ctx.fillRect(30, 355, 964, 2);
  drawTerminalLines(
    ctx,
    [
      [["  PID USER     %CPU  COMMAND", "#22c55e"]],
      "  1184 root      0.3  /usr/sbin/sshd -D",
      "  2041 mysql     4.8  /usr/sbin/mysqld",
      "  3110 nginx     1.2  nginx: worker process",
      "  4222 root      0.1  /usr/sbin/crond -n",
      "  4830 deploy    0.4  bash provision.sh",
    ],
    30,
    406,
    40
  );
  return c;
}

export function createMonitorAssets(track, accent = "#22c55e") {
  const accentColor = new THREE.Color(accent);
  const brushed = getBrushedMap(track, 2, 2);
  const screens = [makeBashCanvas(), makeScriptCanvas(), makeStatusCanvas()].map((canvas) => {
    const tex = track(new THREE.CanvasTexture(canvas));
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 8;
    return track(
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
      })
    );
  });

  const mat = {
    bezel: track(
      new THREE.MeshStandardMaterial({
        color: new THREE.Color("#0e1511"),
        roughness: 0.56,
        metalness: 0.36,
        roughnessMap: brushed,
        envMapIntensity: 1.25,
      })
    ),
    trim: track(
      new THREE.MeshStandardMaterial({
        color: new THREE.Color("#24332b"),
        roughness: 0.48,
        metalness: 0.48,
        roughnessMap: brushed,
        envMapIntensity: 1.2,
      })
    ),
    desk: track(
      new THREE.MeshStandardMaterial({
        color: new THREE.Color("#0c120f"),
        roughness: 0.68,
        metalness: 0.26,
        roughnessMap: brushed,
        bumpMap: brushed,
        bumpScale: 0.006,
        envMapIntensity: 1.05,
      })
    ),
    led: track(
      new THREE.MeshStandardMaterial({
        color: accentColor,
        emissive: accentColor,
        emissiveIntensity: 1.45,
        roughness: 0.35,
        metalness: 0.1,
      })
    ),
  };

  const geo = {
    bezel: track(new RoundedBoxGeometry(1.2, 0.78, 0.06, 3, 0.018)),
    screen: track(new THREE.PlaneGeometry(1.12, 0.7)),
    neck: track(new RoundedBoxGeometry(0.09, 0.34, 0.07, 2, 0.015)),
    stand: track(new RoundedBoxGeometry(0.46, 0.04, 0.28, 2, 0.012)),
    powerLed: track(new THREE.BoxGeometry(0.03, 0.022, 0.012)),
    deskTop: track(new RoundedBoxGeometry(2.6, 0.075, 0.85, 3, 0.02)),
    deskLeg: track(new RoundedBoxGeometry(0.08, 0.93, 0.78, 2, 0.015)),
    crossbar: track(new THREE.BoxGeometry(2.3, 0.05, 0.06)),
    keyboard: track(new RoundedBoxGeometry(0.86, 0.028, 0.26, 2, 0.008)),
    keyRow: track(new THREE.BoxGeometry(0.78, 0.008, 0.026)),
    tower: track(new RoundedBoxGeometry(0.36, 0.72, 0.66, 2, 0.02)),
    bracket: track(new RoundedBoxGeometry(0.6, 0.07, 0.14, 2, 0.015)),
  };

  return { mat, geo, screens };
}

function makeMonitor(assets, screenMat, withStand = true) {
  const { mat, geo } = assets;
  const monitor = new THREE.Group();
  monitor.add(new THREE.Mesh(geo.bezel, mat.bezel));

  const screen = new THREE.Mesh(geo.screen, screenMat);
  screen.position.z = 0.035;
  monitor.add(screen);

  const led = new THREE.Mesh(geo.powerLed, mat.led);
  led.position.set(0.51, -0.345, 0.036);
  monitor.add(led);

  if (withStand) {
    const neck = new THREE.Mesh(geo.neck, mat.trim);
    neck.position.set(0, -0.55, -0.02);
    monitor.add(neck);
    const stand = new THREE.Mesh(geo.stand, mat.trim);
    stand.position.set(0, -0.72, 0.02);
    monitor.add(stand);
  }
  return monitor;
}

export function buildAdminConsole({ assets, isMobile = false, registerHotspot }) {
  const { mat, geo, screens } = assets;
  const consoleGroup = new THREE.Group();

  const top = new THREE.Mesh(geo.deskTop, mat.desk);
  top.position.y = 0.95;
  top.castShadow = !isMobile;
  top.receiveShadow = true;
  consoleGroup.add(top);

  [-1.2, 1.2].forEach((x) => {
    const leg = new THREE.Mesh(geo.deskLeg, mat.desk);
    leg.position.set(x, 0.465, 0);
    leg.castShadow = !isMobile;
    leg.receiveShadow = true;
    consoleGroup.add(leg);
  });
  const crossbar = new THREE.Mesh(geo.crossbar, mat.trim);
  crossbar.position.set(0, 0.25, -0.3);
  consoleGroup.add(crossbar);

  // Under-desk tower node with power LED
  const tower = new THREE.Mesh(geo.tower, mat.desk);
  tower.position.set(-0.82, 0.36, -0.05);
  tower.castShadow = !isMobile;
  tower.receiveShadow = true;
  consoleGroup.add(tower);
  const towerLed = new THREE.Mesh(geo.powerLed, mat.led);
  towerLed.position.set(-0.62, 0.6, 0.282);
  consoleGroup.add(towerLed);

  // Keyboard with subtle key rows
  const keyboard = new THREE.Mesh(geo.keyboard, mat.trim);
  keyboard.position.set(0, 1.005, 0.22);
  consoleGroup.add(keyboard);
  [-0.06, 0, 0.06].forEach((z) => {
    const row = new THREE.Mesh(geo.keyRow, mat.desk);
    row.position.set(0, 1.022, 0.22 + z);
    consoleGroup.add(row);
  });

  // Dual angled Linux terminal monitors
  const leftMonitor = makeMonitor(assets, screens[0]);
  leftMonitor.position.set(-0.58, 1.73, -0.16);
  leftMonitor.rotation.y = 0.14;
  consoleGroup.add(leftMonitor);

  const rightMonitor = makeMonitor(assets, screens[1]);
  rightMonitor.position.set(0.58, 1.73, -0.16);
  rightMonitor.rotation.y = -0.14;
  consoleGroup.add(rightMonitor);

  if (registerHotspot) {
    registerHotspot(leftMonitor, 2, "CentOS · Shell Scripting");
  }
  return consoleGroup;
}

export function buildStatusMonitor({ assets }) {
  const { mat, geo, screens } = assets;
  const group = new THREE.Group();
  const monitor = makeMonitor(assets, screens[2], false);
  group.add(monitor);
  const bracket = new THREE.Mesh(geo.bracket, mat.trim);
  bracket.position.set(0, -0.42, -0.08);
  group.add(bracket);
  return group;
}

/**
 * Builds Chapter 02's extruded beveled obsidian gateway (02 // SYS_ADMIN · 2021)
 * matching the architectural silhouette of Chapters 01 & 03 before the server aisle.
 */
export function buildSysAdminGateway({ track, isMobile = false, registerHotspot }) {
  const portal = new THREE.Group();
  portal.position.set(0, 0, -64.8);

  const brushed = getBrushedMap(track, 3, 3);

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
  const bezelMat = track(
    new THREE.MeshStandardMaterial({
      color: new THREE.Color("#121a1e"),
      roughness: 0.56,
      metalness: 0.34,
      roughnessMap: brushed,
      envMapIntensity: 1.25,
    })
  );
  const ledMat = track(
    new THREE.MeshStandardMaterial({
      color: new THREE.Color("#EF4444"),
      emissive: new THREE.Color("#EF4444"),
      emissiveIntensity: 1.55,
      roughness: 0.35,
      metalness: 0.12,
    })
  );

  // Extruded beveled arch frame matching Chapters 01 & 03 silhouette
  const outerShape = new THREE.Shape();
  outerShape.moveTo(-4.46, 0.28);
  outerShape.lineTo(-4.46, 4.7);
  outerShape.quadraticCurveTo(-4.46, 5.06, -4.18, 5.33);
  outerShape.lineTo(-3.65, 5.82);
  outerShape.quadraticCurveTo(-3.38, 6.02, -3.0, 6.02);
  outerShape.lineTo(3.0, 6.02);
  outerShape.quadraticCurveTo(3.38, 6.02, 3.65, 5.82);
  outerShape.lineTo(4.18, 5.33);
  outerShape.quadraticCurveTo(4.46, 5.06, 4.46, 4.7);
  outerShape.lineTo(4.46, 0.28);

  outerShape.lineTo(3.4, 0.28);
  outerShape.lineTo(3.4, 4.18);
  outerShape.quadraticCurveTo(3.4, 4.44, 3.18, 4.64);
  outerShape.lineTo(2.86, 4.92);
  outerShape.quadraticCurveTo(2.66, 5.04, 2.38, 5.04);
  outerShape.lineTo(-2.38, 5.04);
  outerShape.quadraticCurveTo(-2.66, 5.04, -2.86, 4.92);
  outerShape.lineTo(-3.18, 4.64);
  outerShape.quadraticCurveTo(-3.4, 4.44, -3.4, 4.18);
  outerShape.lineTo(-3.4, 0.28);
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

  const plinthGeo = track(new RoundedBoxGeometry(1.5, 0.36, 1.46, 4, 0.08));
  const collarGeo = track(new RoundedBoxGeometry(1.16, 0.11, 1.06, 3, 0.025));
  const tickGeo = track(new RoundedBoxGeometry(0.08, 0.54, 0.06, 3, 0.022));
  const podGeo = track(new RoundedBoxGeometry(0.56, 0.08, 0.34, 3, 0.025));
  const lensGeo = track(new RoundedBoxGeometry(0.42, 0.02, 0.16, 2, 0.008));

  [-3.93, 3.93].forEach((x) => {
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

    const tick = new THREE.Mesh(tickGeo, ledMat);
    tick.position.set(x, 0.88, 0.56);
    portal.add(tick);

    const pod = new THREE.Mesh(podGeo, darkPlinthMat);
    pod.position.set(x, 0.04, 1.05);
    portal.add(pod);

    const podLens = new THREE.Mesh(lensGeo, ledMat);
    podLens.position.set(x, 0.085, 1.05);
    portal.add(podLens);
  });

  const crown = new THREE.Mesh(
    track(new RoundedBoxGeometry(5.45, 0.24, 1.12, 4, 0.06)),
    darkPlinthMat
  );
  crown.position.set(0, 6.12, 0);
  portal.add(crown);

  // Continuous inner LED trim (transitions red -> emerald)
  const ledPoints = [
    new THREE.Vector3(-3.4, 0.42, 0.5),
    new THREE.Vector3(-3.4, 4.28, 0.5),
    new THREE.Vector3(-2.7, 4.98, 0.5),
    new THREE.Vector3(2.7, 4.98, 0.5),
    new THREE.Vector3(3.4, 4.28, 0.5),
    new THREE.Vector3(3.4, 0.42, 0.5),
  ];
  for (let i = 0; i < ledPoints.length - 1; i++) {
    const a = ledPoints[i];
    const b = ledPoints[i + 1];
    const len = a.distanceTo(b);
    const seg = new THREE.Mesh(
      track(new RoundedBoxGeometry(len + 0.04, 0.055, 0.055, 3, 0.02)),
      ledMat
    );
    seg.position.copy(a).add(b).multiplyScalar(0.5);
    seg.rotation.z = Math.atan2(b.y - a.y, b.x - a.x);
    portal.add(seg);
  }

  const addPlaque = (w, h, canvas, x, y, z) => {
    const tex = track(new THREE.CanvasTexture(canvas));
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 8;
    const mat = track(
      new THREE.MeshPhysicalMaterial({
        color: new THREE.Color("#2b323d"),
        map: tex,
        emissiveMap: tex,
        emissive: new THREE.Color("#ffffff"),
        emissiveIntensity: 0.72,
        roughness: 0.85,
        metalness: 0.0,
        clearcoat: 0.0,
        envMapIntensity: 0.08,
        transparent: true,
        opacity: 0.96,
        side: THREE.FrontSide,
      })
    );
    const p = new THREE.Group();
    p.add(new THREE.Mesh(track(new RoundedBoxGeometry(w + 0.1, h + 0.1, 0.05, 4, 0.03)), bezelMat));
    const faceGeo = track(new THREE.PlaneGeometry(w, h));
    const front = new THREE.Mesh(faceGeo, mat);
    front.position.z = 0.031;
    p.add(front);
    const back = new THREE.Mesh(faceGeo, mat);
    back.position.z = -0.031;
    back.rotation.y = Math.PI;
    p.add(back);
    p.position.set(x, y, z);
    portal.add(p);
    return p;
  };

  const headerPlaque = addPlaque(
    4.3,
    0.54,
    makeHeaderPlaqueCanvas("02 // SYS_ADMIN · 2021", "#22c55e"),
    0,
    5.56,
    0.56
  );
  addPlaque(0.64, 0.56, makeBadgeCanvas("SSH", "#22c55e"), -3.93, 2.55, 0.56);
  addPlaque(0.64, 0.56, makeBadgeCanvas("VPS", "#4ade80"), 3.93, 2.55, 0.56);

  const gateLight = new THREE.PointLight("#EF4444", 10.5, 16, 1.8);
  gateLight.position.set(0, 4.58, 0.12);
  portal.add(gateLight);

  const bounceLight = new THREE.PointLight("#EF4444", 3.2, 11.0, 1.8);
  bounceLight.position.set(0, 1.65, 2.4);
  portal.add(bounceLight);

  const beamTex = track(new THREE.CanvasTexture(makeBeamHazeCanvas()));
  const beamMat = track(
    new THREE.MeshBasicMaterial({
      map: beamTex,
      color: new THREE.Color("#EF4444"),
      transparent: true,
      opacity: 0.12,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
    })
  );
  [-1.3, 1.3].forEach((lx) => {
    const beam = new THREE.Mesh(track(new THREE.PlaneGeometry(2.2, 3.2)), beamMat);
    beam.position.set(lx * 1.05, 2.6, 0.03);
    beam.rotation.y = lx * 0.12;
    portal.add(beam);

    const lamp = new THREE.Mesh(
      track(new RoundedBoxGeometry(0.26, 0.03, 0.12, 2, 0.01)),
      ledMat
    );
    lamp.position.set(lx, 5.0, 0.04);
    lamp.scale.setScalar(0.85);
    portal.add(lamp);
  });

  const poolTex = track(new THREE.CanvasTexture(makeRadialPoolCanvas()));
  const floorPoolMat = track(
    new THREE.MeshBasicMaterial({
      map: poolTex,
      color: new THREE.Color("#EF4444"),
      transparent: true,
      opacity: 0.42,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })
  );
  const floorPool = new THREE.Mesh(
    track(new THREE.CircleGeometry(4.4, 48)).rotateX(-Math.PI / 2),
    floorPoolMat
  );
  floorPool.position.set(0, 0.012, 0);
  portal.add(floorPool);

  // Overhead perforated cable ladder trays running backward over the server aisle rows
  const traySideGeo = track(new RoundedBoxGeometry(0.06, 0.09, 16.5, 2, 0.015));
  const trayRungGeo = track(new RoundedBoxGeometry(0.62, 0.035, 0.07, 2, 0.01));
  [-5.0, 5.0].forEach((tx) => {
    [-0.28, 0.28].forEach((dx) => {
      const rail = new THREE.Mesh(traySideGeo, darkPlinthMat);
      rail.position.set(tx + dx, 4.89, -11.5);
      portal.add(rail);
    });
    for (let rz = -3.8; rz >= -19.2; rz -= 1.4) {
      const rung = new THREE.Mesh(trayRungGeo, matteObsidianMat);
      rung.position.set(tx, 4.86, rz);
      portal.add(rung);
    }
  });

  if (registerHotspot) {
    registerHotspot(headerPlaque, 2, "02 // SYS_ADMIN · 2021");
    registerHotspot(portalFrame, 2, "System Administrator");
  }

  return { portal, ledMat, beamMat, gateLight, bounceLight, floorPoolMat };
}
