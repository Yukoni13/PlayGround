import * as THREE from 'three'
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js'
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js'
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js'
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js'
import { FXAAPass } from 'three/addons/postprocessing/FXAAPass.js'
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js'

/**
 * Camera motion blur by depth reprojection.
 * Reconstructs world position from the scene depth, projects it with the
 * previous frame's view-projection and blurs along the resulting velocity.
 */
const MotionBlurShader = {
  name: 'RafaleMotionBlur',
  uniforms: {
    tDiffuse: { value: null },
    tDepth: { value: null },
    uInvViewProj: { value: new THREE.Matrix4() },
    uPrevViewProj: { value: new THREE.Matrix4() },
    uStrength: { value: 0.42 },
    uMaxBlur: { value: 0.014 },
    uEnabled: { value: 1 },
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
    uniform sampler2D tDepth;
    uniform mat4 uInvViewProj;
    uniform mat4 uPrevViewProj;
    uniform float uStrength;
    uniform float uMaxBlur;
    uniform float uEnabled;
    varying vec2 vUv;

    void main() {
      vec4 base = texture2D(tDiffuse, vUv);
      if (uEnabled < 0.5) { gl_FragColor = base; return; }

      float depth = texture2D(tDepth, vUv).x;
      vec4 world = uInvViewProj * vec4(vUv * 2.0 - 1.0, depth * 2.0 - 1.0, 1.0);
      world /= max(abs(world.w), 1e-5) * sign(world.w + 1e-9);
      vec4 prev = uPrevViewProj * vec4(world.xyz, 1.0);
      vec2 prevUv = prev.xy / max(abs(prev.w), 1e-5) * sign(prev.w + 1e-9) * 0.5 + 0.5;
      vec2 vel = vUv - prevUv;

      // A point behind the previous camera or a discontinuous jump: skip blur.
      float valid = step(0.0001, prev.w) * step(depth, 0.99995);
      float len = length(vel);
      if (len > uMaxBlur) vel *= uMaxBlur / len;
      vel *= uStrength * valid;
      if (length(vel) < 0.00035) { gl_FragColor = base; return; }

      vec3 acc = base.rgb;
      float jitter = fract(sin(dot(vUv * 1024.0, vec2(12.9898, 78.233))) * 43758.5453) - 0.5;
      float wsum = 1.0;
      const int TAPS = 8;
      for (int i = 1; i <= TAPS; i++) {
        float t = (float(i) + jitter) / float(TAPS);
        vec2 uv = clamp(vUv - vel * t, vec2(0.001), vec2(0.999));
        float w = 1.0 - t * 0.55;
        acc += texture2D(tDiffuse, uv).rgb * w;
        wsum += w;
      }
      gl_FragColor = vec4(acc / wsum, base.a);
    }
  `,
}

/** Cinematic finishing: slight chromatic fringe, split-tone, contrast, vignette, grain. */
const GradeShader = {
  name: 'RafaleGrade',
  uniforms: {
    tDiffuse: { value: null },
    uTime: { value: 0 },
    uVignette: { value: 0.34 },
    uGrain: { value: 0.028 },
    uCA: { value: 0.0075 },
    uSat: { value: 1.08 },
    uContrast: { value: 1.045 },
    uLift: { value: new THREE.Vector3(0.006, 0.008, 0.016) },
    uWarm: { value: 0.035 },
    uCool: { value: 0.03 },
    uHit: { value: 0.0 },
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
    uniform float uVignette;
    uniform float uGrain;
    uniform float uCA;
    uniform float uSat;
    uniform float uContrast;
    uniform vec3 uLift;
    uniform float uWarm;
    uniform float uCool;
    uniform float uHit;
    varying vec2 vUv;

    float hash(vec2 p) {
      return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453);
    }

    void main() {
      vec2 dir = vUv - 0.5;
      float r2 = dot(dir, dir);
      // radial chromatic aberration
      vec2 fringe = dir * r2 * uCA;
      vec3 col;
      col.r = texture2D(tDiffuse, vUv + fringe).r;
      col.g = texture2D(tDiffuse, vUv).g;
      col.b = texture2D(tDiffuse, vUv - fringe).b;

      // luminance + contrast around mid grey
      col = max(col, vec3(0.0));
      float luma = dot(col, vec3(0.2126, 0.7152, 0.0722));
      col = mix(vec3(luma), col, uSat);
      col = (col - 0.18) * uContrast + 0.18;

      // split toning: cool shadows, warm highlights (golden hour)
      float shadowW = smoothstep(0.22, 0.0, luma);
      float highW = smoothstep(0.35, 1.15, luma);
      col += vec3(-0.010, 0.0, 0.030) * uCool * shadowW * 22.0;
      col += vec3(0.045, 0.018, -0.02) * uWarm * highW * 12.0;
      col += uLift;

      // warm hit flash (goals / impacts)
      col += vec3(1.0, 0.62, 0.25) * uHit * (0.25 + 0.75 * r2 * 2.0);

      // vignette
      float vig = smoothstep(0.18, 0.92, r2 * 1.9);
      col *= 1.0 - uVignette * vig;

      // fine film grain, scaled so it stays subtle in highlights
      float n = hash(vUv * 900.0 + fract(uTime) * 73.13) - 0.5;
      col += n * uGrain * (0.35 + 0.65 * (1.0 - clamp(luma, 0.0, 1.0)));

      gl_FragColor = vec4(max(col, 0.0), 1.0);
    }
  `,
}

const QUALITY = {
  low: { bloom: 0, fxaa: false, motion: false, bloomRes: 0.35 },
  medium: { bloom: 0.026, fxaa: true, motion: true, bloomRes: 0.42 },
  high: { bloom: 0.03, fxaa: true, motion: true, bloomRes: 0.5 },
}

export class PostFX {
  constructor(renderer, scene, camera, { quality = 'high' } = {}) {
    this.renderer = renderer
    this.scene = scene
    this.camera = camera
    this.quality = quality
    this.time = 0
    this.gradeAmount = 1
    this.skipMotionFrames = 0
    this._size = new THREE.Vector2()
    this._prevViewProj = new THREE.Matrix4()
    this._prevWorldInv = new THREE.Matrix4()
    this._prevProj = new THREE.Matrix4()
    this._curViewProjInv = new THREE.Matrix4()
    this._motion = 0

    this._build(quality)
  }

  _build(quality) {
    const q = QUALITY[quality] || QUALITY.high
    this.config = q
    this._disposeComposer()

    const renderer = this.renderer
    renderer.getSize(this._size)
    const dpr = renderer.getPixelRatio()

    const depthTexture = new THREE.DepthTexture(this._size.x * dpr, this._size.y * dpr)
    depthTexture.type = THREE.UnsignedIntType
    depthTexture.format = THREE.DepthFormat
    depthTexture.minFilter = THREE.NearestFilter
    depthTexture.magFilter = THREE.NearestFilter

    const rt = new THREE.WebGLRenderTarget(this._size.x * dpr, this._size.y * dpr, {
      type: THREE.HalfFloatType,
      depthBuffer: true,
      stencilBuffer: false,
      depthTexture,
    })
    rt.texture.name = 'RafaleSceneColor'
    rt.texture.minFilter = THREE.LinearFilter
    rt.texture.magFilter = THREE.LinearFilter

    const composer = new EffectComposer(renderer, rt)
    // Composer clones the target for ping-pong; give the clone its own depth texture.
    const depth2 = depthTexture.clone()
    depth2.image = { width: depthTexture.image.width, height: depthTexture.image.height }
    depth2.needsUpdate = true
    composer.renderTarget2.depthTexture = depth2
    composer.renderTarget2.texture.minFilter = THREE.LinearFilter
    composer.renderTarget2.texture.magFilter = THREE.LinearFilter
    this.depthTextures = [composer.renderTarget1.depthTexture, composer.renderTarget2.depthTexture]

    const renderPass = new RenderPass(this.scene, this.camera)
    composer.addPass(renderPass)

    // Motion blur reads scene depth, so it runs before bloom touches the buffers.
    let motionPass = null
    if (q.motion) {
      motionPass = new ShaderPass(MotionBlurShader)
      motionPass.material.uniforms.tDepth.value = depthTexture
      motionPass.material.uniforms.uEnabled.value = 0
      composer.addPass(motionPass)
    }

    let bloomPass = null
    if (q.bloom > 0) {
      bloomPass = new UnrealBloomPass(new THREE.Vector2(this._size.x, this._size.y), q.bloom, 0.28, 1.78)
      bloomPass.threshold = 1.78
      bloomPass.strength = q.bloom
      bloomPass.radius = 0.28
      composer.addPass(bloomPass)
    }

    const gradePass = new ShaderPass(GradeShader)
    composer.addPass(gradePass)

    let fxaaPass = null
    if (q.fxaa) {
      fxaaPass = new FXAAPass()
      composer.addPass(fxaaPass)
    }

    const outputPass = new OutputPass()
    composer.addPass(outputPass)

    this.composer = composer
    this.renderPass = renderPass
    this.motionPass = motionPass
    this.bloomPass = bloomPass
    this.gradePass = gradePass
    this.fxaaPass = fxaaPass
    this.outputPass = outputPass
    this.setSize(this._size.x, this._size.y)
  }

  _disposeComposer() {
    if (!this.composer) return
    this.composer.passes.forEach((p) => p.dispose?.())
    this.composer.renderTarget1?.dispose()
    this.composer.renderTarget2?.dispose()
    this.depthTextures?.forEach((t) => t?.dispose?.())
    this.composer = null
  }

  setQuality(quality) {
    if (!QUALITY[quality] || quality === this.quality) return
    this.quality = quality
    this._build(quality)
  }

  setSize(width, height) {
    const renderer = this.renderer
    const dpr = renderer.getPixelRatio()
    if (this.composer) {
      this.composer.setPixelRatio(dpr)
      this.composer.setSize(width, height)
      // keep manual depth textures in sync with the new buffer size
      for (const dt of this.depthTextures) {
        if (!dt) continue
        dt.image.width = Math.max(1, Math.round(width * dpr))
        dt.image.height = Math.max(1, Math.round(height * dpr))
        dt.needsUpdate = true
      }
      if (this.fxaaPass) this.fxaaPass.setSize(width * dpr, height * dpr)
    }
  }

  /** Avoid one-frame blur streaks when cutting the camera (menu → match). */
  snapHistory() {
    this.skipMotionFrames = 2
  }

  /**
   * @param {number} dt real delta time
   * @param {object} cameraRig CameraRig instance exposing prev/cur transforms
   */
  render(dt, cameraRig) {
    this.time += dt
    const cam = this.camera
    const grade = this.gradePass.material.uniforms
    grade.uTime.value = this.time

    if (this.motionPass) {
      const u = this.motionPass.material.uniforms
      const cur = cameraRig?.cur
      const prev = cameraRig?.prev
      // Cut/transition frames must stay crisp: skip the blur until the camera
      // has finished its intro glide and has two clean history frames.
      const settled = cameraRig?.mode === 'menu' || (cameraRig?.introT ?? 1) >= 1
      const ok = cur?.valid && prev?.valid && this.skipMotionFrames <= 0 && settled
      if (ok) {
        // inverse(current view-projection) = worldMatrix * inverse(projection)
        this._curViewProjInv.copy(cur.matrixWorld).multiply(cur.projInverse)
        // previous view-projection = projection_prev * inverse(worldMatrix_prev)
        this._prevProj.copy(prev.projInverse).invert()
        this._prevWorldInv.copy(prev.matrixWorld).invert()
        this._prevViewProj.copy(this._prevProj).multiply(this._prevWorldInv)
        u.uInvViewProj.value.copy(this._curViewProjInv)
        u.uPrevViewProj.value.copy(this._prevViewProj)
        // RenderPass draws into the composer's current readBuffer, so its depth
        // texture (which alternates between frames) is the one holding scene depth.
        u.tDepth.value = this.composer.readBuffer.depthTexture
        const target = 1
        this._motion += (target - this._motion) * Math.min(1, dt * 6)
        u.uStrength.value = 0.42 * this._motion
        u.uEnabled.value = 1
      } else {
        this._motion = 0
        u.uEnabled.value = 0
      }
      if (this.skipMotionFrames > 0) this.skipMotionFrames--
    }

    this.composer.render(dt)
  }

  setBloom(strength) {
    if (this.bloomPass) this.bloomPass.strength = strength
  }

  setHit(v) {
    this.gradePass.material.uniforms.uHit.value = v
  }
}
