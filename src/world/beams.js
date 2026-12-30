import * as THREE from 'three'
import { seededRandom } from '../utils/math.js'

const beamVertex = /* glsl */ `
  uniform float uLength;
  uniform float uStartWidth;
  uniform float uEndWidth;
  varying vec2 vUv;
  varying float vAcross;

  void main() {
    vUv = uv;
    float t = uv.y;
    float w = mix(uStartWidth, uEndWidth, t);
    vec3 p = position;
    p.x = (uv.x - 0.5) * w;
    p.y = t * uLength;
    vAcross = (uv.x - 0.5) * 2.0;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
  }
`

const beamFragment = /* glsl */ `
  precision highp float;
  uniform vec3 uColor;
  uniform float uIntensity;
  uniform float uTime;
  uniform float uSeed;
  uniform float uFadeIn;
  uniform float uFadeOut;
  uniform float uStreak;
  varying vec2 vUv;
  varying float vAcross;

  float hash21(vec2 p) {
    p = fract(p * vec2(123.34, 456.21));
    p += dot(p, p + 45.32);
    return fract(p.x * p.y);
  }
  float vnoise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    float a = hash21(i);
    float b = hash21(i + vec2(1.0, 0.0));
    float c = hash21(i + vec2(0.0, 1.0));
    float d = hash21(i + vec2(1.0, 1.0));
    return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
  }
  float fbm(vec2 p) {
    float s = 0.0;
    float a = 0.5;
    for (int i = 0; i < 3; i++) {
      s += a * vnoise(p);
      p = p * 2.07 + vec2(5.2, 1.3);
      a *= 0.5;
    }
    return s;
  }

  void main() {
    float across = abs(vAcross);
    // Soft feathered beam edges, slightly brighter along the core.
    float edge = pow(max(1.0 - across, 0.0), 2.4);
    float along = smoothstep(0.0, uFadeIn, vUv.y) * (1.0 - smoothstep(uFadeOut, 1.0, vUv.y));
    // Shafts of dusty / misty air drifting slowly through the beam.
    float drift = uTime * 0.045;
    float n = fbm(vec2(vUv.x * 3.6 + uSeed, vUv.y * 2.6 - drift + uSeed * 1.31));
    float streak = fbm(vec2(vUv.x * (18.0 + uStreak * 28.0) + uSeed * 3.0, vUv.y * 1.4 - drift * 0.6));
    float density = 0.48 + 0.52 * n;
    density *= mix(0.72, 1.18, streak);
    float alpha = edge * along * density * uIntensity;
    gl_FragColor = vec4(uColor * alpha, alpha);
  }
`

/**
 * A camera-facing volumetric beam (light shaft) rendered as two crossed additive
 * planes. It is not a real volume, but it reacts to camera orbit, wobbles with
 * animated dust noise and integrates naturally with fog and bloom.
 */
export class Beam {
  constructor({ start, end, startWidth = 0.5, endWidth = 5, color = '#ffd9a8', intensity = 0.16, seed = 1, fadeIn = 0.06, fadeOut = 0.75, streak = 0.5, roll = 70, planes = 2 }) {
    this.start = start.clone()
    this.end = end.clone()
    this.dir = new THREE.Vector3().subVectors(end, start)
    this.length = this.dir.length()
    this.dir.normalize()
    this.group = new THREE.Group()
    this.group.frustumCulled = false
    this.materials = []
    const geo = new THREE.PlaneGeometry(1, 1, 1, 1)
    // Shift so uv.y = 0 is the source; the vertex shader handles the layout.
    for (let i = 0; i < planes; i++) {
      const mat = new THREE.ShaderMaterial({
        uniforms: {
          uLength: { value: this.length },
          uStartWidth: { value: startWidth },
          uEndWidth: { value: endWidth },
          uColor: { value: new THREE.Color(color) },
          uIntensity: { value: (intensity * 0.62) / Math.sqrt(planes) },
          uTime: { value: 0 },
          uSeed: { value: seed + i * 3.17 },
          uFadeIn: { value: fadeIn },
          uFadeOut: { value: fadeOut },
          uStreak: { value: streak },
        },
        vertexShader: beamVertex,
        fragmentShader: beamFragment,
        transparent: true,
        depthWrite: false,
        depthTest: true,
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide,
      })
      const mesh = new THREE.Mesh(geo, mat)
      mesh.frustumCulled = false
      mesh.renderOrder = 8
      mesh.rotation.y = (i * Math.PI) / planes + (i > 0 ? 0.35 : 0)
      this.materials.push(mat)
      this.group.add(mesh)
    }
  }

