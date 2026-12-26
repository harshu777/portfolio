import * as THREE from "three";

/**
 * Deterministic native-scroll conductor mapping document scrollY into a continuous
 * fractional chapter state (0..N). Chapters 0..N-1 map to section anchor tops, while
 * scrolling past the final chapter (N-1 -> N) walks Harshal through Gate 04 into
 * the AI DevSecOps Sanctum.
 */
export class ScrollConductor {
  constructor(chapters, options = {}) {
    this.chapters = chapters;
    this.reducedMotion = Boolean(options.reducedMotion);
    this.anchors = [];
    this.targetProgress = 0;
    this.smoothProgress = 0;
    this.lastIndex = Math.max(0, chapters.length - 1);
    this.maxProgress = this.lastIndex + 1;
    this.endScroll = 1;

    const lastCh = chapters[this.lastIndex];
    this.finaleEnd = lastCh
      ? {
          ...lastCh,
          characterZ: -151.2,
          camera: {
            pos: [1.55, 2.38, -144.8],
            target: [-0.15, 2.32, -156.0],
            fov: 45,
            mobile: { pos: [0.9, 2.55, -142.2], target: [-0.1, 2.25, -155.8], fov: 56 },
          },
        }
      : null;
  }

  measureAnchors(sectionElements) {
    if (!sectionElements?.length) return;
    const scrollY = window.scrollY;
    this.anchors = sectionElements.map((el) => {
      const rect = el.getBoundingClientRect();
      return rect.top + scrollY;
    });
    for (let i = 1; i < this.anchors.length; i++) {
      if (this.anchors[i] <= this.anchors[i - 1]) {
        this.anchors[i] = this.anchors[i - 1] + 1;
      }
    }
    const lastAnchor = this.anchors[this.anchors.length - 1] ?? 0;
    const maxDocScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
    this.endScroll = Math.max(lastAnchor + 1, maxDocScroll);
    this.syncImmediate();
  }

  progressFromScroll(scrollY) {
    if (this.anchors.length < 2) return 0;
    const first = this.anchors[0];
    const last = this.anchors[this.anchors.length - 1];
    if (scrollY <= first) return 0;
    if (scrollY >= this.endScroll) return this.maxProgress;

    if (scrollY >= last) {
      const localT = (scrollY - last) / Math.max(1, this.endScroll - last);
      return this.lastIndex + THREE.MathUtils.clamp(localT, 0, 1);
    }

    for (let i = 0; i < this.anchors.length - 1; i++) {
      const start = this.anchors[i];
      const end = this.anchors[i + 1];
      if (scrollY >= start && scrollY <= end) {
        const localT = (scrollY - start) / Math.max(1, end - start);
        return i + THREE.MathUtils.clamp(localT, 0, 1);
      }
    }
    return 0;
  }

  scrollTargetForChapter(index) {
    const clamped = Math.max(0, Math.min(this.anchors.length - 1, index));
    return this.anchors[clamped] ?? 0;
  }

  syncImmediate() {
    this.targetProgress = this.progressFromScroll(window.scrollY);
    this.smoothProgress = this.targetProgress;
  }

  update(dt) {
    this.targetProgress = this.progressFromScroll(window.scrollY);
    if (this.reducedMotion) {
      this.smoothProgress = this.targetProgress;
    } else {
      const cappedDt = Math.min(dt, 1 / 30);
      this.smoothProgress = THREE.MathUtils.damp(
        this.smoothProgress,
        this.targetProgress,
        3.6,
        cappedDt
      );
    }
    return {
      target: this.targetProgress,
      smooth: this.smoothProgress,
    };
  }

  segmentState(progress = this.smoothProgress) {
    const clamped = THREE.MathUtils.clamp(progress, 0, this.maxProgress);
    if (clamped >= this.lastIndex && this.finaleEnd) {
      return {
        indexA: this.lastIndex,
        indexB: this.lastIndex,
        a: this.chapters[this.lastIndex],
        b: this.finaleEnd,
        t: THREE.MathUtils.clamp(clamped - this.lastIndex, 0, 1),
        nearestIndex: this.lastIndex,
      };
    }

    const i = Math.min(this.lastIndex - 1, Math.floor(clamped));
    const t = clamped - i;
    return {
      indexA: i,
      indexB: i + 1,
      a: this.chapters[i],
      b: this.chapters[i + 1],
      t,
      nearestIndex: Math.min(this.lastIndex, Math.round(this.targetProgress)),
    };
  }
}
