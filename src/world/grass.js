import * as THREE from 'three'
import { PITCH, PUDDLES } from '../config.js'
import { seededRandom, puddleFactor, smoothstep, lerp } from '../utils/math.js'

function createBladeGeometry() {
  const levels = [
    { t: 0.0, w: 0.042, bend: 0.0 },
    { t: 0.34, w: 0.036, bend: 0.035 },
    { t: 0.68, w: 0.025, bend: 0.09 },
    { t: 1.0, w: 0.004, bend: 0.16 },
  ]
  const positions = []
  const normals = []
  const uvs = []
  const indices = []
  levels.forEach((lv, i) => {
    const z = lv.bend
    // slight V-fold in the blade catches light
    positions.push(-lv.w / 2, lv.t, z, 0, lv.t, z + 0.012, lv.w / 2, lv.t, z)
    const ny = -0.25 * lv.t
    normals.push(-0.3, ny, 1, 0, ny, 1, 0.3, ny, 1)
    uvs.push(0, lv.t, 0.5, lv.t, 1, lv.t)
    if (i < levels.length - 1) {
      const b = i * 3
      const n = b + 3
      indices.push(b, n, b + 1, b + 1, n, n + 1, b + 1, n + 1, b + 2, b + 2, n + 1, n + 2)
    }
  })
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
  g.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3))
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2))
  g.setIndex(indices)
  g.computeBoundingSphere()
  return g
}

