import * as THREE from "three";

function distToSegment(p, a, b, outClosest) {
  const ab = b.clone().sub(a);
  const lenSq = ab.lengthSq();
  if (lenSq < 1e-8) {
    outClosest.copy(a);
    return p.distanceTo(a);
  }
  const t = THREE.MathUtils.clamp(p.clone().sub(a).dot(ab) / lenSq, 0, 1);
  outClosest.copy(a).addScaledVector(ab, t);
  return p.distanceTo(outClosest);
}

/**
 * Procedurally converts a static symmetrical A-pose character mesh (e.g. Hunyuan3D white_mesh.glb)
 * into a 10-bone THREE.SkinnedMesh with uniform hip-to-thigh slice blending and clean
 * arm/hand isolation so legs stride cleanly without crotch pinching or stretched hands.
 */
export function convertCustomMeshToSkinned(mesh, material) {
  const geom = mesh.geometry.clone();
  geom.computeBoundingBox();
  const box = geom.boundingBox;
  const size = new THREE.Vector3();
  const center = new THREE.Vector3();
  box.getSize(size);
  box.getCenter(center);

  // Normalize geometry into upright metric space: feet at y = 0, height = 1.80m, centered in X/Z
  const s = size.y > 0 ? 1.80 / size.y : 1;
  geom.translate(-center.x, -box.min.y, -center.z);
  geom.scale(s, s, s);

  // Smooth C1 tuck of the baked-in Hunyuan3D front-left clay pouch onto the mirrored torso ellipse
  // + gentle Laplacian face smoothing and sculpted eyewear-ridge flattening so real 3D glasses fit cleanly
  const normPos = geom.attributes.position;
  for (let i = 0; i < normPos.count; i++) {
    const vx = normPos.getX(i);
    const vy = normPos.getY(i);
    const vz = normPos.getZ(i);
    if (vy > 0.76 && vy < 1.22 && vx > 0.02 && vx < 0.27 && vz > 0.02) {
      const wy =
        THREE.MathUtils.smoothstep(vy, 0.76, 0.85) *
        (1 - THREE.MathUtils.smoothstep(vy, 1.08, 1.22));
      const wx =
        THREE.MathUtils.smoothstep(vx, 0.02, 0.08) *
        (1 - THREE.MathUtils.smoothstep(vx, 0.21, 0.27));
      const wz = THREE.MathUtils.smoothstep(vz, 0.02, 0.10);
      const w = wy * wx * wz;
      if (w > 0.001) {
        const clampedX = Math.min(vx, 0.195);
        const zEll = 0.172 * Math.sqrt(Math.max(0, 1 - Math.min(1, (clampedX / 0.195) ** 2)));
        if (vz > zEll) {
          normPos.setZ(i, THREE.MathUtils.lerp(vz, zEll, w * 0.92));
        }
        if (vx > 0.185) {
          normPos.setX(i, THREE.MathUtils.lerp(vx, 0.185, w * 0.75));
        }
      }
    }
  }

  const indexAttr = geom.index;
  if (indexAttr) {
    const idxArr = indexAttr.array;
    const sumX = new Float32Array(normPos.count);
    const sumY = new Float32Array(normPos.count);
    const sumZ = new Float32Array(normPos.count);
    const cnt = new Uint16Array(normPos.count);
    for (let t = 0; t < idxArr.length; t += 3) {
      const a = idxArr[t];
      const b = idxArr[t + 1];
      const c = idxArr[t + 2];
      const ax = normPos.getX(a), ay = normPos.getY(a), az = normPos.getZ(a);
      const bx = normPos.getX(b), by = normPos.getY(b), bz = normPos.getZ(b);
      const cx = normPos.getX(c), cy = normPos.getY(c), cz = normPos.getZ(c);
      sumX[a] += bx + cx; sumY[a] += by + cy; sumZ[a] += bz + cz; cnt[a] += 2;
      sumX[b] += ax + cx; sumY[b] += ay + cy; sumZ[b] += az + cz; cnt[b] += 2;
      sumX[c] += ax + bx; sumY[c] += ay + by; sumZ[c] += az + bz; cnt[c] += 2;
    }
    for (let i = 0; i < normPos.count; i++) {
      if (!cnt[i]) continue;
      let vx = normPos.getX(i);
      let vy = normPos.getY(i);
      let vz = normPos.getZ(i);
      if (vy > 1.48 && vy < 1.71 && vz > 0.042 && Math.abs(vx) < 0.126) {
        const isNose = Math.abs(vx) < 0.022 && vy > 1.555 && vy < 1.625;
        const isMouthPucker = Math.abs(vx) < 0.048 && vy > 1.505 && vy < 1.558 && vz > 0.12;
        const wSmooth = isNose ? 0.12 : isMouthPucker ? 0.78 : 0.54;
        vx = THREE.MathUtils.lerp(vx, sumX[i] / cnt[i], wSmooth);
        vy = THREE.MathUtils.lerp(vy, sumY[i] / cnt[i], wSmooth);
        vz = THREE.MathUtils.lerp(vz, sumZ[i] / cnt[i], wSmooth);
      }
      if (vy > 1.575 && vy < 1.668 && Math.abs(vx) > 0.020 && Math.abs(vx) < 0.128 && vz > 0.126) {
        const wy = THREE.MathUtils.smoothstep(vy, 1.575, 1.600) * (1 - THREE.MathUtils.smoothstep(vy, 1.644, 1.668));
        const wx = THREE.MathUtils.smoothstep(Math.abs(vx), 0.020, 0.032) * (1 - THREE.MathUtils.smoothstep(Math.abs(vx), 0.106, 0.128));
        vz = THREE.MathUtils.lerp(vz, 0.132, wy * wx * 0.90);
      }
      normPos.setXYZ(i, vx, vy, vz);
    }
  }
  geom.computeVertexNormals();

  // Joint pivot coordinates in normalized upright metric space (+Z = front, +X = character left)
  const pts = {
    hips: new THREE.Vector3(0, 0.80, 0),
    spine: new THREE.Vector3(0, 1.08, 0),
    lShoulder: new THREE.Vector3(0.19, 1.38, 0.01),
    lElbow: new THREE.Vector3(0.34, 1.15, 0.01),
    lWrist: new THREE.Vector3(0.49, 0.84, 0.03),
    rShoulder: new THREE.Vector3(-0.19, 1.38, 0.01),
    rElbow: new THREE.Vector3(-0.34, 1.15, 0.01),
    rWrist: new THREE.Vector3(-0.49, 0.84, 0.03),
    lHip: new THREE.Vector3(0.095, 0.74, 0),
    lKnee: new THREE.Vector3(0.12, 0.45, 0.01),
    lAnkle: new THREE.Vector3(0.135, 0.05, 0),
    rHip: new THREE.Vector3(-0.095, 0.74, 0),
    rKnee: new THREE.Vector3(-0.12, 0.45, 0.01),
    rAnkle: new THREE.Vector3(-0.135, 0.05, 0),
  };

  const hips = new THREE.Bone();
  hips.name = "CustomHips";
  hips.position.copy(pts.hips);

  const spine = new THREE.Bone();
  spine.name = "CustomSpine";
  spine.position.copy(pts.spine).sub(pts.hips);
  hips.add(spine);

  const leftArm = new THREE.Bone();
  leftArm.name = "CustomLeftArm";
  leftArm.position.copy(pts.lShoulder).sub(pts.spine);
  spine.add(leftArm);

  const leftForeArm = new THREE.Bone();
  leftForeArm.name = "CustomLeftForeArm";
  leftForeArm.position.copy(pts.lElbow).sub(pts.lShoulder);
  leftArm.add(leftForeArm);

  const rightArm = new THREE.Bone();
  rightArm.name = "CustomRightArm";
  rightArm.position.copy(pts.rShoulder).sub(pts.spine);
  spine.add(rightArm);

  const rightForeArm = new THREE.Bone();
  rightForeArm.name = "CustomRightForeArm";
  rightForeArm.position.copy(pts.rElbow).sub(pts.rShoulder);
  rightArm.add(rightForeArm);

  const leftUpLeg = new THREE.Bone();
  leftUpLeg.name = "CustomLeftUpLeg";
  leftUpLeg.position.copy(pts.lHip).sub(pts.hips);
  hips.add(leftUpLeg);

  const leftLeg = new THREE.Bone();
  leftLeg.name = "CustomLeftLeg";
  leftLeg.position.copy(pts.lKnee).sub(pts.lHip);
  leftUpLeg.add(leftLeg);

  const rightUpLeg = new THREE.Bone();
  rightUpLeg.name = "CustomRightUpLeg";
  rightUpLeg.position.copy(pts.rHip).sub(pts.hips);
  hips.add(rightUpLeg);

  const rightLeg = new THREE.Bone();
  rightLeg.name = "CustomRightLeg";
  rightLeg.position.copy(pts.rKnee).sub(pts.rHip);
  rightUpLeg.add(rightLeg);

  const bones = [
    hips,         // 0
    spine,        // 1
    leftArm,      // 2
    leftForeArm,  // 3
    rightArm,     // 4
    rightForeArm, // 5
    leftUpLeg,    // 6
    leftLeg,      // 7
    rightUpLeg,   // 8
    rightLeg,     // 9
  ];

  const posAttr = geom.attributes.position;
  const count = posAttr.count;
  const skinIndices = new Float32Array(count * 4);
  const skinWeights = new Float32Array(count * 4);
  const v = new THREE.Vector3();
  const tmp = new THREE.Vector3();

  for (let i = 0; i < count; i++) {
    v.fromBufferAttribute(posAttr, i);
    const weights = new Float32Array(bones.length);

    // Check arms & hanging hands FIRST across y ∈ [0.68, 1.47] using clean ribcage clearance
    const inLeftArmZone = v.x > 0.19 && v.y > 0.68 && v.y < 1.47 && (v.y > 1.04 || v.x > 0.27);
    const inRightArmZone = v.x < -0.19 && v.y > 0.68 && v.y < 1.47 && (v.y > 1.04 || v.x < -0.27);

    if (inLeftArmZone) {
      const shoulderMix = v.y < 1.04 ? 1.0 : THREE.MathUtils.smoothstep(v.x, 0.19, 0.26);
      const dUpper = distToSegment(v, pts.lShoulder, pts.lElbow, tmp);
      const dFore = distToSegment(v, pts.lElbow, pts.lWrist, tmp);
      const foreMix = Math.exp(-dFore * 16) / (Math.exp(-dFore * 16) + Math.exp(-dUpper * 16) + 1e-6);
      weights[1] = 1 - shoulderMix;
      weights[2] = shoulderMix * (1 - foreMix);
      weights[3] = shoulderMix * foreMix;
    } else if (inRightArmZone) {
      const shoulderMix = v.y < 1.04 ? 1.0 : THREE.MathUtils.smoothstep(-v.x, 0.19, 0.26);
      const dUpper = distToSegment(v, pts.rShoulder, pts.rElbow, tmp);
      const dFore = distToSegment(v, pts.rElbow, pts.rWrist, tmp);
      const foreMix = Math.exp(-dFore * 16) / (Math.exp(-dFore * 16) + Math.exp(-dUpper * 16) + 1e-6);
      weights[1] = 1 - shoulderMix;
      weights[4] = shoulderMix * (1 - foreMix);
      weights[5] = shoulderMix * foreMix;
    } else if (v.y >= 0.85) {
      // Torso, hoodie & head
      const torsoBlend = THREE.MathUtils.smoothstep(v.y, 0.85, 0.98);
      weights[0] = 1 - torsoBlend;
      weights[1] = torsoBlend;
    } else {
      // Uniform waist/pelvis slice blend -> clean thigh split -> crisp smooth knee bend
      const hipBlend = THREE.MathUtils.smoothstep(v.y, 0.68, 0.85);
      const kneeBlend = 1 - THREE.MathUtils.smoothstep(v.y, 0.40, 0.52);
      const legBody = 1 - hipBlend;

      // Soft left/right split only within +-2.5cm of centerline
      const leftRatio = THREE.MathUtils.smoothstep(v.x, -0.025, 0.025);
      const rightRatio = 1 - leftRatio;

      weights[0] = hipBlend;
      weights[6] = legBody * leftRatio * (1 - kneeBlend);
      weights[7] = legBody * leftRatio * kneeBlend;
      weights[8] = legBody * rightRatio * (1 - kneeBlend);
      weights[9] = legBody * rightRatio * kneeBlend;
    }

    const entries = [];
    for (let b = 0; b < bones.length; b++) {
      if (weights[b] > 0.0001) entries.push([b, weights[b]]);
    }
    if (entries.length === 0) entries.push([0, 1]);
    entries.sort((a, b) => b[1] - a[1]);
    const top4 = entries.slice(0, 4);
    const sum = top4.reduce((acc, e) => acc + e[1], 0) || 1;

    for (let k = 0; k < 4; k++) {
      skinIndices[i * 4 + k] = top4[k] ? top4[k][0] : 0;
      skinWeights[i * 4 + k] = top4[k] ? top4[k][1] / sum : 0;
    }
  }

  geom.setAttribute("skinIndex", new THREE.Uint16BufferAttribute(skinIndices, 4));
  geom.setAttribute("skinWeight", new THREE.Float32BufferAttribute(skinWeights, 4));

  const skinned = new THREE.SkinnedMesh(geom, material);
  skinned.castShadow = true;
  skinned.receiveShadow = true;
  skinned.frustumCulled = false;

  const skeleton = new THREE.Skeleton(bones);
  skinned.add(hips);
  skinned.bind(skeleton);

  return {
    skinned,
    bones: {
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
    },
  };
}
