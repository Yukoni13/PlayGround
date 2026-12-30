import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { POIS, POI_BY_ID, CRYSTALS, ROADS, WORLD } from './data.js';
import {
  clamp, lerp, smoothstep, saturate, damp, fbm, noise2, TAU, rand, mulberry32, makeCanvasTexture, vertexColorGeometry, glowTexture,
} from './utils.js';
import { heightAt, normalAt, slopeAt, riverDistance, roadDistance, WATER_Y, POI_H } from './terrain.js';
import { MAT, createCrystal } from './structures.js';
import { buildVillages, buildCamps, buildRuins, buildArena, spawnProp } from './populate.js';

const UP = new THREE.Vector3(0, 1, 0);
const _c = new THREE.Color(); const _c2 = new THREE.Color(); const _v = new THREE.Vector3();

const WEATHERS = {
  clear: { cloud: 0.24, rain: 0, storm: 0, wind: 0.28, dark: 0 },
  cloudy: { cloud: 0.66, rain: 0.0, storm: 0.0, wind: 0.44, dark: 0.1 },
  rain: { cloud: 0.9, rain: 0.82, storm: 0.14, wind: 0.66, dark: 0.3 },
  storm: { cloud: 1.0, rain: 1.0, storm: 1.0, wind: 1.0, dark: 0.62 },
};
const WEATHER_LABEL = { clear: 'Éclaircies', cloudy: 'Nuageux', rain: 'Pluie', storm: 'Orage' };
const WEATHER_SEQ = [['clear', 24], ['cloudy', 16], ['rain', 27], ['storm', 36], ['cloudy', 15], ['clear', 21], ['rain', 23], ['storm', 33]];

const PAL = {
  nTop: new THREE.Color(0x050a1c), nHor: new THREE.Color(0x12213f), nBot: new THREE.Color(0x04070f), nFog: new THREE.Color(0x0b1429), nSun: new THREE.Color(0xa8c4ff), nCloud: new THREE.Color(0x252d47),
  dTop: new THREE.Color(0x1d63b8), dHor: new THREE.Color(0xa9d9ef), dBot: new THREE.Color(0x6b9cbd), dFog: new THREE.Color(0xa7ccde), dSun: new THREE.Color(0xfff1cf), dCloud: new THREE.Color(0xfff7ee),
  sTop: new THREE.Color(0x4a4f9c), sHor: new THREE.Color(0xffa477), sBot: new THREE.Color(0x6b4e78), sFog: new THREE.Color(0xdca486), sSun: new THREE.Color(0xffb06a), sCloud: new THREE.Color(0xffc7aa),
  rTop: new THREE.Color(0x3c5598), rHor: new THREE.Color(0xffb596), rBot: new THREE.Color(0x665a82), rFog: new THREE.Color(0xdfb4a4), rSun: new THREE.Color(0xffc08e), rCloud: new THREE.Color(0xffd6c2),
  greyTop: new THREE.Color(0x485366), greyHor: new THREE.Color(0x7c8796), greyCloud: new THREE.Color(0x8f99a8),
};

export class World {
  constructor(scene, camera, opts = {}) {
    this.scene = scene; this.camera = camera; this.low = !!opts.low;
    this.colliders = []; this.props = []; this.banners = []; this.bonfires = []; this.npcSpawns = []; this.campInfo = {}; this.crystals = [];
    this.time = 0; this.dayTime = WORLD.startTime;
    this.weatherName = 'clear'; this.weatherIdx = 0; this.weatherClock = 0; this.autoWeather = true;
    this.weatherTarget = { ...WEATHERS.clear }; this.cur = { cloud: 0.24, rain: 0, storm: 0, wind: 0.28, dark: 0 };
    this.night = 0; this.fogDensity = 0.003; this.autoBlend = 0.22; this.weatherFrozen = false;
    this.stormOverride = 0; this.stormOverrideTarget = 0; this.skyDarken = 0; this.skyDarkenTarget = 0; this.flash = 0; this.flashPos = 0;
    this.effective = { cloud: 0.24, rain: 0, storm: 0, wind: 0.28, dark: 0 };
    this.rainLevel = 0; this.stormFactor = 0; this.exposure = 1.05;
    this.sunDir = new THREE.Vector3(0.4, 0.8, 0.36).normalize(); this.moonDir = new THREE.Vector3(0, 1, -0.3).normalize();
    this.lightDir = new THREE.Vector3(); this.windAngle = 0.6; this.windVec = new THREE.Vector2(0.82, 0.56);
    this.colors = { top: new THREE.Color(), horizon: new THREE.Color(), bottom: new THREE.Color(), fog: new THREE.Color(), sun: new THREE.Color(), cloud: new THREE.Color() };
    this.anim = { trees: 0 };
    // shared wind uniforms for foliage
    this._uTime = { value: 0 }; this._uWind = { value: 0.3 };
    this.buildLights();
    this.buildSky();
    this.buildTerrain();
    this.buildWater();
    this.buildCrystals();
    this.buildScatter();
    this.buildRoads();
    buildVillages(this); buildCamps(this); buildRuins(this); buildArena(this);
    this.buildRain();
    this.buildAtmosphereDetails();
    this.updateEnvironment(0.016, { x: 0, y: 15, z: 48 }, true);
  }

  /* ---------------------------- sky & lights ---------------------------- */
  buildLights() {
    this.hemi = new THREE.HemisphereLight(0xbfdcff, 0x3d3226, 1.1); this.scene.add(this.hemi);
    this.sunLight = new THREE.DirectionalLight(0xfff0d2, 3.0);
    this.sunLight.castShadow = true;
    const sz = this.low ? 1024 : 2048;
    this.sunLight.shadow.mapSize.set(sz, sz);
    const sc = this.sunLight.shadow.camera; sc.left = -58; sc.right = 58; sc.top = 58; sc.bottom = -58; sc.near = 1; sc.far = 240;
    this.sunLight.shadow.bias = -0.0005; this.sunLight.shadow.normalBias = 0.07;
    this.scene.add(this.sunLight); this.scene.add(this.sunLight.target);
    this.rimLight = new THREE.DirectionalLight(0x86b6ff, 0.5); this.rimLight.position.set(-60, 40, -80); this.scene.add(this.rimLight);
    this.scene.fog = new THREE.FogExp2(0xa7ccde, 0.003);
  }