export function createGrassField(sky, { count = 32000, fogColor = '#5e6780', fogDensity = 0.006 } = {}) {
  const geometry = createBladeGeometry()
  const uniforms = {
    uTime: { value: 0 },
    uSunDir: { value: sky.sunDir.clone() },
    uSunColor: { value: new THREE.Color(1.0, 0.64, 0.36).multiplyScalar(0.92) },
    uAmbientSky: { value: new THREE.Color(0.17, 0.27, 0.42) },
    uAmbientGround: { value: new THREE.Color(0.04, 0.06, 0.048) },
    uFogColor: { value: new THREE.Color(fogColor) },
    uFogDensity: { value: fogDensity },
    uTranslucency: { value: 0.24 },
    uWind: { value: 1.0 },
  }

  const material = new THREE.ShaderMaterial({
    uniforms,
    vertexShader: /* glsl */ `
      uniform float uTime;
      uniform float uWind;

      varying vec3 vWorldPos;
      varying vec3 vNormal;
      varying vec2 vUv;
      varying vec3 vTint;

      void main() {
        vec3 p = position;
        vec4 base = modelMatrix * instanceMatrix * vec4(p, 1.0);
        float phase = instanceMatrix[3].x * 0.62 + instanceMatrix[3].z * 0.47;
        float h = uv.y;
        float gust = sin(uTime * 1.45 + phase) * 0.07 + sin(uTime * 3.1 + phase * 1.9) * 0.028;
        base.x += gust * h * h * (0.6 + 0.4 * uWind);
        base.z += gust * h * h * 0.55;
        base.y -= abs(gust) * h * 0.08;
        vWorldPos = base.xyz;
        vUv = uv;
        vNormal = normalize(mat3(modelMatrix) * mat3(instanceMatrix) * normal);
        #ifdef USE_INSTANCING_COLOR
          vTint = instanceColor;
        #else
          vTint = vec3(0.25, 0.42, 0.16);
        #endif
        gl_Position = projectionMatrix * viewMatrix * base;
      }
    `,
    fragmentShader: /* glsl */ `
      precision highp float;
      uniform vec3 uSunDir;
      uniform vec3 uSunColor;
      uniform vec3 uAmbientSky;
      uniform vec3 uAmbientGround;
      uniform vec3 uFogColor;
      uniform float uFogDensity;
      uniform float uTranslucency;

      varying vec3 vWorldPos;
      varying vec3 vNormal;
      varying vec2 vUv;
      varying vec3 vTint;

      void main() {
        vec3 N = normalize(vNormal);
        if (!gl_FrontFacing) N = -N;
        vec3 V = normalize(cameraPosition - vWorldPos);
        vec3 L = normalize(uSunDir);
        float h = vUv.y;

        // Ambient occlusion: roots are dark, tips catch the sky.
        float rootAO = smoothstep(0.0, 0.46, h);

        // Sunlight (wrapped diffuse) + sky/ground hemisphere ambient.
        float ndl = dot(N, L);
        float wrap = max((ndl + 0.42) / 1.42, 0.0);
        vec3 ambient = mix(uAmbientGround, uAmbientSky, clamp(N.y * 0.5 + 0.55, 0.0, 1.0));

        // Thin-surface translucency: when the low sun sits behind the grass,
        // blades glow warm yellow-green even though their camera-facing side is shaded.
        float towardSun = pow(clamp(dot(-L, V), 0.0, 1.0), 1.8);
        float thin = 0.5 + 0.5 * (1.0 - abs(dot(N, V)));
        float back = towardSun * thin * (0.35 + 0.85 * smoothstep(0.15, 0.95, h));
        vec3 through = (vTint * 0.9 + vec3(0.13, 0.16, 0.04)) * uSunColor * uTranslucency * back;

        vec3 lit = vTint * (ambient * 1.18 + uSunColor * (wrap * 0.8 + 0.06));
        vec3 col = lit + through;
        // Darken the root zone, lift and warm the tips.
        col *= mix(0.26, 1.06, rootAO);
        col += vTint * uSunColor * 0.035 * h;

        // Soft atmospheric haze.
        float d = distance(cameraPosition, vWorldPos);
        float fog = 1.0 - exp(-uFogDensity * uFogDensity * d * d);
        col = mix(col, uFogColor * 0.8, fog * 0.55);

        gl_FragColor = vec4(col, 1.0);
      }
    `,
    side: THREE.DoubleSide,
  })

  const mesh = new THREE.InstancedMesh(geometry, material, count)
  mesh.name = 'grass-blades'
  mesh.frustumCulled = false
  mesh.castShadow = false
  mesh.receiveShadow = false
  mesh.renderOrder = 2

  const rng = seededRandom(20261)
  const dummy = new THREE.Object3D()
  const color = new THREE.Color()
  const { halfL, halfW } = PITCH
  let placed = 0
  let guard = 0
  while (placed < count && guard < count * 8) {
    guard++
    const x = (rng() * 2 - 1) * (halfL + 1.4)
    const z = (rng() * 2 - 1) * (halfW + 1.2)
    // No grass in standing water.
    const wet = puddleFactor(x, z, PUDDLES, 1.04)
    if (wet > 0.02 && rng() < 0.94) continue
    // Thin out grass in heavily worn zones (goal mouths, centre, touchlines).
    const goalWear = Math.min(Math.hypot((x + 34.2) / 8.5, z / 5.8), Math.hypot((x - 34.2) / 8.5, z / 5.8))
    const centerWear = Math.hypot(x / 4.2, z / 3.4)
    let density = 1.0
    if (goalWear < 0.95) density *= lerp(0.22, 1.0, smoothstep(0.15, 0.95, goalWear))
    if (centerWear < 0.95) density *= lerp(0.5, 1.0, smoothstep(0.1, 0.95, centerWear))
    const edge = halfW - Math.abs(z)
    if (edge < 2.0) density *= lerp(0.45, 1.0, edge / 2.0)
    if (rng() > density) continue

    const yaw = rng() * Math.PI * 2
    const height = lerp(0.06, 0.165, Math.pow(rng(), 1.35)) * (density < 0.7 ? 0.7 : 1)
    const width = lerp(0.65, 1.35, rng())
    dummy.position.set(x, 0.008, z)
    dummy.rotation.set(0, yaw, 0)
    dummy.scale.set(width, height, lerp(0.7, 1.2, rng()))
    dummy.updateMatrix()
    mesh.setMatrixAt(placed, dummy.matrix)

    // Natural deep greens, with only a few sun-parched straw blades.
    const dryRoll = rng()
    let hh, ss, ll
    if (dryRoll < 0.035) {
      hh = lerp(0.105, 0.135, rng())
      ss = lerp(0.34, 0.5, rng())
      ll = lerp(0.22, 0.34, rng())
    } else if (dryRoll < 0.075) {
      hh = lerp(0.085, 0.105, rng())
      ss = lerp(0.3, 0.44, rng())
      ll = lerp(0.14, 0.22, rng())
    } else {
      hh = lerp(0.245, 0.325, rng())
      ss = lerp(0.4, 0.62, rng())
      ll = lerp(0.13, 0.27, rng())
    }
    // Distant hot-spots get slightly more parched blades.
    const scorch = Math.exp(-((x - 17) ** 2 + (z - 11) ** 2) / 150) + Math.exp(-((x + 23) ** 2 + (z + 16) ** 2) / 190)
    if (rng() < scorch * 0.16) {
      hh = 0.11
      ss = 0.42
      ll = 0.27
    }
    color.setHSL(hh, ss, ll)
    mesh.setColorAt(placed, color)
    placed++
  }
  // Fill any leftovers far below the pitch if rejection left gaps.
  while (placed < count) {
    dummy.position.set(0, -10, 0)
    dummy.scale.set(0.001, 0.001, 0.001)
    dummy.updateMatrix()
    mesh.setMatrixAt(placed, dummy.matrix)
    mesh.setColorAt(placed, color.setHSL(0.26, 0.5, 0.3))
    placed++
  }
  mesh.instanceMatrix.needsUpdate = true
  if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true
  mesh.count = count

  return {
    mesh,
    material,
    uniforms,
    update(time) {
      uniforms.uTime.value = time
    },
  }
}
