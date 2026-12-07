import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/examples/jsm/postprocessing/ShaderPass.js';

/**
 * Procedural Web Audio nocturnal ambient soundscape.
 * Starts muted; fades in/out on toggle and muffles via low-pass filter on hover.
 */
class AmbientAudioEngine {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.filter = null;
    this.isInitialized = false;
    this.isMuted = true;
    this.nodes = [];
  }

  init() {
    if (this.isInitialized) return;
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      this.ctx = new AudioCtx();

      this.filter = this.ctx.createBiquadFilter();
      this.filter.type = 'lowpass';
      this.filter.frequency.value = 1800;
      this.filter.Q.value = 0.7;

      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0.0;

      this.filter.connect(this.masterGain);
      this.masterGain.connect(this.ctx.destination);

      // Warm nocturnal harmonic chord (D2, A2, E3, F#3, A3)
      const freqs = [73.42, 110.0, 164.81, 185.0, 220.0];
      freqs.forEach((freq, i) => {
        const osc = this.ctx.createOscillator();
        const oscGain = this.ctx.createGain();
        osc.type = i < 2 ? 'sine' : 'triangle';
        osc.frequency.value = freq;
        osc.detune.value = (i % 2 === 0 ? 1 : -1) * (3 + i * 1.5);
        oscGain.gain.value = i < 2 ? 0.09 : 0.025;

        // Slow breathing LFO per voice
        const lfo = this.ctx.createOscillator();
        const lfoGain = this.ctx.createGain();
        lfo.frequency.value = 0.07 + i * 0.023;
        lfoGain.gain.value = oscGain.gain.value * 0.45;
        lfo.connect(lfoGain);
        lfoGain.connect(oscGain.gain);

        osc.connect(oscGain);
        oscGain.connect(this.filter);
        osc.start();
        lfo.start();
        this.nodes.push(osc, lfo);
      });

      this.isInitialized = true;
    } catch {
      this.isInitialized = false;
    }
  }

  toggleMute() {
    if (!this.isInitialized) this.init();
    if (!this.ctx || !this.masterGain) return true;

    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }

    this.isMuted = !this.isMuted;
    const now = this.ctx.currentTime;
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setValueAtTime(this.masterGain.gain.value, now);
    this.masterGain.gain.linearRampToValueAtTime(this.isMuted ? 0.0 : 0.42, now + 0.8);
    return this.isMuted;
  }

  setMuffled(muffled) {
    if (!this.ctx || !this.filter) return;
    const now = this.ctx.currentTime;
    this.filter.frequency.cancelScheduledValues(now);
    this.filter.frequency.setValueAtTime(this.filter.frequency.value, now);
    this.filter.frequency.exponentialRampToValueAtTime(muffled ? 260 : 1800, now + 0.9);
  }

  dispose() {
    if (this.ctx) {
      this.ctx.close().catch(() => {});
      this.ctx = null;
    }
  }
}