  buildSky() {
    this.skyUniforms = {
      uTop: { value: new THREE.Color(0x1d63b8) }, uHorizon: { value: new THREE.Color(0xa9d9ef) }, uBottom: { value: new THREE.Color(0x6b9cbd) },
      uSunDir: { value: new THREE.Vector3(0.4, 0.8, 0.36) }, uSunColor: { value: new THREE.Color(0xfff1cf) },
      uCloudColor: { value: new THREE.Color(0xfff7ee) }, uCloud: { value: 0.24 }, uNight: { value: 0 }, uTime: { value: 0 },
      uFlash: { value: 0 }, uDark: { value: 0 }, uWind: { value: new THREE.Vector2(0.8, 0.5) },
    };
    const mat = new THREE.ShaderMaterial({
      uniforms: this.skyUniforms, side: THREE.BackSide, depthWrite: false, fog: false,
      vertexShader: `
        varying vec3 vDir;
        void main(){ vDir = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
      fragmentShader: `
        varying vec3 vDir;
        uniform vec3 uTop, uHorizon, uBottom, uSunDir, uSunColor, uCloudColor;
        uniform float uCloud, uNight, uTime, uFlash, uDark; uniform vec2 uWind;
        float hash(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
        float vnoise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f); return mix(mix(hash(i), hash(i+vec2(1.,0.)), f.x), mix(hash(i+vec2(0.,1.)), hash(i+vec2(1.,1.)), f.x), f.y); }
        float fbm(vec2 p){ float v = 0., a = .5; mat2 m = mat2(1.6, 1.2, -1.2, 1.6); for(int i=0;i<5;i++){ v += a*vnoise(p); p = m*p + 7.1; a *= .5; } return v; }
        void main(){
          vec3 d = normalize(vDir);
          float y = d.y;
          vec3 col = mix(uHorizon, uTop, pow(clamp(y, 0.0, 1.0), 0.48));
          col = mix(col, uBottom * 0.55, smoothstep(0.0, -0.28, y));
          vec3 sd3 = normalize(uSunDir);
          float sd = max(dot(d, sd3), 0.0);
          float cloudBase = smoothstep(-0.02, 0.18, y);
          float disc = smoothstep(0.99935, 0.99975, sd);
          col += uSunColor * (pow(sd, 800.0) * 5.0 + pow(sd, 34.0) * 0.28 + pow(sd, 5.0) * 0.1) * (1.0 - uCloud * 0.55);
          // stars
          vec2 sp = vec2(atan(d.z, d.x) * 26.0, asin(clamp(d.y, -1.0, 1.0)) * 46.0);
          vec2 sc = floor(sp); float sr = hash(sc);
          float star = smoothstep(0.986, 1.0, sr) * smoothstep(0.38, 0.02, length(fract(sp) - 0.5 + (vec2(hash(sc + 1.31), hash(sc + 3.17)) - 0.5) * 0.55));
          star *= 0.65 + 0.35 * sin(uTime * 2.2 + sr * 60.0);
          col += vec3(0.78, 0.88, 1.0) * star * uNight * smoothstep(0.0, 0.22, y);
          // clouds
          float cover = mix(0.24, 1.0, uCloud);
          vec2 uv = d.xz / (max(y, 0.0) + 0.15) * 0.55;
          vec2 drift = uWind * uTime * 0.014;
          float n = fbm(uv + drift + fbm(uv * 0.6 - drift * 0.5) * 0.45);
          float th = mix(0.78, 0.22, clamp(uCloud, 0.0, 1.0));
          float c = smoothstep(th, th + 0.3, n) * cloudBase;
          float dense = smoothstep(th + 0.05, th + 0.55, n);
          vec3 lit = mix(uCloudColor * 0.46, uCloudColor * 1.12, dense * (0.45 + 0.55 * sd));
          lit += uSunColor * pow(sd, 10.0) * 0.35 * (1.0 - dense * 0.7);
          lit = mix(lit, uCloudColor * 0.9, disc * 0.35);
          col = mix(col, lit, c * (0.72 + 0.28 * clamp(uCloud, 0.0, 1.0)));
          col += vec3(0.55, 0.72, 1.0) * uFlash * (0.32 + 0.68 * c);
          col = mix(col, uHorizon, smoothstep(0.09, 0.0, abs(y)) * 0.28);
          col *= 1.0 - 0.28 * uDark * (1.0 - 0.55 * clamp(y, 0.0, 1.0));
          gl_FragColor = vec4(col, 1.0);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`,
    });
    this.sky = new THREE.Mesh(new THREE.SphereGeometry(950, 32, 20), mat);
    this.sky.renderOrder = -10; this.sky.frustumCulled = false; this.scene.add(this.sky);
  }

  /* ---------------------------- terrain ---------------------------- */
  buildTerrain() {
    const size = 560, seg = this.low ? 140 : 186;
    const geo = new THREE.PlaneGeometry(size, size, seg, seg); geo.rotateX(-Math.PI / 2);
    const pos = geo.attributes.position; const colors = new Float32Array(pos.count * 3);
    const cA = new THREE.Color(0x4f7d40), cB = new THREE.Color(0x7da451), cC = new THREE.Color(0x9b9c54), cDirt = new THREE.Color(0x8a6a4b), cMud = new THREE.Color(0x5a5845),
      cSand = new THREE.Color(0xc8b588), cRock = new THREE.Color(0x696d73), cRockD = new THREE.Color(0x4b5058), cHigh = new THREE.Color(0x6c8a62), cBeachD = new THREE.Color(0x7f8c7e);
    const col = new THREE.Color();
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i), z = pos.getZ(i); const h = heightAt(x, z); pos.setY(i, h);
      const n1 = fbm(x * 0.03, z * 0.03, 3) * 0.5 + 0.5, n2 = noise2(x * 0.11 + 7.3, z * 0.11 - 2.1);
      const sl = slopeAt(x, z);
      col.copy(cA).lerp(cB, smoothstep(0.2, 0.85, n1)).lerp(cC, smoothstep(0.6, 0.96, n2) * 0.5);
      col.lerp(cHigh, smoothstep(17, 34, h) * 0.65);
      // rock on steep ground & high ground
      const rockMix = clamp(smoothstep(0.55, 1.1, sl) * 0.9 + smoothstep(30, 42, h) * 0.65, 0, 1);
      _c.copy(cRock).lerp(cRockD, n2); col.lerp(_c, rockMix);
      // river banks & mud
      const rd = riverDistance(x, z);
      if (rd < 10) { _c.copy(cSand).lerp(cMud, 0.5 + n2 * 0.3); col.lerp(_c, (1 - smoothstep(4.2, 10, rd)) * 0.85); }
      // village / camp dirt
      for (const p of POIS) {
        const dx = x - p.x, dz = z - p.z; const dr = Math.hypot(dx, dz);
        if (dr < p.r * 1.15) {
          let mix = p.type === 'village' ? 0.64 : p.type === 'camp' ? 0.68 : p.type === 'start' ? 0.34 : p.type === 'ruins' ? 0.5 : 0.62;
          if (p.type === 'ruins' || p.type === 'boss') mix *= 0.72;
          const k = (1 - smoothstep(p.r * 0.5, p.r * 1.0, dr)) * mix;
          _c.copy(cDirt).lerp(cMud, n2 * 0.35); col.lerp(_c, k);
        }
      }
      // dirt roads
      const road = roadDistance(x, z);
      if (road < 3.2) { _c.copy(cDirt).multiplyScalar(0.93 + n2 * 0.14); col.lerp(_c, (1 - smoothstep(1.1, 3.2, road)) * 0.75); }
      // shoreline & sea floor
      if (h < 2.2) { _c.copy(cSand).lerp(cBeachD, smoothstep(1.2, -1.5, h)); _c.lerp(new THREE.Color(0x1d3a3d), smoothstep(0.2, -3, h) * 0.8); col.lerp(_c, 1 - smoothstep(0.9, 2.2, h)); }
      colors[i * 3] = col.r; colors[i * 3 + 1] = col.g; colors[i * 3 + 2] = col.b;
    }
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    geo.computeVertexNormals();
    const tex = makeCanvasTexture((g, w, h) => {
      g.fillStyle = '#cfcfcf'; g.fillRect(0, 0, w, h); const rng = mulberry32(7);
      for (let i = 0; i < 9000; i++) { const v = 160 + Math.floor(rng() * 90); g.fillStyle = `rgba(${v},${v},${v},${0.15 + rng() * 0.2})`; const s = 1 + rng() * 3; g.fillRect(rng() * w, rng() * h, s, s); }
      for (let i = 0; i < 160; i++) { g.strokeStyle = `rgba(70,70,70,${0.04 + rng() * 0.05})`; g.lineWidth = 1; g.beginPath(); const x = rng() * w, y = rng() * h; g.moveTo(x, y); g.lineTo(x + (rng() - .5) * 30, y + (rng() - .5) * 30); g.stroke(); }
    }, 512, 512);
    tex.repeat.set(52, 52);
    const mat = new THREE.MeshStandardMaterial({ vertexColors: true, map: tex, roughness: 0.98, metalness: 0.0, flatShading: true });
    this.terrain = new THREE.Mesh(geo, mat); this.terrain.receiveShadow = true; this.terrain.frustumCulled = false; this.scene.add(this.terrain);
  }

  buildWater() {
    this.waterUniforms = {
      uTime: { value: 0 }, uTop: { value: new THREE.Color(0x2a7cc9) }, uHorizon: { value: new THREE.Color(0xa9d9ef) },
      uDeep: { value: new THREE.Color(0x0b3a4a) }, uShallow: { value: new THREE.Color(0x2b8ea0) },
      uSunDir: { value: new THREE.Vector3(0.4, .8, .36) }, uSunColor: { value: new THREE.Color(0xfff1cf) },
      uFlash: { value: 0 }, uFogColor: { value: new THREE.Color(0xa7ccde) }, uFogDensity: { value: 0.003 }, uDark: { value: 0 }, uWind: { value: 0.3 },
    };
    const mat = new THREE.ShaderMaterial({
      uniforms: this.waterUniforms, transparent: true, depthWrite: false, fog: false,
      vertexShader: `
        uniform float uTime, uWind; varying vec3 vWorld; varying float vWave;
        void main(){
          vec4 wp = modelMatrix * vec4(position, 1.0);
          float w1 = sin(wp.x * 0.11 + uTime * 1.1) * 0.12 + sin(wp.z * 0.17 - uTime * 1.45) * 0.09 + sin((wp.x + wp.z) * 0.3 + uTime * 2.0) * 0.035 * (0.5 + uWind);
          wp.y += w1; vWave = w1; vWorld = wp.xyz;
          gl_Position = projectionMatrix * viewMatrix * wp;
        }`,
      fragmentShader: `
        uniform float uTime, uFogDensity, uFlash, uDark, uWind; uniform vec3 uTop, uHorizon, uDeep, uShallow, uSunDir, uSunColor, uFogColor;
        varying vec3 vWorld; varying float vWave;
        void main(){
          vec3 view = normalize(cameraPosition - vWorld);
          float dx = cos(vWorld.x * 0.11 + uTime * 1.1) * 0.12 * 0.11 + cos((vWorld.x + vWorld.z) * 0.3 + uTime * 2.0) * 0.03;
          float dz = cos(vWorld.z * 0.17 - uTime * 1.45) * 0.09 * 0.17 + cos((vWorld.x + vWorld.z) * 0.3 + uTime * 2.0) * 0.03;
          vec3 n = normalize(vec3(-dx * 6.0, 1.0, -dz * 6.0));
          float fres = pow(1.0 - max(dot(n, view), 0.0), 3.2);
          float depthMix = smoothstep(-2.0, 3.0, vWave);
          vec3 col = mix(uDeep, uShallow, 0.35 + 0.25 * depthMix);
          vec3 refl = reflect(-view, n);
          vec3 skyCol = mix(uHorizon, uTop, clamp(refl.y * 0.9 + 0.1, 0.0, 1.0));
          col = mix(col, skyCol, clamp(fres * 0.82 + 0.12, 0.0, 1.0));
          vec3 h = normalize(view + normalize(uSunDir));
          float spec = pow(max(dot(n, h), 0.0), 180.0) * 2.2 + pow(max(dot(n, h), 0.0), 24.0) * 0.18;
          col += uSunColor * spec;
          col += vec3(0.55, 0.75, 1.0) * uFlash * 0.35 * (0.3 + fres);
          float dist = length(cameraPosition - vWorld);
          float fogF = 1.0 - exp(-uFogDensity * uFogDensity * dist * dist);
          col = mix(col, uFogColor, clamp(fogF, 0.0, 1.0));
          col *= 1.0 - 0.22 * uDark;
          gl_FragColor = vec4(col, 0.93);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`,
    });
    const geo = new THREE.PlaneGeometry(1900, 1900, 120, 120); geo.rotateX(-Math.PI / 2);
    this.water = new THREE.Mesh(geo, mat); this.water.position.y = WATER_Y; this.water.renderOrder = 1; this.water.frustumCulled = false; this.scene.add(this.water);
  }

  /* ---------------------------- crystals ---------------------------- */
  buildCrystals() {
    const rng = mulberry32(4242);
    CRYSTALS.forEach((c, i) => {
      let x = c.x, z = c.z;
      const cr = createCrystal(c, i);
      const y = heightAt(x, z);
      cr.group.position.set(x, y, z); this.scene.add(cr.group);
      this.colliders.push({ x, z, r: 1.15, y: y - 0.3, top: y + 3.2, kind: 'crystal', player: true });
      this.crystals.push({ ...c, x, z, y, group: cr.group, rig: cr, active: false, activeBlend: 0, phase: i * 1.37, baseY: y });
    });
  }
  setCrystalActive(crystal, active) { crystal.active = active; }

  /* ---------------------------- scatter ---------------------------- */
  buildScatter() {
    const rng = mulberry32(90210);
    // ----- trees -----
    const pineM = [], leafM = [];
    const tryPlace = (x, z, list, scale, radius) => {
      const h = heightAt(x, z); if (h < 1.6 || h > 34) return false;
      if (slopeAt(x, z) > 0.95) return false;
      if (riverDistance(x, z) < 8.5 || roadDistance(x, z) < 3.4) return false;
      for (const p of POIS) { if (Math.hypot(x - p.x, z - p.z) < p.r * 1.02) return false; }
      for (const c of this.crystals) { if (Math.hypot(x - c.x, z - c.z) < 5) return false; }
      if (Math.hypot(x, z) > 208) return false;
      for (const o of list) { if (Math.hypot(x - o.x, z - o.z) < 2.4 + radius) return false; }
      list.push({ x, z, y: h, s: scale, r: radius }); return true;
    };
    let tries = 0;
    while ((pineM.length + leafM.length) < (this.low ? 360 : 500) && tries++ < 9000) {
      const a = rng() * TAU, r = Math.sqrt(rng()) * 210; const x = Math.cos(a) * r, z = Math.sin(a) * r;
      const forest = fbm(x * 0.022 + 14.2, z * 0.022 - 7.7, 3);
      if (forest < -0.12 && rng() < 0.7) continue;
      const isPine = rng() < 0.64; const scale = (isPine ? 0.85 : 0.9) + rng() * 0.65;
      tryPlace(x, z, isPine ? pineM : leafM, scale, isPine ? 1.1 : 1.7);
    }
    const dummy = new THREE.Object3D();
    const uTime = this._uTime, uWind = this._uWind;
    const windify = (mat, startY) => {
      mat.onBeforeCompile = (shader) => {
        shader.uniforms.uTime = uTime; shader.uniforms.uWind = uWind;
        shader.vertexShader = 'uniform float uTime; uniform float uWind;\n' + shader.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
          #ifdef USE_INSTANCING
            vec4 swp = instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0);
            float sw = max(0.0, position.y - ${startY.toFixed(1)}) * 0.035 * uWind;
            transformed.x += sin(uTime * 1.6 + swp.x * 0.17 + swp.z * 0.13 + position.y * 0.8) * sw;
            transformed.z += cos(uTime * 1.25 + swp.x * 0.21 + position.y * 0.65) * sw * 0.7;
          #endif`);
      };
    };
    const greens = [0x3f6f3b, 0x4a7d41, 0x568a47, 0x5f9145, 0x46753d];
    const autumn = [0x6f8a3f, 0x7f9444, 0x8e8e43, 0x9a7d3e, 0x5d8240];
    const makeTreeSet = (list, pine) => {
      if (!list.length) return;
      const trunkGeo = new THREE.CylinderGeometry(pine ? 0.22 : 0.32, pine ? 0.38 : 0.5, pine ? 2.2 : 3.1, 6); trunkGeo.translate(0, pine ? 1.1 : 1.55, 0);
      let folGeo;
      if (pine) {
        const a = new THREE.ConeGeometry(1.85, 2.5, 7); a.translate(0, 3.1, 0);
        const b = new THREE.ConeGeometry(1.42, 2.25, 7); b.translate(0, 4.4, 0);
        const c = new THREE.ConeGeometry(0.98, 2.0, 7); c.translate(0, 5.65, 0);
        folGeo = mergeGeometries([a, b, c], false);
      } else {
        const a = new THREE.IcosahedronGeometry(1.95, 1); a.translate(0, 4.7, 0);
        const b = new THREE.IcosahedronGeometry(1.28, 1); b.translate(1.25, 3.95, 0.45);
        const c = new THREE.IcosahedronGeometry(1.18, 1); c.translate(-1.05, 4.1, -0.55);
        const d = new THREE.IcosahedronGeometry(1.0, 0); d.translate(0.1, 5.55, -0.3);
        folGeo = mergeGeometries([a, b, c, d], false);
      }
      const trunkMat = new THREE.MeshStandardMaterial({ color: pine ? 0x4a3525 : 0x5a4230, roughness: 0.95, flatShading: true });
      const folMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.9, flatShading: true });
      windify(folMat, 2.0);
      const trunks = new THREE.InstancedMesh(trunkGeo, trunkMat, list.length);
      const fol = new THREE.InstancedMesh(folGeo, folMat, list.length);
      trunks.castShadow = true; trunks.receiveShadow = true; fol.castShadow = true; fol.receiveShadow = true;
      list.forEach((t, i) => {
        const ry = rng() * TAU; const s = t.s;
        dummy.position.set(t.x, t.y - 0.1, t.z); dummy.rotation.set(0, ry, 0); dummy.scale.set(s, s * (0.9 + rng() * 0.35), s); dummy.updateMatrix();
        trunks.setMatrixAt(i, dummy.matrix); fol.setMatrixAt(i, dummy.matrix);
        const pal = rng() < 0.22 ? autumn : greens; _c.setHex(pal[Math.floor(rng() * pal.length)]); _c.offsetHSL(0, 0, (rng() - 0.5) * 0.05);
        fol.setColorAt(i, _c);
        if (rng() < 0.6) this.colliders.push({ x: t.x, z: t.z, r: (pine ? 0.38 : 0.46) * s, y: t.y - 0.3, top: t.y + (pine ? 3.2 : 3.6) * s, kind: 'tree', player: true });
      });
      trunks.instanceMatrix.needsUpdate = true; fol.instanceMatrix.needsUpdate = true; fol.instanceColor.needsUpdate = true;
      this.scene.add(trunks); this.scene.add(fol);
    };
    makeTreeSet(pineM, true); makeTreeSet(leafM, false);
    this.anim.trees = pineM.length + leafM.length;

    // ----- rocks -----
    const rockList = [];
    tries = 0;
    while (rockList.length < (this.low ? 140 : 240) && tries++ < 3000) {
      const a = rng() * TAU, r = Math.sqrt(rng()) * 205; const x = Math.cos(a) * r, z = Math.sin(a) * r;
      const h = heightAt(x, z); if (h < 1.0) continue; if (riverDistance(x, z) < 7) continue; if (roadDistance(x, z) < 2.6) continue;
      let skip = false; for (const p of POIS) if (Math.hypot(x - p.x, z - p.z) < p.r * 0.72) { skip = true; break; } if (skip) continue;
      for (const c of this.crystals) if (Math.hypot(x - c.x, z - c.z) < 4) { skip = true; break; } if (skip) continue;
      const big = rng() < 0.18;
      const s = big ? 1.5 + rng() * 1.3 : 0.35 + rng() * 0.95;
      if (big) { for (const o of rockList) if (Math.hypot(x - o.x, z - o.z) < 4 + o.s) { skip = true; break; } }
      if (skip) continue;
      rockList.push({ x, z, h, s, ry: rng() * TAU, rx: rng() * 0.6, rz: rng() * 0.6, tuft: rng() < 0.25 });
    }
    const rockGeo = new THREE.DodecahedronGeometry(1, 0);
    const rockMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.96, flatShading: true });
    const rocks = new THREE.InstancedMesh(rockGeo, rockMat, rockList.length); rocks.castShadow = true; rocks.receiveShadow = true;
    const rcol = [0x666a70, 0x777a7d, 0x565b64, 0x6f6a62, 0x5e646c];
    rockList.forEach((rk, i) => {
      dummy.position.set(rk.x, rk.h + rk.s * 0.22, rk.z); dummy.rotation.set(rk.rx, rk.ry, rk.rz); dummy.scale.set(rk.s * (0.8 + rng() * 0.5), rk.s * (0.6 + rng() * 0.45), rk.s * (0.8 + rng() * 0.5)); dummy.updateMatrix();
      rocks.setMatrixAt(i, dummy.matrix); _c.setHex(rcol[Math.floor(rng() * rcol.length)]); rocks.setColorAt(i, _c);
      if (rk.s > 1.25) this.colliders.push({ x: rk.x, z: rk.z, r: rk.s * 0.85, y: rk.h - 0.3, top: rk.h + rk.s * 1.1, kind: 'rock', player: true });
    });
    rocks.instanceColor.needsUpdate = true; this.scene.add(rocks);

    // ----- cliffs (hero rock spires) -----
    const cliffDefs = [
      [-68, -108, 19, 4.4, 1.3], [-93, -72, 15, 4.8, 2.1], [62, -120, 21, 5.0, 0.8], [96, -114, 17, 4.2, 2.8],
      [-154, 28, 14, 4.2, 1.9], [124, 42, 13, 3.8, 0.4], [-38, 143, 12, 4.0, 2.3], [24, 112, 13, 4.2, 1.1],
      [162, -88, 18, 4.6, 0.7], [-116, -20, 11, 3.5, 2.6], [-166, 156, 12, 4.5, 0.2], [176, 130, 13, 4.5, 1.6],
    ];
    cliffDefs.forEach(([x, z, h, r, seed], i) => {
      const geo = makeCliffGeo(seed); const mat = new THREE.MeshStandardMaterial({ color: i % 2 ? 0x5e6268 : 0x686c71, roughness: 0.97, flatShading: true });
      const m = new THREE.Mesh(geo, mat); const gy = heightAt(x, z);
      m.position.set(x, gy + h * 0.5 - 0.8, z); m.scale.set(r, h / 8, r); m.rotation.y = seed * 1.7; m.castShadow = true; m.receiveShadow = true; this.scene.add(m);
      this.colliders.push({ x, z, r: r * 0.8, y: gy - 0.5, top: gy + h * 0.92, kind: 'cliff', player: true });
    });

    // ----- grass tufts and wildflowers -----
    const grassCount = this.low ? 700 : 1500; const grassGeo = new THREE.ConeGeometry(0.16, 0.9, 3); grassGeo.translate(0, 0.45, 0);
    const grassMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 1, flatShading: true });
    const grass = new THREE.InstancedMesh(grassGeo, grassMat, grassCount); grass.castShadow = false; grass.receiveShadow = false;
    let gi = 0; tries = 0;
    while (gi < grassCount && tries++ < 8000) {
      const a = rng() * TAU, r = Math.sqrt(rng()) * 190; const x = Math.cos(a) * r, z = Math.sin(a) * r;
      const h = heightAt(x, z); if (h < 1.8 || h > 27) continue; if (slopeAt(x, z) > 0.7) continue;
      if (riverDistance(x, z) < 7.5 || roadDistance(x, z) < 2.0) continue;
      let skip = false; for (const p of POIS) if (p.type !== 'ruins' && p.type !== 'boss' && Math.hypot(x - p.x, z - p.z) < p.r * 0.55) { skip = true; break; } if (skip) continue;
      dummy.position.set(x, h - 0.02, z); dummy.rotation.set((rng() - 0.5) * 0.25, rng() * TAU, (rng() - 0.5) * 0.25); const sc = 0.55 + rng() * 0.8; dummy.scale.set(sc, sc * (0.8 + rng() * 0.7), sc); dummy.updateMatrix();
      grass.setMatrixAt(gi, dummy.matrix);
      const cols = [0x5f8a3d, 0x769a46, 0x8da14a, 0x4f7a3d, 0xa1a354]; _c.setHex(cols[Math.floor(rng() * cols.length)]); grass.setColorAt(gi, _c); gi++;
    }
    grass.count = gi; grass.instanceColor.needsUpdate = true; this.scene.add(grass);

    const flowerCount = this.low ? 130 : 280; const flGeo = new THREE.OctahedronGeometry(0.12, 0); const flMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.8, flatShading: true, emissive: 0x111111 });
    const flowers = new THREE.InstancedMesh(flGeo, flMat, flowerCount); let fi = 0; tries = 0;
    while (fi < flowerCount && tries++ < 5000) {
      const a = rng() * TAU, r = Math.sqrt(rng()) * 165; const x = Math.cos(a) * r, z = Math.sin(a) * r;
      const h = heightAt(x, z); if (h < 2.2 || h > 24 || slopeAt(x, z) > 0.6 || riverDistance(x, z) < 8 || roadDistance(x, z) < 2.5) continue;
      let skip = false; for (const p of POIS) if (p.type !== 'ruins' && p.type !== 'boss' && Math.hypot(x - p.x, z - p.z) < p.r * 0.64) { skip = true; break; } if (skip) continue;
      dummy.position.set(x, h + 0.43, z); dummy.rotation.set(rng() * 2, rng() * TAU, 0); const sc = 0.8 + rng() * 0.9; dummy.scale.set(sc, sc * 0.75, sc); dummy.updateMatrix();
      flowers.setMatrixAt(fi, dummy.matrix);
      const fc = [0xfff2c9, 0xffd65e, 0xb99cf0, 0x9bd5ff, 0xff9aa8, 0xffffff]; _c.setHex(fc[Math.floor(rng() * fc.length)]); flowers.setColorAt(fi, _c); fi++;
    }
    flowers.count = fi; flowers.instanceColor.needsUpdate = true; this.scene.add(flowers);
  }

  /* ---------------------------- roads ---------------------------- */
  buildRoads() {
    const positions = [], colors = [];
    const c = new THREE.Color();
    for (const road of ROADS) {
      const curve = new THREE.CatmullRomCurve3(road.map(([x, z]) => new THREE.Vector3(x, 0, z)), false, 'catmullrom', 0.35);
      const len = curve.getLength(); const n = Math.ceil(len / 2.2);
      let prev = null;
      for (let i = 0; i <= n; i++) {
        const pt = curve.getPoint(i / n); const tan = curve.getTangent(i / n);
        const x = pt.x, z = pt.z, h = heightAt(x, z);
        const nx = -tan.z, nz = tan.x; const hw = 1.45 + Math.sin(i * 1.7) * 0.18;
        const lx = x + nx * hw, lz = z + nz * hw, rx = x - nx * hw, rz = z - nz * hw;
        const cur = { l: [lx, heightAt(lx, lz) + 0.055, lz], r: [rx, heightAt(rx, rz) + 0.055, rz], y: h };
        if (prev && prev.y > WATER_Y + 0.35 && cur.y > WATER_Y + 0.35) {
          const L0 = prev.l, R0 = prev.r, L1 = cur.l, R1 = cur.r;
          positions.push(...L0, ...R0, ...L1, ...R0, ...R1, ...L1);
          for (let k = 0; k < 6; k++) { const v = 0.42 + noise2(x * 0.4, z * 0.4) * 0.12; c.setRGB(v * 1.06, v * 0.86, v * 0.64); colors.push(c.r, c.g, c.b); }
        }
        prev = cur;
      }
    }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3)); geo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3)); geo.computeVertexNormals();
    const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, metalness: 0, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, side: THREE.DoubleSide });
    const m = new THREE.Mesh(geo, mat); m.receiveShadow = true; m.frustumCulled = false; this.scene.add(m);
  }

  buildAtmosphereDetails() {
    // subtle fireflies / dust motes around the starting hill & Brann
    const rng = mulberry32(77);
    // smoke planes? (already done via particles). Add signposts near crossroads.
    const geo = new THREE.BoxGeometry(0.18, 2.2, 0.18); const postMat = MAT.wood; const signMat = MAT.woodLight;
    for (const [x, z, ry] of [[-12, 24, 0.5], [24, 50, -0.4], [-66, -16, 1.2], [52, 57, -0.6], [-30, -118, 0.2], [106, -52, -0.8]]) {
      const h = heightAt(x, z); const g = new THREE.Group();
      const post = new THREE.Mesh(geo, postMat); post.position.y = 1.1; post.castShadow = true; g.add(post);
      const sign = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.42, 0.1), signMat); sign.position.set(0.36, 1.8, 0); sign.rotation.z = -0.05; sign.castShadow = true; g.add(sign);
      const arrow = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.5, 4), signMat); arrow.position.set(1.12, 1.8, 0); arrow.rotation.z = -Math.PI / 2; arrow.castShadow = true; g.add(arrow);
      g.position.set(x, h, z); g.rotation.y = ry; this.scene.add(g);
    }
  }

  /* ---------------------------- rain ---------------------------- */
  buildRain() {
    const N = this.low ? 800 : 1500;
    this.rainN = N;
    const pos = new Float32Array(N * 6);
    this.rainPos = pos; this.rainDrops = [];
    for (let i = 0; i < N; i++) this.rainDrops.push({ x: (Math.random() - 0.5) * 64, y: Math.random() * 30, z: (Math.random() - 0.5) * 64, v: 28 + Math.random() * 16, len: 0.8 + Math.random() * 0.9 });
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3).setUsage(THREE.DynamicDrawUsage));
    const mat = new THREE.LineBasicMaterial({ color: 0xc3e2ff, transparent: true, opacity: 0.5, depthWrite: false, blending: THREE.AdditiveBlending, fog: true });
    this.rain = new THREE.LineSegments(geo, mat); this.rain.frustumCulled = false; this.rain.visible = false; this.rain.renderOrder = 6; this.scene.add(this.rain);
  }
  updateRain(dt, cam, rainEff, windEff) {
    const active = Math.floor(clamp(rainEff * 1.08, 0, 1) * this.rainN);
    this.rain.visible = active > 0; if (!active) return;
    this.rain.geometry.setDrawRange(0, active * 2);
    const pos = this.rainPos; const wx = this.windVec.x * (4 + windEff * 22), wz = this.windVec.y * (4 + windEff * 22);
    for (let i = 0; i < active; i++) {
      const d = this.rainDrops[i];
      d.y -= d.v * dt; d.x += wx * dt; d.z += wz * dt;
      if (d.y < -4) { d.y = cam.y + 14 + Math.random() * 18; d.x = (Math.random() - 0.5) * 64 + cam.x; d.z = (Math.random() - 0.5) * 64 + cam.z; }
      // wrap around camera
      let rx = d.x - cam.x; if (rx > 32) d.x -= 64; else if (rx < -32) d.x += 64;
      let rz = d.z - cam.z; if (rz > 32) d.z -= 64; else if (rz < -32) d.z += 64;
      const k = i * 6; const fall = d.len;
      pos[k] = d.x; pos[k + 1] = d.y; pos[k + 2] = d.z;
      pos[k + 3] = d.x - this.windVec.x * (0.12 + windEff * 0.35) * fall; pos[k + 4] = d.y + fall * 1.35; pos[k + 5] = d.z - this.windVec.y * (0.12 + windEff * 0.35) * fall;
    }
    this.rain.material.opacity = 0.24 + 0.34 * clamp(rainEff, 0, 1);
    this.rain.geometry.attributes.position.needsUpdate = true;
  }

  /* ---------------------------- weather & environment ---------------------------- */
  setWeather(name, instant = false, fromAuto = false) {
    if (!WEATHERS[name]) return;
    const prev = this.weatherName; this.weatherName = name; this.weatherTarget = { ...WEATHERS[name] };
    if (instant) { this.cur = { ...WEATHERS[name] }; }
    if (!fromAuto) { this.weatherClock = 0; if (this.autoTimer) this.autoTimer = 0; }
    if (prev !== name && this.onWeatherChange) this.onWeatherChange(name, prev);
  }
  triggerFlash(s = 1) { this.flash = Math.max(this.flash, s); }
  get weatherLabel() { return WEATHER_LABEL[this.weatherName] || 'Éclaircies'; }
  setDayTime(t) { this.dayTime = ((t % 1) + 1) % 1; }

  updateEnvironment(dt, focus = { x: 0, y: 15, z: 48 }, first = false) {
    this.time += dt;
    this.dayTime = (this.dayTime + dt / WORLD.cycleSeconds) % 1;
    // scripted weather cycle
    if (this.autoWeather && !this.weatherFrozen) {
      this.weatherClock += dt;
      // don't let scripted sunny weather stomp on forced storm from transformation
      if (this.weatherClock >= WEATHER_SEQ[this.weatherIdx][1]) {
        this.weatherClock = 0; this.weatherIdx = (this.weatherIdx + 1) % WEATHER_SEQ.length;
        const [nm] = WEATHER_SEQ[this.weatherIdx]; this.setWeather(nm, false, true);
      }
    }
    const T = this.weatherTarget, rate = first ? 100 : 0.22;
    for (const k of ['cloud', 'rain', 'storm', 'wind', 'dark']) this.cur[k] = damp(this.cur[k], T[k], first ? 1000 : rate, dt);
    this.skyDarken = damp(this.skyDarken, this.skyDarkenTarget, 2.4, dt);
    this.stormOverride = damp(this.stormOverride, this.stormOverrideTarget, 2.0, dt);
    const so = clamp(this.stormOverride, 0, 1), sd = clamp(this.skyDarken, 0, 1);
    const cloud = clamp(this.cur.cloud + so * 0.28 + sd * 0.22, 0, 1.12);
    const rain = clamp(this.cur.rain + so * 0.72 + sd * 0.25, 0, 1.2);
    const storm = clamp(this.cur.storm + so * 0.85, 0, 1.25);
    const wind = clamp(this.cur.wind + so * 0.75 + sd * 0.25, 0, 1.5);
    const dark = clamp(this.cur.dark * 0.65 + sd * 0.72 + so * 0.12, 0, 1);
    this.effective = { cloud, rain, storm, wind, dark };
    this.rainLevel = clamp(rain, 0, 1); this.stormFactor = clamp(storm, 0, 1);
    this.flash = Math.max(0, this.flash - dt * 3.8);

    const ang = (this.dayTime - 0.25) * TAU; const cosA = Math.cos(ang), elev = Math.sin(ang);
    this.sunDir.set(cosA * 0.95, elev, 0.36).normalize();
    this.moonDir.set(-cosA * 0.55, -elev, -0.3).normalize();
    const sunrise = this.dayTime < 0.5;
    const dayMix = smoothstep(-0.1, 0.28, elev);
    const tw = Math.pow(1 - clamp(Math.abs(elev) / 0.36, 0, 1), 1.5);
    const C = this.colors;
    C.top.copy(PAL.nTop).lerp(PAL.dTop, dayMix).lerp(sunrise ? PAL.rTop : PAL.sTop, tw * 0.78);
    C.horizon.copy(PAL.nHor).lerp(PAL.dHor, dayMix).lerp(sunrise ? PAL.rHor : PAL.sHor, tw * 0.86);
    C.bottom.copy(PAL.nBot).lerp(PAL.dBot, dayMix).lerp(sunrise ? PAL.rBot : PAL.sBot, tw * 0.7);
    C.sun.copy(PAL.nSun).lerp(PAL.dSun, dayMix).lerp(sunrise ? PAL.rSun : PAL.sSun, tw * 0.9);
    C.cloud.copy(PAL.nCloud).lerp(PAL.dCloud, dayMix).lerp(sunrise ? PAL.rCloud : PAL.sCloud, tw * 0.85);
    const grey = cloud * (0.25 + 0.75 * dayMix);
    C.top.lerp(PAL.greyTop, clamp(grey * 0.42, 0, 0.8));
    C.horizon.lerp(PAL.greyHor, clamp(grey * 0.46, 0, 0.82));
    C.cloud.lerp(PAL.greyCloud, clamp(cloud * 0.55, 0, 0.85));
    C.top.multiplyScalar(1 - 0.42 * dark - 0.12 * cloud); C.horizon.multiplyScalar(1 - 0.3 * dark - 0.06 * cloud); C.cloud.multiplyScalar(1 - 0.32 * dark);
    C.fog.copy(C.horizon).lerp(PAL.greyHor, 0.25 * cloud);
    this.night = 1 - smoothstep(-0.12, 0.12, elev);

    // light selection: sun by day, moon by night
    const sunF = smoothstep(-0.03, 0.14, elev), moonF = 1 - sunF;
    _v.copy(this.sunDir).multiplyScalar(sunF).addScaledVector(this.moonDir, moonF).normalize();
    this.lightDir.copy(_v);
    const sunInt = sunF * (0.35 + 3.05 * dayMix) * (1 - 0.52 * Math.min(1, cloud)) * (1 - 0.5 * dark);
    const moonInt = moonF * 0.62 * (1 - 0.35 * Math.min(1, cloud)) * (1 - 0.3 * dark);
    this.sunLight.color.copy(C.sun);
    this.sunLight.intensity = Math.max(0.08, sunInt + moonInt);
    this.sunLight.position.set(focus.x + _v.x * 95, (focus.y || 15) + _v.y * 95, focus.z + _v.z * 95);
    this.sunLight.target.position.set(focus.x, focus.y || 0, focus.z); this.sunLight.target.updateMatrixWorld();
    this.hemi.color.copy(C.horizon).lerp(C.top, 0.55); this.hemi.groundColor.setHex(dayMix > 0.4 ? 0x463a2c : 0x10131d);
    this.hemi.intensity = (0.68 + 0.72 * dayMix) * (1 - 0.24 * Math.min(1, cloud)) * (1 - 0.28 * dark);
    this.rimLight.intensity = (0.24 + 0.42 * dayMix) * (1 - 0.3 * dark) + 0.1; this.rimLight.color.copy(C.horizon).lerp(new THREE.Color(0x5b8ed6), 0.5);
    this.exposure = 1.04 + 0.06 * dayMix - 0.12 * dark;
    this.fogDensity = lerp(0.0026, 0.0044, Math.min(1, cloud)) + dark * 0.0032 + this.night * 0.0009;
    this.scene.fog.color.copy(C.fog); this.scene.fog.density = this.fogDensity;
    this.windAngle += dt * 0.035 * (0.4 + wind);
    this.windVec.set(Math.cos(this.windAngle), Math.sin(this.windAngle));

    // sky uniforms
    const su = this.skyUniforms;
    su.uTop.value.copy(C.top); su.uHorizon.value.copy(C.horizon); su.uBottom.value.copy(C.bottom); su.uCloudColor.value.copy(C.cloud);
    su.uSunDir.value.copy(_v); su.uSunColor.value.copy(C.sun).multiplyScalar(lerp(sunF, 0.7, moonF));
    su.uCloud.value = clamp(cloud, 0, 1); su.uNight.value = smoothstep(0.1, -0.18, elev); su.uTime.value = this.time;
    su.uFlash.value = this.flash; su.uDark.value = dark; su.uWind.value.copy(this.windVec);
    this.sky.position.copy(this.camera.position);
    // water uniforms
    const wu = this.waterUniforms;
    wu.uTime.value = this.time; wu.uTop.value.copy(C.top); wu.uHorizon.value.copy(C.horizon); wu.uFogColor.value.copy(C.fog); wu.uFogDensity.value = this.fogDensity;
    wu.uSunDir.value.copy(this.lightDir); wu.uSunColor.value.copy(C.sun).multiplyScalar(0.9); wu.uFlash.value = this.flash; wu.uDark.value = dark; wu.uWind.value = wind;
    // shared wind/animation
    this._uTime.value = this.time; this._uWind.value = wind;
    MAT.window.emissiveIntensity = lerp(2.6, 0.45, dayMix) + tw * 0.7;
    if (this.ruinRing) { this.ruinRing.material.opacity = 0.32 + 0.2 * Math.sin(this.time * 1.5) + this.flash * 0.3; }
    // bonfires
    for (const bf of this.bonfires) {
      const fl = 0.82 + Math.sin(this.time * 11 + bf.x) * 0.1 + Math.sin(this.time * 23 + bf.z) * 0.07;
      bf.light.intensity = bf.baseIntensity * fl * (bf.frozen ? 1.5 : (0.5 + 0.8 * (1 - dayMix)));
      bf.glow.material.opacity = 0.38 + 0.22 * fl * (bf.frozen ? 1.2 : 1);
      bf.flames.forEach((f, i) => { f.scale.y = 0.85 + 0.25 * Math.sin(this.time * 9 + i * 2 + bf.x); f.scale.x = 0.9 + 0.12 * Math.sin(this.time * 13 + i); f.rotation.y = this.time * (1 + i * 0.3); });
      bf.glow.scale.setScalar((4.8 + Math.sin(this.time * 7 + bf.z) * 0.5));
    }
    for (const b of this.banners) animateBannerLocal(b, this.time, wind);
    // crystals
    for (const c of this.crystals) {
      c.activeBlend = damp(c.activeBlend, c.active ? 1 : 0, 4, dt);
      const rig = c.rig, ab = c.activeBlend, t = this.time + c.phase;
      rig.blend = ab;
      rig.shards.rotation.y = t * (0.18 + ab * 0.5); rig.shards.position.y = Math.sin(t * 1.4) * 0.1 + ab * 0.25;
      rig.crystalMat.emissiveIntensity = 0.38 + 0.1 * Math.sin(t * 2.2) + ab * 3.0;
      rig.coreMat.opacity = 0.15 + 0.25 * Math.sin(t * 3.1) * 0.5 + ab * 0.45;
      rig.beamMat.opacity = 0.045 + ab * 0.13 + Math.sin(t * 2.7) * 0.015 + this.flash * 0.08;
      rig.glowMat.opacity = 0.16 + ab * 0.55;
      rig.glow.scale.setScalar(4.2 + ab * 3.4 + Math.sin(t * 2.1) * 0.35);
      rig.ringMat.opacity = 0.18 + ab * 0.55 + Math.sin(t * 2.4) * 0.06;
      rig.ring.rotation.z = t * 0.3 * (0.4 + ab);
      rig.beam.scale.x = rig.beam.scale.z = 1 + ab * 0.35;
    }
    // arena ring pulse
    if (this.arenaInfo) { this.arenaInfo.ringMat.opacity = 0.3 + 0.12 * Math.sin(this.time * 2.0) + this.flash * 0.35; }
    // rain
    this.updateRain(dt, this.camera.position, rain, wind);
    // props physics
    this.updateProps(dt);
    this.sky.position.set(this.camera.position.x, this.camera.position.y, this.camera.position.z);
  }

  /* ---------------------------- props physics ---------------------------- */
  updateProps(dt) {
    if (dt <= 0) return;
    for (const p of this.props) {
      const ground = heightAt(p.pos.x, p.pos.z) + p.rest;
      const moving = p.vel.lengthSq() > 0.0004 || p.angVel.lengthSq() > 0.0004 || p.pos.y > ground + 0.01;
      if (!moving) { p.pos.y = damp(p.pos.y, ground, 12, dt); p.mesh.position.copy(p.pos); continue; }
      p.vel.y -= 26 * dt;
      p.pos.addScaledVector(p.vel, dt);
      // ground contact
      const gy = heightAt(p.pos.x, p.pos.z) + p.rest;
      if (p.pos.y < gy) {
        p.pos.y = gy;
        if (p.vel.y < -1.2) { p.vel.y = -p.vel.y * 0.38; p.angVel.x += p.vel.z * 0.6; p.angVel.z -= p.vel.x * 0.6; this.lastBounce = this.time; }
        else p.vel.y = 0;
        p.vel.x *= Math.exp(-4.2 * dt); p.vel.z *= Math.exp(-4.2 * dt);
        p.angVel.multiplyScalar(Math.exp(-3.4 * dt));
      } else p.angVel.multiplyScalar(Math.exp(-0.25 * dt));
      // world bounds & colliders (cheap)
      for (const c of this.colliders) {
        if (c.kind === 'tree' || c.kind === 'rock' || c.kind === 'cliff') continue;
        const dx = p.pos.x - c.x, dz = p.pos.z - c.z; const rr = c.r + p.radius * 0.7;
        const dd = Math.hypot(dx, dz);
        if (dd < rr && dd > 0.001 && p.pos.y < c.top + 0.3) {
          const nx = dx / dd, nz = dz / dd; p.pos.x = c.x + nx * rr; p.pos.z = c.z + nz * rr;
          const vn = p.vel.x * nx + p.vel.z * nz; if (vn < 0) { p.vel.x -= 1.5 * vn * nx; p.vel.z -= 1.5 * vn * nz; }
        }
      }
      const r = Math.hypot(p.pos.x, p.pos.z); if (r > 214) { p.pos.x *= 214 / r; p.pos.z *= 214 / r; p.vel.multiplyScalar(-0.3); }
      p.mesh.position.copy(p.pos);
      p.mesh.rotation.x += p.angVel.x * dt; p.mesh.rotation.z += p.angVel.z * dt; p.mesh.rotation.y += p.angVel.y * dt;
      if (p.vel.lengthSq() < 0.01 && p.angVel.lengthSq() < 0.02 && p.pos.y <= gy + 0.03) { p.vel.set(0, 0, 0); p.angVel.set(0, 0, 0); p.pos.y = gy; }
    }
  }
  blastProps(pos, radius, force = 8, up = 4) {
    let n = 0;
    for (const p of this.props) {
      const dx = p.pos.x - pos.x, dz = p.pos.z - pos.z, dy = p.pos.y - pos.y; const d = Math.hypot(dx, dy, dz);
      if (d < radius) {
        const k = (1 - d / radius) * force / Math.sqrt(p.mass || 1); const nx = dx / (d || 1), nz = dz / (d || 1);
        p.vel.x += nx * k; p.vel.z += nz * k; p.vel.y += up * (0.5 + Math.random() * 0.8) * (1 - d / radius * 0.4);
        p.angVel.set((Math.random() - 0.5) * 9, (Math.random() - 0.5) * 5, (Math.random() - 0.5) * 9); n++;
      }
    }
    return n;
  }

  /* ---------------------------- queries ---------------------------- */
  getZoneInfo(x, z) {
    for (const p of POIS) { if (Math.hypot(x - p.x, z - p.z) < p.r * 1.03) return { id: p.id, type: p.type, name: p.name }; }
    if (riverDistance(x, z) < 10) return { id: 'river', type: 'water', name: 'Rivière de Sárheim' };
    const h = heightAt(x, z);
    if (h > 24) return { id: 'mount', type: 'mountain', name: 'Hauteurs du Nord' };
    return { id: 'wild', type: 'field', name: 'Terres sauvages' };
  }
  resolvePlayer(pos, radius = 0.55) {
    for (const c of this.colliders) {
      if (!c.player) continue;
      if (pos.y > c.top - 0.2) continue;
      const dx = pos.x - c.x, dz = pos.z - c.z; const rr = c.r + radius; const d2 = dx * dx + dz * dz;
      if (d2 < rr * rr) {
        const d = Math.sqrt(d2) || 0.001; const nx = dx / d, nz = dz / d;
        pos.x = c.x + nx * rr; pos.z = c.z + nz * rr;
      }
    }
    // soft circular boundary
    const r = Math.hypot(pos.x, pos.z);
    if (r > WORLD.radius) { const k = WORLD.radius / r; pos.x *= k; pos.z *= k; return true; }
    return false;
  }
  sphereCollision(p, radius, out) {
    // nearest collision against cylindrical/box-ish static colliders; returns strongest overlap
    let hit = null;
    for (const c of this.colliders) {
      const cy = clamp(p.y, c.y, c.top); const dx = p.x - c.x, dy = p.y - cy, dz = p.z - c.z;
      const rr = c.r + radius; const d2 = dx * dx + dy * dy + dz * dz;
      if (d2 < rr * rr) {
        const d = Math.sqrt(d2) || 0.001;
        if (!hit || (rr - d) > hit.pen) hit = { nx: dx / d, ny: dy / d, nz: dz / d, pen: rr - d, collider: c, kind: c.kind };
      }
    }
    if (out && hit) out.copy(hit); return hit;
  }
}