  update(camera, time) {
    // Orient local +Y along the beam and local +Z towards the camera; the extra
    // planes are rolled around the beam axis for volume.
    const toCam = new THREE.Vector3().subVectors(camera.position, this.start)
    const z = toCam.sub(this.dir.clone().multiplyScalar(toCam.dot(this.dir)))
    if (z.lengthSq() < 1e-8) z.set(0, 0, 1)
    z.normalize()
    const x = new THREE.Vector3().crossVectors(this.dir, z).normalize()
    const m = new THREE.Matrix4().makeBasis(x, this.dir, z)
    this.group.position.copy(this.start)
    this.group.quaternion.setFromRotationMatrix(m)
    for (const mat of this.materials) mat.uniforms.uTime.value = time
  }
}

export class BeamSystem {
  constructor() {
    this.beams = []
    this.group = new THREE.Group()
  }
  add(opts) {
    const b = new Beam(opts)
    this.beams.push(b)
    this.group.add(b.group)
    return b
  }
  update(camera, time) {
    for (const b of this.beams) b.update(camera, time)
  }
}

export function createDustMotes(sky, { count = 500 } = {}) {
  const rng = seededRandom(5531)
  const positions = new Float32Array(count * 3)
  const seeds = new Float32Array(count)
  const sizes = new Float32Array(count)
  for (let i = 0; i < count; i++) {
    positions[i * 3] = (rng() * 2 - 1) * 46
    positions[i * 3 + 1] = 0.4 + rng() * 11
    positions[i * 3 + 2] = (rng() * 2 - 1) * 34
    seeds[i] = rng() * 100
    sizes[i] = 0.6 + rng() * 2.4
  }
  const geo = new THREE.BufferGeometry()
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3))
  geo.setAttribute('aSeed', new THREE.BufferAttribute(seeds, 1))
  geo.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1))
  const mat = new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uColor: { value: new THREE.Color(1.0, 0.72, 0.46) },
      uPixelRatio: { value: Math.min(1.5, window.devicePixelRatio || 1) },
    },
    vertexShader: /* glsl */ `
      attribute float aSeed;
      attribute float aSize;
      uniform float uTime;
      uniform float uPixelRatio;
      varying float vAlpha;
      void main() {
        vec3 p = position;
        p.x += sin(uTime * 0.11 + aSeed * 1.7) * 2.6 + sin(uTime * 0.37 + aSeed) * 0.5;
        p.y += sin(uTime * 0.23 + aSeed * 2.3) * 0.9;
        p.z += cos(uTime * 0.09 + aSeed * 1.3) * 2.1;
        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        gl_Position = projectionMatrix * mv;
        float twinkle = 0.55 + 0.45 * sin(uTime * 0.8 + aSeed * 5.0);
        gl_PointSize = clamp(aSize * uPixelRatio * (90.0 / max(-mv.z, 1.0)), 1.0, 7.0);
        vAlpha = twinkle * smoothstep(1.5, 8.0, -mv.z) * smoothstep(65.0, 30.0, -mv.z);
      }
    `,
    fragmentShader: /* glsl */ `
      precision highp float;
      uniform vec3 uColor;
      varying float vAlpha;
      void main() {
        vec2 c = gl_PointCoord - 0.5;
        float a = smoothstep(0.5, 0.05, length(c)) * vAlpha;
        gl_FragColor = vec4(uColor * a * 0.6, a * 0.45);
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  })
  const points = new THREE.Points(geo, mat)
  points.frustumCulled = false
  points.renderOrder = 7
  points.name = 'dust-motes'
  void sky
  return {
    points,
    material: mat,
    update(time) {
      mat.uniforms.uTime.value = time
    },
  }
}
