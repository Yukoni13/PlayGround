import * as THREE from 'three'
import { PITCH, PUDDLES } from '../config.js'

const puddleVert = /* glsl */ `
  varying vec3 vWorldPos;
  varying vec4 vReflectCoord;

  uniform mat4 uTextureMatrix;

  void main() {
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vWorldPos = wp.xyz;
    vReflectCoord = uTextureMatrix * wp;
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`

const puddleFrag = /* glsl */ `
  precision highp float;

  uniform sampler2D tReflection;
  uniform float uTime;
  uniform vec4 uPuddles[${PUDDLES.length}];
  uniform vec3 uSunDir;
  uniform vec3 uSunColor;
  uniform vec3 uFogColor;
  uniform float uFogDensity;
  uniform float uStrength;

  varying vec3 vWorldPos;
  varying vec4 vReflectCoord;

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
    for (int i = 0; i < 4; i++) {
      s += a * vnoise(p);
      p = p * 2.03 + vec2(13.7, 7.1);
      a *= 0.5;
    }
    return s;
  }

  float puddleMask(vec2 p) {
    float mask = 0.0;
    float warp = (fbm(p * 0.62 + 3.0) - 0.5);
    float warp2 = (fbm(p * 1.45 - 8.0) - 0.5);
    for (int i = 0; i < ${PUDDLES.length}; i++) {
      vec4 b = uPuddles[i];
      vec2 q = (p - b.xy) / b.zw;
      float d = length(q) + warp * 0.36 + warp2 * 0.15;
      mask = max(mask, smoothstep(1.03, 0.86, d));
    }
    return mask;
  }

  void main() {
    vec2 p = vWorldPos.xz;
    float mask = puddleMask(p);
    if (mask < 0.015) discard;

    // Slow wind ripples + tiny rain-drop rings.
    float t = uTime;
    float n1 = fbm(p * 1.35 + vec2(t * 0.09, -t * 0.055));
    float n2 = fbm(p * 1.55 + vec2(31.0, -12.0) - vec2(t * 0.06, -t * 0.08));
    vec2 ripple = (vec2(n1, n2) - 0.5) * 2.0;
    vec2 micro = vec2(
      vnoise(p * 6.5 + vec2(t * 0.6, 0.0)) - 0.5,
      vnoise(p * 6.5 + vec2(0.0, t * 0.55) + 17.0) - 0.5
    );
    ripple += micro * 0.35;

    // Two gentle expanding rings inside the biggest puddles.
    vec2 rd = p - vec2(0.7, 2.55);
    float rr = length(rd);
    float ringA = sin(rr * 6.5 - t * 2.2) * exp(-rr * 0.42) * 0.5;
    vec2 rd2 = p - vec2(14.0, -17.4);
    float rr2 = length(rd2);
    float ringB = sin(rr2 * 5.2 - t * 1.7 + 1.4) * exp(-rr2 * 0.36) * 0.5;
    vec2 rad = normalize(rd + 1e-4) * ringA + normalize(rd2 + 1e-4) * ringB;
    ripple += rad;

    // Project the planar reflection (already linear HDR from the half-float RT).
    vec2 baseUv = vReflectCoord.xy / max(vReflectCoord.w, 0.0001);
    vec2 distort = ripple * vec2(0.021, 0.03);
    vec2 uvA = clamp(baseUv + distort, vec2(0.002), vec2(0.998));
    vec2 uvB = clamp(baseUv + distort * 0.58 + vec2(0.0035, 0.0), vec2(0.002), vec2(0.998));
    vec3 refl = (texture2D(tReflection, uvA).rgb * 0.62 + texture2D(tReflection, uvB).rgb * 0.38) * vec3(0.5, 0.47, 0.5);

    vec3 V = normalize(cameraPosition - vWorldPos);
    float fres = 0.045 + 0.955 * pow(1.0 - clamp(V.y, 0.0, 1.0), 4.0);

    // Dark, tea-coloured standing water over the sodden turf.
    vec3 waterBase = vec3(0.012, 0.024, 0.031) + vec3(0.012, 0.02, 0.014) * fbm(p * 0.8);
    vec3 col = mix(waterBase, refl, clamp(0.27 + 0.42 * fres, 0.0, 0.8));

    // Fine specular glints where the low sun skims the ripples.
    vec3 N = normalize(vec3(-ripple.x * 0.14, 1.0, -ripple.y * 0.14));
    vec3 H = normalize(normalize(uSunDir) + V);
    float spec = pow(max(dot(N, H), 0.0), 260.0) * 2.8;
    float wide = pow(max(dot(N, H), 0.0), 24.0) * 0.1;
    col += uSunColor * (spec + wide) * (0.35 + 0.65 * mask);

    // Subtle warm bounce at the puddle rim.
    float edge = smoothstep(0.015, 0.28, mask) * (1.0 - smoothstep(0.28, 0.9, mask));
    col += vec3(0.045, 0.034, 0.02) * edge;

    float alpha = mask * mix(0.78, 0.97, fres) * uStrength;
    gl_FragColor = vec4(col, alpha);
  }
`

export function createPuddles(sky) {
  const geometry = new THREE.PlaneGeometry(PITCH.length + 2.0, PITCH.width + 2.0, 1, 1)
  geometry.rotateX(-Math.PI / 2)
  const material = new THREE.ShaderMaterial({
    uniforms: {
      tReflection: { value: null },
      uTextureMatrix: { value: new THREE.Matrix4() },
      uTime: { value: 0 },
      uPuddles: { value: PUDDLES.map((p) => new THREE.Vector4(p[0], p[1], p[2], p[3])) },
      uSunDir: { value: sky.sunDir.clone() },
      uSunColor: { value: new THREE.Color('#ffc78a') },
      uFogColor: { value: new THREE.Color('#7a5568') },
      uFogDensity: { value: 0.0036 },
      uStrength: { value: 1.0 },
    },
    vertexShader: puddleVert,
    fragmentShader: puddleFrag,
    transparent: true,
    depthWrite: false,
    blending: THREE.NormalBlending,
    polygonOffset: true,
    polygonOffsetFactor: -6,
    polygonOffsetUnits: -6,
  })
  const mesh = new THREE.Mesh(geometry, material)
  mesh.position.y = 0.033
  mesh.renderOrder = 4
  mesh.frustumCulled = false
  mesh.name = 'puddles'
  return { mesh, material }
}