const SplitVignetteShader = {
  uniforms: {
    tDiffuse: { value: null },
    uTime: { value: 0 },
    uSpeed: { value: 0 },
    uResolution: { value: new THREE.Vector2(1, 1) },
  },
  vertexShader: /* glsl */ `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: /* glsl */ `
    uniform sampler2D tDiffuse;
    uniform float uTime;
    uniform float uSpeed;
    varying vec2 vUv;

    float rand(vec2 co) {
      return fract(sin(dot(co.xy, vec2(12.9898, 78.233))) * 43758.5453);
    }

    void main() {
      vec2 center = vUv - 0.5;
      float dist = length(center);

      // Subtle chromatic RGB split that increases slightly with speed
      float split = (0.0012 + min(uSpeed * 0.015, 0.004)) * dist;
      float r = texture2D(tDiffuse, vUv + center * split).r;
      float g = texture2D(tDiffuse, vUv).g;
      float b = texture2D(tDiffuse, vUv - center * split).b;
      vec3 col = vec3(r, g, b);

      // Subtle film grain
      float noise = (rand(vUv + fract(uTime * 0.13)) - 0.5) * 0.028;
      col += noise;

      // Vignette tightening with movement speed
      float vigStrength = 0.58 + min(uSpeed * 1.4, 0.28);
      float vig = smoothstep(0.95, 0.25, dist * (1.0 + vigStrength * 0.45));
      col *= mix(0.28, 1.0, vig);

      gl_FragColor = vec4(col, 1.0);
    }
  `,
};

const FLOWER_VERTEX_SHADER = /* glsl */ `
  attribute float aSize;
  attribute float aPhase;
  attribute float aKind; // 0 = flower, 1 = leaf
  attribute vec3 aColor;
  attribute vec3 aDisperse;

  uniform float uTime;
  uniform float uPixelRatio;
  uniform float uHover;
  uniform vec2 uMouse; // NDC -1..1
  uniform vec2 uAspect;

  varying vec3 vColor;
  varying float vAlpha;
  varying float vKind;
  varying float vGlow;
  varying float vPhase;

  void main() {
    vKind = aKind;
    vPhase = aPhase;

    // Gentle breeze sway
    vec3 pos = position;
    float sway = sin(uTime * 0.8 + aPhase * 6.2831) * 0.14;
    pos.x += sway;
    pos.z += cos(uTime * 0.65 + aPhase * 4.1) * 0.1;

    // Hover dispersion outward into floating glowing particles
    float hoverEase = smoothstep(0.0, 1.0, uHover);
    pos += aDisperse * hoverEase * (1.2 + 0.4 * sin(uTime * 1.3 + aPhase * 10.0));
    pos.y += hoverEase * (0.8 + 0.6 * aPhase);

    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    float camDist = -mvPosition.z;

    // Project to NDC for screen-space mouse repulsion & glow
    vec4 clipPos = projectionMatrix * mvPosition;
    vec2 ndc = clipPos.xy / max(clipPos.w, 0.001);
    vec2 diff = (ndc - uMouse) * uAspect;
    float mouseDist = length(diff);

    float pushRadius = 0.38;
    float pushStrength = smoothstep(pushRadius, 0.0, mouseDist);
    vec2 pushDir = mouseDist > 0.0001 ? normalize(diff) : vec2(0.0);

    // Push points away from cursor in view space
    mvPosition.xy += pushDir * pushStrength * 1.45 * (1.0 - hoverEase * 0.4);

    // Flowers bloom from small to full size as they approach the camera; leaves grow further back
    float bloomCurve = aKind < 0.5
      ? smoothstep(52.0, 7.0, camDist)
      : smoothstep(65.0, 18.0, camDist) * 0.85;

    float nearFade = smoothstep(1.2, 4.5, camDist);
    float farFade = smoothstep(75.0, 26.0, camDist);

    vGlow = pushStrength;
    vColor = mix(aColor, vec3(0.98, 0.95, 0.86), pushStrength * 0.7 + hoverEase * 0.35);
    vAlpha = nearFade * farFade * (0.45 + 0.55 * bloomCurve);

    float pointSize = aSize * (0.3 + 0.9 * bloomCurve + pushStrength * 0.45 + hoverEase * 0.35);
    gl_PointSize = clamp(pointSize * uPixelRatio * (180.0 / max(camDist, 1.0)), 1.0, 68.0);
    gl_Position = projectionMatrix * mvPosition;
  }
`;

const FLOWER_FRAGMENT_SHADER = /* glsl */ `
  varying vec3 vColor;
  varying float vAlpha;
  varying float vKind;
  varying float vGlow;
  varying float vPhase;

  void main() {
    vec2 uv = gl_PointCoord - 0.5;
    float r = length(uv);
    if (r > 0.5) discard;

    float angle = atan(uv.y, uv.x) + vPhase * 6.2831;
    float shape = 0.0;

    if (vKind < 0.5) {
      // 5-petal luminous night flower + soft glowing core
      float petals = 0.32 + 0.14 * cos(angle * 5.0);
      float petalMask = smoothstep(petals, petals * 0.35, r);
      float core = smoothstep(0.16, 0.0, r);
      float halo = exp(-r * 6.5) * 0.55;
      shape = max(petalMask * 0.85, core) + halo;
    } else {
      // Soft nocturnal leaf / grass blade glow
      float blade = smoothstep(0.36, 0.08, abs(uv.x) * 1.4 + abs(uv.y) * 0.7);
      float halo = exp(-r * 7.5) * 0.35;
      shape = blade * 0.6 + halo;
    }

    float alpha = shape * vAlpha * (0.75 + vGlow * 0.65);
    if (alpha < 0.01) discard;

    vec3 finalCol = vColor * (0.9 + vGlow * 0.85);
    gl_FragColor = vec4(finalCol, alpha);
  }
`;

const DUST_VERTEX_SHADER = /* glsl */ `
  attribute float aSize;
  attribute float aPhase;
  uniform float uTime;
  uniform float uPixelRatio;
  varying float vAlpha;

  void main() {
    vec3 pos = position;
    pos.y += sin(uTime * 0.45 + aPhase * 6.2831) * 0.6;
    pos.x += cos(uTime * 0.32 + aPhase * 5.1) * 0.45;

    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    float dist = -mvPosition.z;
    vAlpha = smoothstep(65.0, 12.0, dist) * smoothstep(1.5, 6.0, dist) * 0.45;
    gl_PointSize = clamp(aSize * uPixelRatio * (110.0 / max(dist, 1.0)), 1.0, 16.0);
    gl_Position = projectionMatrix * mvPosition;
  }
`;

const DUST_FRAGMENT_SHADER = /* glsl */ `
  varying float vAlpha;
  void main() {
    float r = length(gl_PointCoord - 0.5);
    if (r > 0.5) discard;
    float glow = exp(-r * 7.0);
    gl_FragColor = vec4(0.96, 0.93, 0.85, glow * vAlpha);
  }
`;

export class NightFlowerValley {
  constructor(container, { onLoaded, onIntroDone } = {}) {
    this.container = container;
    this.onLoaded = onLoaded;
    this.onIntroDone = onIntroDone;
    this.audio = new AmbientAudioEngine();

    this.reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.isDisposed = false;
    this.isVisible = true;
    this.introTriggered = false;
    this.startTime = performance.now();
    this.lastTime = this.startTime;

    // Camera flight & virtual scroller state
    this.pathProgress = 0;
    this.targetProgress = 0;
    this.scrollVelocity = 0;
    this.hoverTarget = 0;
    this.hoverValue = 0;

    // Mouse / pointer NDC
    this.mouseTarget = new THREE.Vector2(99, 99);
    this.mouseCurrent = new THREE.Vector2(99, 99);

    this._initScene();
    this._initPath();
    this._initValleyParticles();
    this._initDust();
    this._initPostProcessing();
    this._bindEvents();

    // Trigger loaded after first render
    this._renderFrame(performance.now());
    if (this.onLoaded) {
      requestAnimationFrame(() => this.onLoaded());
    }

    this._animate = this._animate.bind(this);
    this.rafId = requestAnimationFrame(this._animate);
  }

  _terrainHeight(x, z) {
    // Central valley depression with rolling side ridges
    const valleyWall = Math.pow(Math.abs(x) * 0.085, 1.65) * 2.4;
    const undulation =
      Math.sin(x * 0.14 + z * 0.08) * 1.1 +
      Math.cos(z * 0.11 - x * 0.09) * 0.85 +
      Math.sin(x * 0.31 + z * 0.27) * 0.3;
    return valleyWall + undulation - 2.2;
  }

  _initScene() {
    const width = this.container.clientWidth || window.innerWidth;
    const height = this.container.clientHeight || window.innerHeight;

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x000000);
    this.scene.fog = new THREE.FogExp2(0x020304, 0.022);

    this.camera = new THREE.PerspectiveCamera(52, width / height, 0.1, 140);

    this.renderer = new THREE.WebGLRenderer({
      antialias: false,
      powerPreference: 'high-performance',
      alpha: false,
    });
    this.renderer.setSize(width, height);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.05;

    const canvasHost = this.container.querySelector('.js-canvas-container') || this.container;
    canvasHost.appendChild(this.renderer.domElement);
  }

  _initPath() {
    // Closed looping 3D flight path winding gently through the valley
    const points = [
      new THREE.Vector3(0, 1.6, 36),
      new THREE.Vector3(-4.5, 1.9, 18),
      new THREE.Vector3(3.8, 1.4, 0),
      new THREE.Vector3(-3.2, 1.8, -18),
      new THREE.Vector3(4.2, 2.1, -36),
      new THREE.Vector3(-2.0, 2.5, -52),
      new THREE.Vector3(-8.0, 3.0, -32),
      new THREE.Vector3(-9.5, 2.8, 4),
      new THREE.Vector3(-5.5, 2.2, 28),
    ];
    this.cameraPath = new THREE.CatmullRomCurve3(points, true, 'catmullrom', 0.5);
  }

  _initValleyParticles() {
    const flowerCount = 6800;
    const leafCount = 5200;
    const total = flowerCount + leafCount;

    const positions = new Float32Array(total * 3);
    const sizes = new Float32Array(total);
    const phases = new Float32Array(total);
    const kinds = new Float32Array(total);
    const colors = new Float32Array(total * 3);
    const disperse = new Float32Array(total * 3);

    const palette = [
      new THREE.Color('#f5efe2'), // cream
      new THREE.Color('#efe2c4'), // warm ivory
      new THREE.Color('#e6c98c'), // soft gold
      new THREE.Color('#d8e2d0'), // moonlit sage
      new THREE.Color('#f7f4eb'), // starlight white
    ];
    const leafColorA = new THREE.Color('#203326');
    const leafColorB = new THREE.Color('#3d5743');

    for (let i = 0; i < total; i++) {
      const isFlower = i < flowerCount;
      const x = (Math.random() - 0.5) * 58;
      const z = (Math.random() - 0.5) * 124 - 10;
      const y = this._terrainHeight(x, z) + (isFlower ? Math.random() * 0.65 : Math.random() * 0.25);

      positions[i * 3] = x;
      positions[i * 3 + 1] = y;
      positions[i * 3 + 2] = z;

      sizes[i] = isFlower ? 1.5 + Math.random() * 2.6 : 1.1 + Math.random() * 1.8;
      phases[i] = Math.random();
      kinds[i] = isFlower ? 0.0 : 1.0;

      const c = isFlower
        ? palette[Math.floor(Math.random() * palette.length)]
        : leafColorA.clone().lerp(leafColorB, Math.random());

      colors[i * 3] = c.r;
      colors[i * 3 + 1] = c.g;
      colors[i * 3 + 2] = c.b;

      // Outward/upward dispersion vector on hover
      const angle = Math.random() * Math.PI * 2;
      const radius = 1.2 + Math.random() * 3.8;
      disperse[i * 3] = Math.cos(angle) * radius;
      disperse[i * 3 + 1] = 1.0 + Math.random() * 3.4;
      disperse[i * 3 + 2] = Math.sin(angle) * radius;
    }

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));
    geometry.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1));
    geometry.setAttribute('aKind', new THREE.BufferAttribute(kinds, 1));
    geometry.setAttribute('aColor', new THREE.BufferAttribute(colors, 3));
    geometry.setAttribute('aDisperse', new THREE.BufferAttribute(disperse, 3));

    const width = this.container.clientWidth || window.innerWidth;
    const height = this.container.clientHeight || window.innerHeight;

    this.flowerMaterial = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uPixelRatio: { value: Math.min(window.devicePixelRatio || 1, 2) },
        uHover: { value: 0 },
        uMouse: { value: new THREE.Vector2(99, 99) },
        uAspect: { value: new THREE.Vector2(width / Math.max(height, 1), 1) },
      },
      vertexShader: FLOWER_VERTEX_SHADER,
      fragmentShader: FLOWER_FRAGMENT_SHADER,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });

    this.flowerPoints = new THREE.Points(geometry, this.flowerMaterial);
    this.scene.add(this.flowerPoints);
  }

  _initDust() {
    const dustCount = 550;
    const positions = new Float32Array(dustCount * 3);
    const sizes = new Float32Array(dustCount);
    const phases = new Float32Array(dustCount);

    for (let i = 0; i < dustCount; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 44;
      positions[i * 3 + 1] = Math.random() * 12 - 1;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 110 - 8;
      sizes[i] = 0.8 + Math.random() * 1.4;
      phases[i] = Math.random();
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));
    geo.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1));

    this.dustMaterial = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uPixelRatio: { value: Math.min(window.devicePixelRatio || 1, 2) },
      },
      vertexShader: DUST_VERTEX_SHADER,
      fragmentShader: DUST_FRAGMENT_SHADER,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });

    this.scene.add(new THREE.Points(geo, this.dustMaterial));
  }

  _initPostProcessing() {
    const width = this.container.clientWidth || window.innerWidth;
    const height = this.container.clientHeight || window.innerHeight;

    this.composer = new EffectComposer(this.renderer);
    this.composer.addPass(new RenderPass(this.scene, this.camera));

    this.bloomPass = new UnrealBloomPass(
      new THREE.Vector2(width, height),
      0.52, // strength
      0.65, // radius
      0.22  // threshold
    );
    this.composer.addPass(this.bloomPass);

    this.vignettePass = new ShaderPass(SplitVignetteShader);
    this.composer.addPass(this.vignettePass);
  }

  _bindEvents() {
    this._onResize = () => {
      if (this.isDisposed) return;
      const w = this.container.clientWidth || window.innerWidth;
      const h = this.container.clientHeight || window.innerHeight;
      const pr = Math.min(window.devicePixelRatio || 1, 2);

      this.camera.aspect = w / Math.max(h, 1);
      this.camera.updateProjectionMatrix();

      this.renderer.setSize(w, h);
      this.renderer.setPixelRatio(pr);
      this.composer.setSize(w, h);
      this.bloomPass.setSize(w, h);

      this.flowerMaterial.uniforms.uPixelRatio.value = pr;
      this.flowerMaterial.uniforms.uAspect.value.set(w / Math.max(h, 1), 1);
      this.dustMaterial.uniforms.uPixelRatio.value = pr;
    };

    this._onPointerMove = (e) => {
      const w = window.innerWidth || 1;
      const h = window.innerHeight || 1;
      this.mouseTarget.set((e.clientX / w) * 2 - 1, -(e.clientY / h) * 2 + 1);
    };

    this._onPointerLeave = () => {
      this.mouseTarget.set(99, 99);
    };

    this._onScroll = () => {
      // Advance valley flight subtly as the user scrolls
      const scrollDelta = window.scrollY * 0.00018;
      this.targetProgress = scrollDelta;
      this.isVisible = window.scrollY < window.innerHeight * 1.25;
    };

    window.addEventListener('resize', this._onResize, { passive: true });
    window.addEventListener('pointermove', this._onPointerMove, { passive: true });
    window.addEventListener('pointerleave', this._onPointerLeave, { passive: true });
    window.addEventListener('scroll', this._onScroll, { passive: true });
  }

  startHoverTransition() {
    this.hoverTarget = 1;
    this.audio.setMuffled(true);
  }

  stopHoverTransition() {
    this.hoverTarget = 0;
    this.audio.setMuffled(false);
  }

  toggleAudio() {
    return this.audio.toggleMute();
  }

  _renderFrame(now) {
    const dt = Math.min((now - this.lastTime) / 1000, 0.05);
    this.lastTime = now;
    const elapsed = (now - this.startTime) / 1000;

    // Trigger UI reveal smoothly after initial intro frame
    if (!this.introTriggered && elapsed > 0.35) {
      this.introTriggered = true;
      if (this.onIntroDone) this.onIntroDone();
    }

    // Smooth hover transition
    this.hoverValue += (this.hoverTarget - this.hoverValue) * Math.min(1, dt * 3.2);

    // Idle forward drift (eases to a stop during hover transition)
    const driftSpeed = this.reducedMotion ? 0.0015 : 0.0085;
    const effectiveDrift = driftSpeed * (1 - this.hoverValue * 0.92);
    const prevProgress = this.pathProgress;
    this.targetProgress += effectiveDrift * dt;
    this.pathProgress += (this.targetProgress - this.pathProgress) * Math.min(1, dt * 4.5);
    this.scrollVelocity = Math.abs(this.pathProgress - prevProgress) / Math.max(dt, 0.001);

    const t = ((this.pathProgress % 1) + 1) % 1;
    const lookT = ((t + 0.032) % 1 + 1) % 1;

    const camPos = this.cameraPath.getPointAt(t);
    const lookPos = this.cameraPath.getPointAt(lookT);

    // Smooth mouse tracking for camera tilt
    if (this.mouseTarget.x < 10) {
      this.mouseCurrent.lerp(this.mouseTarget, Math.min(1, dt * 5.0));
    } else {
      this.mouseCurrent.lerp(new THREE.Vector2(0, 0), Math.min(1, dt * 2.0));
    }

    this.camera.position.copy(camPos);
    const tiltOffset = new THREE.Vector3(
      this.mouseCurrent.x * 1.6,
      this.mouseCurrent.y * 0.9 - 0.35,
      0
    );
    this.camera.lookAt(lookPos.add(tiltOffset));

    // Update uniforms
    this.flowerMaterial.uniforms.uTime.value = elapsed;
    this.flowerMaterial.uniforms.uHover.value = this.hoverValue;
    this.flowerMaterial.uniforms.uMouse.value.copy(
      this.mouseTarget.x < 10 ? this.mouseCurrent : this.mouseTarget
    );

    this.dustMaterial.uniforms.uTime.value = elapsed;
    this.vignettePass.uniforms.uTime.value = elapsed;
    this.vignettePass.uniforms.uSpeed.value = this.scrollVelocity;

    this.composer.render();
  }

  _animate(now) {
    if (this.isDisposed) return;
    this.rafId = requestAnimationFrame(this._animate);
    if (!this.isVisible || document.hidden) return;
    this._renderFrame(now);
  }

  dispose() {
    this.isDisposed = true;
    cancelAnimationFrame(this.rafId);
    window.removeEventListener('resize', this._onResize);
    window.removeEventListener('pointermove', this._onPointerMove);
    window.removeEventListener('pointerleave', this._onPointerLeave);
    window.removeEventListener('scroll', this._onScroll);
    this.audio.dispose();
    this.composer.dispose();
    this.renderer.dispose();
  }
}