// local banner animator (avoids circular import with structures helper)
function animateBannerLocal(b, time, wind) {
  const pos = b.geo.attributes.position; const arr = pos.array;
  for (let i = 0; i < pos.count; i++) {
    const bx = b.base[i * 3], by = b.base[i * 3 + 1], bz = b.base[i * 3 + 2];
    const k = Math.max(0, (bx - 0.06) / b.width);
    const wave = Math.sin(time * (2.2 + wind * 2.4) - k * 4.2 + by * 0.8) * (0.07 + 0.17 * wind) * k + Math.sin(time * 1.3 + by * 1.7) * 0.04 * k;
    arr[i * 3 + 2] = bz - Math.abs(wave) * 0.8 - k * 0.12 * wind;
    arr[i * 3] = bx + k * 0.08 * Math.sin(time * 1.7 + by);
  }
  pos.needsUpdate = true;
}

function makeCliffGeo(seed) {
  const geo = new THREE.CylinderGeometry(1.1, 2.0, 8, 7, 5);
  const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    const a = Math.atan2(z, x); const t = (y + 4) / 8;
    const k = 1 + 0.22 * Math.sin(a * 3 + seed) + 0.14 * Math.sin(a * 5 - seed * 2 + y * 0.8);
    p.setXYZ(i, x * k + Math.sin(y * 0.9 + seed) * 0.2 * (1 - t), y + Math.sin(a * 2 + seed) * 0.35 * (1 - t), z * k + Math.cos(y * 1.1 + seed) * 0.2 * (1 - t));
  }
  geo.computeVertexNormals(); return geo;
}
