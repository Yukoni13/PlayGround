// ---------------------------------------------------------------------------
// THOR — L'ÉVEIL DU TONNERRE · runtime principal
// ---------------------------------------------------------------------------
import * as THREE from '../vendor/three.module.min.js';
import {
  WORLD_SIZE, WORLD_HALF, PLAY_RADIUS, WATER_LEVEL, LOCATIONS, CAMP_KEYS, CRYSTAL_KEYS,
  ZONE_KEYS, ENEMY_TYPES, SKILL_BRANCHES, PASSIVES, ROMAN
} from './config.js';
import {
  TAU, clamp, lerp, smoothstep, damp, rand, randInt, pick, angleDiff, angleDamp, normalizeAngle,
  projectToScreen, formatTime, raySphere
} from './utils.js';
import { buildWorld, heightAt, riverX, mapWorldToPx, mapPxToWorld } from './world.js';
import {
  createThor, updateThorCape, createMjolnir, createEnemyModel, setEnemyFlash, createNpcModel
} from './models.js';
import {
  makeGlowTexture, makeDustTexture, makeRainTexture, makeCrackTexture, makeRuneRingTexture, makeCanvas
} from './textures.js';
import { AudioEngine } from './audio.js';

// ---------------------------------------------------------------------------
// DOM helpers
// ---------------------------------------------------------------------------
const $ = (id) => document.getElementById(id);
const svgIcon = (name) => `<svg class="ic"><use href="#i-${name}"/></svg>`;
const qs = (sel, root = document) => root.querySelector(sel);
const qsa = (sel, root = document) => Array.from(root.querySelectorAll(sel));

const IS_TOUCH = ('ontouchstart' in window) || navigator.maxTouchPoints > 0 || matchMedia('(pointer: coarse)').matches;
const IS_SMALL = () => window.innerWidth <= 860;

// ---------------------------------------------------------------------------
// Global audio
// ---------------------------------------------------------------------------
const audio = new AudioEngine();
const audioReady = () => !!(audio.ctx && audio.ctx.state === 'running');

// ---------------------------------------------------------------------------
// Renderer / scene / camera
// ---------------------------------------------------------------------------
const canvas = $('game-canvas');
let renderer;
try {
  renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance', alpha: false, stencil: false });
} catch (err) {
  const le = $('loading-err');
  if (le) { le.textContent = 'WebGL indisponible : ' + (err && err.message ? err.message : err); le.classList.remove('hidden'); }
  throw err;
}
const PIXEL_CAP = IS_TOUCH ? 1.5 : 1.75;
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, PIXEL_CAP));
renderer.setSize(window.innerWidth, window.innerHeight, false);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.12;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x8fb6d4);
scene.fog = new THREE.FogExp2(0xa9c4d8, 0.0032);

const camera = new THREE.PerspectiveCamera(58, window.innerWidth / window.innerHeight, 0.1, 1600);

// ---------------------------------------------------------------------------
// Shared textures for FX
// ---------------------------------------------------------------------------
const TEX = {
  glow: makeGlowTexture(),
  dust: makeDustTexture(),
  rain: makeRainTexture(),
  crack: makeCrackTexture(),
  runeRing: makeRuneRingTexture()
};

// ---------------------------------------------------------------------------
// Sky dome + lights
// ---------------------------------------------------------------------------
const skyUniforms = {
  topColor: { value: new THREE.Color(0x2d6cae) },
  horizonColor: { value: new THREE.Color(0xffd9a8) },
  bottomColor: { value: new THREE.Color(0x24323f) },
  sunDir: { value: new THREE.Vector3(0.4, 0.5, 0.2) },
  sunColor: { value: new THREE.Color(0xffd08a) },
  sunGlow: { value: 0.7 },
  night: { value: 0 },
  cloud: { value: 0.1 },
  flash: { value: 0 }
};
const skyMat = new THREE.ShaderMaterial({
  side: THREE.BackSide, depthWrite: false, depthTest: false, fog: false, uniforms: skyUniforms,
  vertexShader: `
    varying vec3 vDir;
    void main(){
      vDir = normalize(position);
      vec4 p = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      gl_Position = p.xyww;
    }`,
  fragmentShader: `
    uniform vec3 topColor; uniform vec3 horizonColor; uniform vec3 bottomColor;
    uniform vec3 sunDir; uniform vec3 sunColor; uniform float sunGlow; uniform float night; uniform float cloud; uniform float flash;
    varying vec3 vDir;
    float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
    void main(){
      vec3 d = normalize(vDir);
      float h = d.y;
      vec3 col = mix(horizonColor, topColor, pow(clamp(h, 0.0, 1.0), 0.52));
      col = mix(col, bottomColor, smoothstep(0.0, -0.35, h));
      // sun glow
      float sd = max(dot(d, normalize(sunDir)), 0.0);
      col += sunColor * pow(sd, 90.0) * sunGlow * 1.7;
      col += sunColor * pow(sd, 10.0) * sunGlow * 0.28;
      // soft cloud bands
      float c = sin(d.x * 5.0 + d.z * 3.0) * 0.5 + 0.5;
      float c2 = sin(d.z * 8.0 - d.x * 4.0 + 1.7) * 0.5 + 0.5;
      float cloudMask = smoothstep(0.15, 0.95, c * 0.6 + c2 * 0.4) * smoothstep(0.0, 0.25, h) * cloud;
      col = mix(col, mix(vec3(0.72, 0.77, 0.83), vec3(0.22, 0.26, 0.31), cloud), cloudMask * 0.7);
      // stars
      if (night > 0.02) {
        vec2 g = floor(d.xz * 190.0 / max(0.15, d.y + 0.35));
        float st = step(0.9965, hash(g + floor(d.y * 130.0)));
        col += vec3(0.85, 0.92, 1.0) * st * night * 0.9 * smoothstep(0.05, 0.4, h);
      }
      col += vec3(0.75, 0.88, 1.0) * flash * (0.55 + 0.45 * smoothstep(-0.1, 0.6, h));
      gl_FragColor = vec4(col, 1.0);
    }`
});
const skyDome = new THREE.Mesh(new THREE.SphereGeometry(900, 32, 18), skyMat);
skyDome.frustumCulled = false;
skyDome.renderOrder = -10;
scene.add(skyDome);

const hemiLight = new THREE.HemisphereLight(0xbcd7f2, 0x4d4a3c, 1.0);
scene.add(hemiLight);
const sunLight = new THREE.DirectionalLight(0xfff0d8, 2.4);
sunLight.castShadow = true;
const SHADOW_SIZE = IS_TOUCH ? 1024 : 2048;
sunLight.shadow.mapSize.set(SHADOW_SIZE, SHADOW_SIZE);
sunLight.shadow.camera.near = 1;
sunLight.shadow.camera.far = 260;
sunLight.shadow.camera.left = -52;
sunLight.shadow.camera.right = 52;
sunLight.shadow.camera.top = 52;
sunLight.shadow.camera.bottom = -52;
sunLight.shadow.bias = -0.0005;
sunLight.shadow.normalBias = 0.04;
scene.add(sunLight);
scene.add(sunLight.target);
const fillLight = new THREE.DirectionalLight(0x8fb8e8, 0.4);
scene.add(fillLight);

// ---------------------------------------------------------------------------
// Environment: time of day + weather
// ---------------------------------------------------------------------------
const env = {
  time: 16.6, dayLength: 780,
  daylight: 1, night: 0, storm: 0, rain: 0, cloud: 0.18, wind: 0.25,
  wet: 0, flash: 0, lightningT: 5,
  weatherKey: 'clear', weatherLabel: 'Éclaircies', weatherIcon: '☀',
  sunDir: new THREE.Vector3(0.4, 0.5, 0.2),
  waterDeep: new THREE.Color(0x0d3c4a), waterShallow: new THREE.Color(0x2f8292), waterSky: new THREE.Color(0x9fd3e8)
};
const WEATHERS = {
  clear: { label: 'Éclaircies', icon: '☀', cloud: 0.16, rain: 0, storm: 0, wind: 0.22 },
  cloudy: { label: 'Ciel couvert', icon: '⛅', cloud: 0.62, rain: 0, storm: 0, wind: 0.4 },
  rain: { label: 'Pluie', icon: '🌧', cloud: 0.82, rain: 0.78, storm: 0, wind: 0.55 },
  storm: { label: 'Orage', icon: '⛈', cloud: 0.96, rain: 1.0, storm: 1.0, wind: 0.85 }
};
const WEATHER_TARGET = { cloud: 0.16, rain: 0, storm: 0, wind: 0.22 };
let weatherTimer = 55;
const weatherEls = { icon: $('weather-icon'), label: $('weather-label'), clock: $('clock') };

function setWeather(key, silent = false) {
  const w = WEATHERS[key];
  if (!w) return;
  env.weatherKey = key; env.weatherLabel = w.label; env.weatherIcon = w.icon;
  WEATHER_TARGET.cloud = w.cloud; WEATHER_TARGET.rain = w.rain; WEATHER_TARGET.storm = w.storm; WEATHER_TARGET.wind = w.wind;
  if (weatherEls.icon) weatherEls.icon.textContent = w.icon;
  if (weatherEls.label) weatherEls.label.textContent = w.label;
  if (!silent && (key === 'storm' || key === 'rain')) {
    toast(key === 'storm' ? 'Un orage gronde sur Midgard' : 'La pluie s’abat sur Midgard', { type: 'cyan', icon: '☁' });
  }
}
function advanceWeather(dt) {
  weatherTimer -= dt;
  if (weatherTimer <= 0) {
    const cur = env.weatherKey;
    let next;
    const r = Math.random();
    if (cur === 'clear') next = r < 0.45 ? 'cloudy' : r < 0.65 ? 'rain' : 'clear';
    else if (cur === 'cloudy') next = r < 0.35 ? 'clear' : r < 0.68 ? 'rain' : r < 0.86 ? 'storm' : 'cloudy';
    else if (cur === 'rain') next = r < 0.3 ? 'cloudy' : r < 0.68 ? 'storm' : r < 0.85 ? 'clear' : 'rain';
    else next = r < 0.4 ? 'rain' : r < 0.72 ? 'cloudy' : r < 0.88 ? 'clear' : 'storm';
    setWeather(next);
    weatherTimer = 48 + Math.random() * 44;
  }
  env.cloud = damp(env.cloud, WEATHER_TARGET.cloud, 0.45, dt);
  env.rain = damp(env.rain, WEATHER_TARGET.rain, 0.55, dt);
  env.storm = damp(env.storm, WEATHER_TARGET.storm, 0.45, dt);
  env.wind = damp(env.wind, WEATHER_TARGET.wind, 0.6, dt);
  env.wet = damp(env.wet, env.rain > 0.2 ? 1 : 0, 0.4, dt);
}

const _cA = new THREE.Color(), _cB = new THREE.Color(), _cC = new THREE.Color();
const COL = {
  dayTop: new THREE.Color(0x2f6eb5), dayHorizon: new THREE.Color(0xbcdcf0), dayBottom: new THREE.Color(0x6f8ba0),
  duskTop: new THREE.Color(0x2b3f74), duskHorizon: new THREE.Color(0xffa766), duskBottom: new THREE.Color(0x3a3548),
  nightTop: new THREE.Color(0x050b1b), nightHorizon: new THREE.Color(0x101f38), nightBottom: new THREE.Color(0x070b13),
  stormTop: new THREE.Color(0x1d2834), stormHorizon: new THREE.Color(0x55636f), stormBottom: new THREE.Color(0x232c35),
  sunDay: new THREE.Color(0xfff2dc), sunDusk: new THREE.Color(0xff9c5a), moon: new THREE.Color(0x9db9e8),
  hemiDay: new THREE.Color(0xc4dcf4), hemiNight: new THREE.Color(0x31456b), hemiStorm: new THREE.Color(0x7e8d9c),
  groundDay: new THREE.Color(0x54503f), groundNight: new THREE.Color(0x141824),
  fogDay: new THREE.Color(0xb3cde0), fogDusk: new THREE.Color(0xd8a681), fogNight: new THREE.Color(0x0a1220), fogStorm: new THREE.Color(0x596773),
  waterDeepDay: new THREE.Color(0x0d3c4a), waterDeepNight: new THREE.Color(0x061822),
  waterShallowDay: new THREE.Color(0x2f8292), waterShallowNight: new THREE.Color(0x0d2b3a), waterShallowStorm: new THREE.Color(0x37505c),
  waterSkyDay: new THREE.Color(0x9fd3e8), waterSkyDusk: new THREE.Color(0xf0a97a), waterSkyNight: new THREE.Color(0x182b4a)
};

function updateEnvironment(dt, t) {
  env.time = (env.time + dt * (24 / env.dayLength)) % 24;
  advanceWeather(dt);

  // sun position
  const ang = ((env.time - 6) / 12) * Math.PI;
  const elev = Math.sin(ang);
  const az = ang + Math.PI * 0.12;
  env.sunDir.set(Math.cos(az) * 0.72, Math.max(-0.35, elev), Math.sin(az) * 0.52 + 0.1).normalize();
  const dayT = smoothstep(-0.14, 0.18, elev);
  const duskT = clamp(1 - Math.abs(elev) / 0.32, 0, 1) * smoothstep(-0.28, -0.02, elev) + 0.35 * clamp(1 - Math.abs(elev - 0.12) / 0.26, 0, 1);
  env.daylight = dayT;
  env.night = 1 - smoothstep(-0.2, 0.08, elev);
  const storm = env.storm, cloud = env.cloud, rain = env.rain;

  // lightning flash decay
  env.flash = Math.max(0, env.flash - dt * 2.6);
  const flash = env.flash * (0.4 + 0.6 * env.storm);
  skyUniforms.flash.value = flash;

  // sky colours
  _cA.copy(COL.dayTop).lerp(COL.nightTop, env.night).lerp(COL.stormTop, storm * 0.82);
  _cB.copy(COL.dayHorizon).lerp(COL.duskHorizon, clamp(duskT, 0, 1) * (1 - env.night * 0.7)).lerp(COL.nightHorizon, env.night).lerp(COL.stormHorizon, storm * 0.8);
  _cC.copy(COL.dayBottom).lerp(COL.nightBottom, env.night).lerp(COL.stormBottom, storm * 0.8);
  skyUniforms.topColor.value.copy(_cA);
  skyUniforms.horizonColor.value.copy(_cB);
  skyUniforms.bottomColor.value.copy(_cC);
  skyUniforms.sunDir.value.copy(env.sunDir);
  skyUniforms.sunColor.value.copy(COL.sunDay).lerp(COL.sunDusk, clamp(duskT, 0, 1)).lerp(COL.moon, env.night);
  skyUniforms.sunGlow.value = lerp(1.0, 0.18, env.night) * (1 - storm * 0.75);
  skyUniforms.night.value = env.night * (1 - storm * 0.8);
  skyUniforms.cloud.value = cloud;

  // fog
  _cA.copy(COL.fogDay).lerp(COL.fogDusk, clamp(duskT, 0, 1) * 0.75).lerp(COL.fogNight, env.night).lerp(COL.fogStorm, storm * 0.78);
  scene.fog.color.copy(_cA);
  scene.background.copy(_cA);
  scene.fog.density = 0.0028 + env.rain * 0.0022 + env.night * 0.0008;

  // lights
  const sunI = env.daylight * (1 - cloud * 0.62) * 2.7;
  sunLight.intensity = Math.max(0.12, sunI) + flash * 3.2;
  _cA.copy(COL.sunDay).lerp(COL.sunDusk, clamp(duskT, 0, 1) * 0.9).lerp(COL.moon, env.night);
  sunLight.color.copy(_cA);
  sunLight.position.copy(env.sunDir).multiplyScalar(120);
  if (env.sunDir.y < 0.12) sunLight.position.y = 22 + env.night * 40;
  hemiLight.intensity = lerp(0.82, 0.34, env.night) * (1 - storm * 0.32) + flash * 1.3;
  _cA.copy(COL.hemiDay).lerp(COL.hemiNight, env.night).lerp(COL.hemiStorm, storm * 0.7);
  hemiLight.color.copy(_cA);
  _cA.copy(COL.groundDay).lerp(COL.groundNight, env.night);
  hemiLight.groundColor.copy(_cA);
  fillLight.intensity = lerp(0.05, 0.42, env.night);

  // water palette
  env.waterDeep.copy(COL.waterDeepDay).lerp(COL.waterDeepNight, env.night);
  env.waterShallow.copy(COL.waterShallowDay).lerp(COL.waterShallowNight, env.night).lerp(COL.waterShallowStorm, storm * 0.7);
  env.waterSky.copy(COL.waterSkyDay).lerp(COL.waterSkyDusk, clamp(duskT, 0, 1) * 0.7).lerp(COL.waterSkyNight, env.night);

  // ambient lightning during storms
  if (env.storm > 0.55) {
    env.lightningT -= dt;
    if (env.lightningT <= 0) {
      env.lightningT = 2.4 + Math.random() * 5.5;
      triggerAmbientLightning();
    }
  }

  // UI clock / weather
  if (weatherEls.clock) weatherEls.clock.textContent = formatTime(env.time);
  if (weatherEls.label && weatherEls.label.textContent !== env.weatherLabel) weatherEls.label.textContent = env.weatherLabel;
}

// ---------------------------------------------------------------------------
// Sky lightning (ambient, visual only)
// ---------------------------------------------------------------------------
function triggerAmbientLightning() {
  env.flash = 1;
  const px = player.pos.x, pz = player.pos.z;
  const a = Math.random() * TAU, r = 35 + Math.random() * 45;
  const tx = clamp(px + Math.cos(a) * r, -WORLD_HALF + 5, WORLD_HALF - 5);
  const tz = clamp(pz + Math.sin(a) * r, -WORLD_HALF + 5, WORLD_HALF - 5);
  const ty = heightAt(tx, tz);
  const start = tmpV1.set(tx + rand(-16, 16), ty + 58, tz + rand(-16, 16));
  const end = tmpV2.set(tx, ty, tz);
  spawnBolt(start, end, { color: 0xcfeeff, width: 0.75, life: 0.22, jitter: 4.5, branches: 2 });
  spawnGlow(end, 0xbfe6ff, 10, 0.35);
  const dist = Math.hypot(tx - px, tz - pz);
  setTimeout(() => { audio.thunder(clamp(1 - dist / 110, 0.35, 1), false); }, Math.min(1600, dist * 22));
}

// ---------------------------------------------------------------------------
// Rain particle field (line segments around the player)
// ---------------------------------------------------------------------------
const RAIN_COUNT = IS_TOUCH ? 420 : 760;
const RAIN_AREA = 46, RAIN_HEIGHT = 30;
const rainGeo = new THREE.BufferGeometry();
const rainPos = new Float32Array(RAIN_COUNT * 6);
const rainDrops = [];
for (let i = 0; i < RAIN_COUNT; i++) {
  rainDrops.push({ x: rand(-RAIN_AREA, RAIN_AREA), y: rand(0, RAIN_HEIGHT), z: rand(-RAIN_AREA, RAIN_AREA), s: rand(0.75, 1.25) });
}
rainGeo.setAttribute('position', new THREE.BufferAttribute(rainPos, 3));
const rainMat = new THREE.LineBasicMaterial({ color: 0xcfe8ff, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending });
const rainLines = new THREE.LineSegments(rainGeo, rainMat);
rainLines.frustumCulled = false;
rainLines.visible = false;
rainLines.renderOrder = 5;
scene.add(rainLines);

function updateRain(dt) {
  const amount = env.rain;
  if (amount < 0.03) { rainLines.visible = false; rainMat.opacity = 0; return; }
  rainLines.visible = true;
  rainMat.opacity = 0.22 + amount * 0.36;
  const px = player.pos.x, py = player.pos.y, pz = player.pos.z;
  const speed = 34;
  const windX = -Math.sin(camYaw) * 0 + Math.cos(camYaw) * env.wind * 6;
  const windZ = -Math.sin(camYaw) * env.wind * 6;
  const active = Math.floor(RAIN_COUNT * (0.25 + 0.75 * amount));
  for (let i = 0; i < RAIN_COUNT; i++) {
    const d = rainDrops[i];
    if (i >= active) {
      const o = i * 6;
      rainPos[o] = rainPos[o + 3] = 0; rainPos[o + 1] = rainPos[o + 4] = -999; rainPos[o + 2] = rainPos[o + 5] = 0;
      continue;
    }
    d.y -= speed * d.s * dt;
    d.x += windX * dt * 0.4;
    d.z += windZ * dt * 0.4;
    if (d.y < -2) { d.y += RAIN_HEIGHT; d.x = rand(-RAIN_AREA, RAIN_AREA); d.z = rand(-RAIN_AREA, RAIN_AREA); }
    if (d.x > RAIN_AREA) d.x -= RAIN_AREA * 2; else if (d.x < -RAIN_AREA) d.x += RAIN_AREA * 2;
    if (d.z > RAIN_AREA) d.z -= RAIN_AREA * 2; else if (d.z < -RAIN_AREA) d.z += RAIN_AREA * 2;
    const o = i * 6;
    const wx = px + d.x, wy = py + d.y, wz = pz + d.z;
    rainPos[o] = wx; rainPos[o + 1] = wy; rainPos[o + 2] = wz;
    rainPos[o + 3] = wx + windX * 0.12; rainPos[o + 4] = wy + 1.25 * d.s; rainPos[o + 5] = wz + windZ * 0.12;
  }
  rainGeo.attributes.position.needsUpdate = true;
}

// ---------------------------------------------------------------------------
// World build
// ---------------------------------------------------------------------------
const world = buildWorld(scene);
const tmpV1 = new THREE.Vector3(), tmpV2 = new THREE.Vector3(), tmpV3 = new THREE.Vector3(), tmpDir = new THREE.Vector3();

// ---------------------------------------------------------------------------
// Player state
// ---------------------------------------------------------------------------
const SPAWN = { x: LOCATIONS.village.x + 2.4, z: LOCATIONS.village.z + 9.6 };
const SPAWN_TARGET = { x: LOCATIONS.village.x + 0.4, z: LOCATIONS.village.z + 4.2 };

const player = {
  pos: new THREE.Vector3(SPAWN.x, 0, SPAWN.z),
  vel: new THREE.Vector3(),
  yaw: Math.PI, targetYaw: Math.PI,
  grounded: true, groundY: 0, coyote: 0, jumpBuf: 0, airTime: 0, inWater: false, swimT: 0,
  hp: 180, maxHp: 180,
  energy: 100, maxEnergy: 100,
  flight: 100, maxFlight: 100, flightIdle: 0,
  slow: 100, maxSlow: 100,
  trans: 0, maxTrans: 100,
  ult: 0, maxUlt: 100,
  honor: 100, maxHonor: 100, worthy: true,
  level: 1, xp: 0, xpNext: 60, skillPoints: 1, skills: {},
  flying: false, slowActive: false,
  overchargeT: 0, overchargeDur: 8,
  transformed: false, transT: 0, transDur: 16,
  charging: false, chargeHeld: false, charge: 0,
  parryT: 0, parryCd: 0, parryHold: false,
  invulnT: 0, hurtT: 0, dead: false, deadT: 0,
  dashT: 0, dashCd: 0, dashDir: new THREE.Vector3(),
  attackState: null, attackT: 0, attackDur: 0, attackHit: false, comboQueued: false, combo: 0, comboResetT: 0,
  throwT: 0, hurtFlash: 0, castT: 0, castKind: '',
  aimTeleport: false,
  stats: { killed: 0, deaths: 0, camps: 0, crystals: 0, goodDeeds: 0, time: 0 },
  derived: {}
};
for (const br of SKILL_BRANCHES) for (const s of br.skills) player.skills[s.id] = 0;

// Mjolnir visual & state
const mjModel = createMjolnir();
mjModel.group.scale.setScalar(0.86);
mjModel.group.traverse(o => { if (o.isMesh) { o.castShadow = true; } });
scene.add(mjModel.group);
const mjGlow = new THREE.Sprite(new THREE.SpriteMaterial({ map: TEX.glow, color: 0x7fe8ff, transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending, depthWrite: false }));
mjGlow.scale.setScalar(2.6);
mjGlow.position.set(0, 1.0, 0);
mjModel.group.add(mjGlow);
const mjLight = new THREE.PointLight(0x6fdcff, 0, 14, 1.8);
mjLight.position.set(0, 1.0, 0);
mjModel.group.add(mjLight);

const mj = {
  state: 'held', // held | flying | returning | embedded
  pos: new THREE.Vector3(),
  vel: new THREE.Vector3(),
  spin: 0,
  bounces: 0,
  hitSet: new Set(),
  breakSet: new Set(),
  life: 0, embedT: 0, trailT: 0,
  autoReturnT: 0,
  lastPos: new THREE.Vector3(),
  power: 0, // visual rune level
  prevState: 'held'
};

// Thor
const thor = createThor();
scene.add(thor.root);
const aura = new THREE.Group();
scene.add(aura);
const auraMat = new THREE.SpriteMaterial({ map: TEX.glow, color: 0x7fdcff, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false });
const auraSprite = new THREE.Sprite(auraMat);
auraSprite.scale.setScalar(4.6);
auraSprite.position.y = 1.3;
aura.add(auraSprite);
const auraLight = new THREE.PointLight(0x6fd4ff, 0, 18, 1.7);
auraLight.position.y = 1.5;
aura.add(auraLight);

// ---------------------------------------------------------------------------
// Camera control
// ---------------------------------------------------------------------------
const cam = {
  yaw: 0, pitch: 0.26, dist: 7.2, targetDist: 7.2,
  pos: new THREE.Vector3(), look: new THREE.Vector3(),
  shake: 0, shakeT: 0, fov: 58, targetFov: 58
};
let camYaw = 0.38, camPitch = 0.26, camDist = 7.2;
let camShake = 0;
let mode = 'title';
let returnMode = 'playing';
let realTime = 0;

function shake(amount, dur = 0.35) {
  camShake = Math.max(camShake, amount);
  cam.shakeT = Math.max(cam.shakeT, dur);
  cam.shakeMax = Math.max(cam.shakeMax || 0, dur);
}

// ---------------------------------------------------------------------------
// Input state
// ---------------------------------------------------------------------------
const input = {
  keys: new Set(),
  mouseDown: false, rightDown: false,
  drag: false, lastX: 0, lastY: 0,
  joyX: 0, joyY: 0,
  touchLookId: null, touchLookX: 0, touchLookY: 0,
  touchAscend: false, touchDescend: false
};
let everLocked = false;

function requestPointerLock() {
  if (IS_TOUCH) return;
  try {
    const p = canvas.requestPointerLock && canvas.requestPointerLock();
    if (p && p.catch) p.catch(() => {});
  } catch (_) { /* ignore */ }
}
function exitPointerLock() {
  try { if (document.pointerLockElement) document.exitPointerLock(); } catch (_) {}
}

function setupInput() {
  window.addEventListener('keydown', (e) => {
    const tag = (e.target && e.target.tagName) || '';
    if (tag === 'INPUT' || tag === 'TEXTAREA') return;
    input.keys.add(e.code);
    if (e.repeat) {
      if (e.code === 'Space' || e.code.startsWith('Arrow')) e.preventDefault();
      return;
    }
    // Global keys
    if (e.code === 'Escape') { onEscape(); e.preventDefault(); return; }
    if (e.code === 'KeyN') { toggleMute(); return; }
    if (e.code === 'KeyB') { if (mode === 'playing' || mode === 'paused') openSkills(); else if (mode === 'skills') closeOverlayToReturn(); e.preventDefault(); return; }
    if (e.code === 'KeyM') { if (mode === 'playing' || mode === 'paused') openMap(); else if (mode === 'map') closeOverlayToReturn(); e.preventDefault(); return; }
    if (mode === 'title') {
      if (e.code === 'Enter' || e.code === 'NumpadEnter') {
        if (!$('title-help').classList.contains('hidden')) { $('title-help').classList.add('hidden'); return; }
        startGame();
      }
      return;
    }
    if (mode !== 'playing') return;
    if (e.code === 'Space' || e.code.startsWith('Arrow')) e.preventDefault();
    handleGameKeyDown(e);
  });
  window.addEventListener('keyup', (e) => {
    input.keys.delete(e.code);
    if (mode === 'playing') handleGameKeyUp(e);
    else if (e.code === 'KeyT') player.aimTeleport = false;
  });
  window.addEventListener('blur', () => {
    input.keys.clear(); input.mouseDown = false; input.rightDown = false; input.drag = false;
    player.chargeHeld = false; player.parryHold = false; player.aimTeleport = false;
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && mode === 'playing') pauseGame();
  });

  // Mouse look
  document.addEventListener('mousemove', (e) => {
    if (mode !== 'playing') return;
    if (document.pointerLockElement === canvas) {
      rotateCamera(e.movementX || 0, e.movementY || 0);
    } else if (input.drag) {
      const dx = e.clientX - input.lastX, dy = e.clientY - input.lastY;
      input.lastX = e.clientX; input.lastY = e.clientY;
      rotateCamera(dx, dy);
    }
  });
  canvas.addEventListener('mousedown', (e) => {
    if (mode !== 'playing') return;
    if (e.button === 0) {
      const locked = document.pointerLockElement === canvas;
      if (!locked) requestPointerLock();
      input.mouseDown = true;
      input.drag = true; input.lastX = e.clientX; input.lastY = e.clientY; input.lastMouseX = e.clientX; input.lastMouseY = e.clientY;
      if (locked) triggerAttack('light');
    } else if (e.button === 2) {
      input.rightDown = true;
      if (document.pointerLockElement !== canvas) requestPointerLock();
      triggerAttack('heavy');
      e.preventDefault();
    }
  });
  document.addEventListener('pointerlockchange', () => {
    if (document.pointerLockElement === canvas) { everLocked = true; }
    else if (everLocked) {
      everLocked = false;
      if (mode === 'playing') pauseGame();
    }
  });
  window.addEventListener('mouseup', (e) => {
    if (e.button === 0) {
      const moved = Math.hypot((input.lastMouseX || 0) - e.clientX, (input.lastMouseY || 0) - e.clientY);
      if (mode === 'playing' && input.drag && moved < 6 && document.pointerLockElement !== canvas) {
        // treat as primary attack click when pointer lock was not engaged
        triggerAttack('light');
      }
      input.mouseDown = false; input.drag = false;
    } else if (e.button === 2) input.rightDown = false;
  });
  canvas.addEventListener('contextmenu', (e) => e.preventDefault());
  canvas.addEventListener('wheel', (e) => {
    if (mode !== 'playing') return;
    cam.targetDist = clamp(cam.targetDist + Math.sign(e.deltaY) * 0.6, 3.6, 12);
    e.preventDefault();
  }, { passive: false });

  // Touch camera drag on the canvas (right side)
  canvas.addEventListener('touchstart', (e) => {
    if (mode !== 'playing') return;
    for (const t of e.changedTouches) {
      if (t.clientX > window.innerWidth * 0.36 && input.touchLookId === null) {
        input.touchLookId = t.identifier; input.touchLookX = t.clientX; input.touchLookY = t.clientY;
        break;
      }
    }
  }, { passive: true });
  canvas.addEventListener('touchmove', (e) => {
    if (mode !== 'playing' || input.touchLookId === null) return;
    for (const t of e.changedTouches) {
      if (t.identifier === input.touchLookId) {
        const dx = t.clientX - input.touchLookX, dy = t.clientY - input.touchLookY;
        input.touchLookX = t.clientX; input.touchLookY = t.clientY;
        rotateCamera(dx * 1.45, dy * 1.45);
      }
    }
  }, { passive: true });
  const endTouchLook = (e) => {
    for (const t of e.changedTouches) if (t.identifier === input.touchLookId) input.touchLookId = null;
  };
  canvas.addEventListener('touchend', endTouchLook, { passive: true });
  canvas.addEventListener('touchcancel', endTouchLook, { passive: true });
}

function rotateCamera(dx, dy) {
  const sens = 0.0026;
  camYaw -= dx * sens;
  camPitch = clamp(camPitch + dy * sens, -0.32, 1.12);
  camYaw = normalizeAngle(camYaw);
}

// ---------------------------------------------------------------------------
// Virtual joystick
// ---------------------------------------------------------------------------
let joyPointer = null;
function setupJoystick() {
  const zone = $('joystick-zone'), knob = $('joystick-knob');
  if (!zone || !knob) return;
  const update = (e) => {
    const rect = zone.getBoundingClientRect();
    const cx = rect.left + rect.width / 2, cy = rect.top + rect.height / 2;
    let dx = (e.clientX - cx) / (rect.width * 0.36);
    let dy = (e.clientY - cy) / (rect.height * 0.36);
    const len = Math.hypot(dx, dy);
    if (len > 1) { dx /= len; dy /= len; }
    input.joyX = dx; input.joyY = dy;
    knob.style.transform = `translate(${dx * 36}px, ${dy * 36}px)`;
  };
  const end = (e) => {
    if (e.pointerId !== joyPointer) return;
    joyPointer = null; input.joyX = 0; input.joyY = 0;
    knob.style.transform = 'translate(0px, 0px)';
  };
  zone.addEventListener('pointerdown', (e) => {
    if (mode !== 'playing') return;
    joyPointer = e.pointerId; zone.setPointerCapture && zone.setPointerCapture(e.pointerId);
    update(e); e.preventDefault();
  });
  zone.addEventListener('pointermove', (e) => { if (e.pointerId === joyPointer) { update(e); e.preventDefault(); } });
  zone.addEventListener('pointerup', end);
  zone.addEventListener('pointercancel', end);
}

// ---------------------------------------------------------------------------
// Basic HUD (expanded further below)
// ---------------------------------------------------------------------------
const ui = {
  hud: $('hud'), title: $('overlay-title'), loading: $('loading'),
  lvlBadge: $('lvl-badge'), levelTxt: $('level-txt'), dignity: $('dignity-chip'),
  barHp: $('bar-hp'), txtHp: $('txt-hp'), barEnergy: $('bar-energy'), txtEnergy: $('txt-energy'),
  barFlight: $('bar-flight'), barSlow: $('bar-slow'), barTrans: $('bar-trans'),
  barHonor: $('bar-honor'), honorTxt: $('honor-txt'), honorWrap: $('honor-wrap'),
  xpFill: $('xp-fill'), xpText: $('xp-text'), barUlt: $('bar-ult'), ultBar: $('ult-bar'),
  fxSlow: $('fx-slowmo'), fxTrans: $('fx-transform'), fxCharge: $('fx-charge'), fxDamage: $('fx-damage'), fxFlash: $('fx-flash'),
  reticle: $('reticle'), bossBar: $('boss-bar'), bossFill: $('boss-fill'), bossSub: $('boss-sub'), bossName: $('boss-name'),
  toastLayer: $('toast-layer'), banner: $('event-banner'), floatLayer: $('float-layer'),
  interactChip: $('interact-chip'), interactKey: $('interact-key'), interactText: $('interact-text'),
  chargeBtn: $('btn-charge'), chargeRing: $('charge-ring-fill'), chargeLabel: $('charge-label'), chargeSub: $('charge-sub'),
  dpState: $('dp-state'), progress: [], interact: null
};

let toastCount = 0;
function toast(msg, { type = '', icon = '', dur = 3200 } = {}) {
  if (!ui.toastLayer) return;
  const el = document.createElement('div');
  el.className = 'toast' + (type ? ' ' + type : '');
  el.innerHTML = `<span class="t-ic">${icon || '✦'}</span><span>${msg}</span>`;
  ui.toastLayer.appendChild(el);
  toastCount++;
  while (ui.toastLayer.children.length > 4) ui.toastLayer.removeChild(ui.toastLayer.firstChild);
  setTimeout(() => { if (el.parentNode) el.parentNode.removeChild(el); }, dur + 500);
}

let bannerTimer = null, bannerTimer2 = null;
function showBanner(kicker, title, sub, cls = '', dur = 3000) {
  const el = ui.banner;
  if (!el) return;
  clearTimeout(bannerTimer); clearTimeout(bannerTimer2);
  el.className = cls; // resets animation; 'hidden' removed
  qs('.eb-kicker', el).textContent = kicker || '';
  qs('.eb-title', el).textContent = title || '';
  qs('.eb-sub', el).textContent = sub || '';
  void el.offsetWidth;
  el.classList.remove('hidden');
  bannerTimer = setTimeout(() => {
    el.classList.add('fade');
    bannerTimer2 = setTimeout(() => { el.classList.add('hidden'); el.classList.remove('fade'); }, 650);
  }, dur);
}

// ---------------------------------------------------------------------------
// Player movement helpers
// ---------------------------------------------------------------------------
const colliderScratch = [];
function resolveColliders(pos, radius, feetY, height = 2.1) {
  for (let i = 0; i < world.colliders.length; i++) {
    const c = world.colliders[i];
    // vertical overlap test (colliders store their centre y)
    if (feetY > c.y + 3.4 || feetY + height < c.y - 3.4) continue;
    const dx = pos.x - c.x, dz = pos.z - c.z;
    const rr = c.r + radius;
    const d2 = dx * dx + dz * dz;
    if (d2 < rr * rr && d2 > 1e-6) {
      const d = Math.sqrt(d2);
      const push = (rr - d);
      pos.x += (dx / d) * push;
      pos.z += (dz / d) * push;
    }
  }
}
function collidePoint(pos, radius) {
  resolveColliders(pos, radius, pos.y, 2.0);
}

function groundAt(x, z) { return world.groundAt(x, z); }

function setPlayerSpawn() {
  const g = groundAt(SPAWN.x, SPAWN.z);
  player.pos.set(SPAWN.x, g, SPAWN.z);
  player.vel.set(0, 0, 0);
  const dx = SPAWN_TARGET.x - SPAWN.x, dz = SPAWN_TARGET.z - SPAWN.z;
  player.yaw = player.targetYaw = Math.atan2(dx, dz);
  camYaw = player.yaw - Math.PI;
  camPitch = 0.26; camDist = cam.targetDist = 7.2;
  player.grounded = true; player.groundY = g; player.airTime = 0;
  player.flying = false; player.slowActive = false;
  player.inWater = false;
}

function respawnAtVillage(full = true) {
  void full;
  setPlayerSpawn();
  player.dead = false; player.deadT = 0;
  player.hp = player.maxHp;
  player.energy = player.maxEnergy;
  player.flight = player.maxFlight;
  player.slow = player.maxSlow;
  player.invulnT = 2.2; player.hurtT = 0; player.parryT = 0; player.parryCd = 0; player.parryHold = false;
  player.overchargeT = 0; player.transformed = false; player.transT = 0;
  player.charging = false; player.chargeHeld = false; player.charge = 0;
  player.dashT = 0; player.attackState = null; player.castT = 0; player.aimTeleport = false;
  player.plunge = false; player.stormT = 0; player.chargeBtnHeld = false;
  player.vel.set(0, 0, 0); player.stats.deaths++;
  // reset enemies (including the boss) and projectiles
  for (const e of enemies) {
    e.aggro = false; e.state = 'idle'; e.windupT = 0; e.attackCd = 1 + Math.random();
    if (e.alive && e.type !== 'boss') e.hp = Math.min(e.maxHp, Math.max(e.hp, e.maxHp * 0.5));
    if (e.alive && e.type === 'boss') { e.hp = e.maxHp; e.phase = 1; e.model.root.position.copy(e.home); e.pos.copy(e.home); }
  }
  for (const p of projectiles) p.dead = true;
  // Mjölnir returns to Thor (unless he is unworthy)
  if (player.worthy) attachHammerToHand(); else { mj.state = 'embedded'; mj.autoReturnT = 99999; }
  closeAllOverlays();
  setMode('playing');
  player.pos.y = groundAt(player.pos.x, player.pos.z);
  syncPlayerVisual(0);
  syncCamera(1, true);
  requestPointerLock();
  // If honor is high enough, restore worthiness after death
  if (!player.worthy && player.honor >= 55) restoreWorthy();
}

function updatePlayerMovement(dt) {
  const p = player;
  // timers
  p.invulnT = Math.max(0, p.invulnT - dt);
  p.hurtT = Math.max(0, p.hurtT - dt);
  p.parryCd = Math.max(0, p.parryCd - dt);
  p.dashCd = Math.max(0, p.dashCd - dt);
  p.comboResetT = Math.max(0, p.comboResetT - dt);
  if (p.dashT > 0) p.dashT = Math.max(0, p.dashT - dt);

  // input vector relative to camera
  let ix = 0, iy = 0;
  if (input.keys.has('KeyW') || input.keys.has('KeyZ') || input.keys.has('ArrowUp')) iy += 1;
  if (input.keys.has('KeyS') || input.keys.has('ArrowDown')) iy -= 1;
  if (input.keys.has('KeyD') || input.keys.has('ArrowRight')) ix += 1;
  if (input.keys.has('KeyA') || input.keys.has('KeyQ') || input.keys.has('ArrowLeft')) ix -= 1;
  if (IS_TOUCH) { ix += input.joyX; iy -= input.joyY; }
  const ilen = Math.hypot(ix, iy);
  if (ilen > 1) { ix /= ilen; iy /= ilen; }
  const moving = ilen > 0.08;

  const fwdX = -Math.sin(camYaw), fwdZ = -Math.cos(camYaw);
  const rightX = Math.cos(camYaw), rightZ = -Math.sin(camYaw);
  const wishX = fwdX * iy + rightX * ix;
  const wishZ = fwdZ * iy + rightZ * ix;
  const hasWish = Math.abs(wishX) + Math.abs(wishZ) > 0.01;

  const movingLocked = p.attackState === 'light' || p.attackState === 'heavy' || p.castT > 0 || p.charging;
  const speedMult = (p.transformed ? 1.2 : 1) * (p.overchargeT > 0 ? 1.08 : 1) * (p.inWater ? 0.55 : 1);
  const runSpeed = 7.4 * speedMult;
  let accel = p.grounded ? 13 : 5.5;

  if (p.flying) {
    // Flight movement
    const fSpeed = 12.5 * (p.derived.flightSpeedMult || 1) * (p.transformed ? 1.15 : 1);
    const boost = (input.keys.has('ShiftLeft') || input.keys.has('ShiftRight')) ? 1.55 : 1;
    let tx = hasWish ? wishX * fSpeed * boost : 0;
    let tz = hasWish ? wishZ * fSpeed * boost : 0;
    let ty = 0;
    if (input.keys.has('Space') || input.touchAscend) ty += 7.8;
    if (input.keys.has('ControlLeft') || input.keys.has('ControlRight') || input.touchDescend) ty -= 7.8;
    if (!hasWish && Math.abs(ty) < 0.1) { tx = p.vel.x * 0.9; tz = p.vel.z * 0.9; }
    p.vel.x = damp(p.vel.x, tx, 4.5, dt);
    p.vel.z = damp(p.vel.z, tz, 4.5, dt);
    p.vel.y = damp(p.vel.y, ty, 5.0, dt);
    if (hasWish) p.targetYaw = Math.atan2(wishX, wishZ);
    // gauge drain
    const drain = 8.2 * (p.derived.flightDrainMult || 1);
    p.flight = Math.max(0, p.flight - drain * dt);
    p.flightIdle = 0;
    if (p.flight <= 0) { p.flying = false; toast('Endurance de vol épuisée', { type: 'bad', icon: '🪽' }); }
  } else {
    // Ground / air movement
    if (p.dashT <= 0) {
      const tx = hasWish && !movingLocked ? wishX * runSpeed : 0;
      const tz = hasWish && !movingLocked ? wishZ * runSpeed : 0;
      if (movingLocked) accel = 6;
      p.vel.x = damp(p.vel.x, tx, accel, dt);
      p.vel.z = damp(p.vel.z, tz, accel, dt);
    } else {
      p.vel.x = p.dashDir.x * 20;
      p.vel.z = p.dashDir.z * 20;
    }
    if (hasWish && !movingLocked) p.targetYaw = Math.atan2(wishX, wishZ);

    // flight gauge recharge
    if (!p.flying) {
      p.flightIdle += dt;
      if (p.flightIdle > 0.7) p.flight = Math.min(p.maxFlight, p.flight + 14 * dt);
    }

    // gravity
    const grav = p.inWater ? 12 : 27;
    p.vel.y -= grav * dt;
    // jump
    p.coyote = p.grounded ? 0.12 : Math.max(0, p.coyote - dt);
    if (p.jumpBuf > 0) p.jumpBuf -= dt;
    if (p.jumpBuf > 0 && (p.coyote > 0 || p.inWater)) {
      p.vel.y = p.inWater ? 6.5 : 12.2;
      p.grounded = false; p.coyote = 0; p.jumpBuf = 0;
      audio.jump();
      spawnDust(p.pos.x, p.pos.y, p.pos.z, 5, 0.5);
    }
  }

  // integrate
  const prevX = p.pos.x, prevZ = p.pos.z;
  p.pos.x += p.vel.x * dt;
  p.pos.z += p.vel.z * dt;
  p.pos.y += p.vel.y * dt;

  // play area clamp
  const rad = Math.hypot(p.pos.x, p.pos.z);
  if (rad > PLAY_RADIUS) {
    const k = PLAY_RADIUS / rad;
    p.pos.x *= k; p.pos.z *= k;
    p.vel.x *= 0.4; p.vel.z *= 0.4;
  }
  // horizontal colliders
  if (!p.flying || p.pos.y < 20) resolveColliders(p.pos, 0.55, p.pos.y, 2.1);

  // water & ground
  const gy = groundAt(p.pos.x, p.pos.z);
  const waterSurface = WATER_LEVEL - 1.12;
  p.inWater = !p.flying && gy < WATER_LEVEL - 1.2 && p.pos.y < waterSurface && p.pos.y < WATER_LEVEL - 0.35;
  if (p.flying) {
    // keep above terrain
    if (p.pos.y < gy + 1.05) {
      p.pos.y = gy + 1.05;
      if (p.vel.y < 0) {
        p.vel.y = 0;
        if (input.keys.has('ControlLeft') || input.keys.has('ControlRight') || input.touchDescend) { p.flying = false; }
      }
    }
    if (p.pos.y > 85) p.pos.y = 85;
    p.grounded = false;
    p.groundY = gy;
    p.airTime = 0;
  } else {
    const currentG = Math.max(gy, p.inWater ? waterSurface : -999);
    if (p.inWater) {
      // buoyancy & swim damping
      p.pos.y = damp(p.pos.y, waterSurface, 6, dt);
      if (p.vel.y < 0) p.vel.y *= Math.max(0, 1 - 6 * dt);
      p.grounded = false; p.airTime = 0;
      p.groundY = gy;
    } else if (p.pos.y <= gy + 0.02) {
      if (!p.grounded && p.vel.y < -16) {
        const impact = -p.vel.y;
        audio.land(clamp(impact / 26, 0.3, 1.2));
        spawnDust(p.pos.x, gy, p.pos.z, 6, 0.7);
        if (impact > 24) damagePlayer((impact - 24) * 1.8, null, { fall: true });
        shake(clamp((impact - 14) / 60, 0, 0.28), 0.25);
      }
      p.pos.y = gy; p.vel.y = 0; p.grounded = true; p.groundY = gy; p.airTime = 0;
    } else {
      p.grounded = false;
      p.groundY = gy;
      p.airTime += dt;
    }
    // walking up slopes / step snap
    if (p.grounded) p.pos.y = gy;
  }

  // yaw smoothing
  p.yaw = angleDamp(p.yaw, p.targetYaw, p.flying ? 6 : 14, dt);

  // footsteps
  if (p.grounded && !p.inWater) {
    const hs = Math.hypot(p.vel.x, p.vel.z);
    if (hs > 1.5) {
      p.stepT = (p.stepT || 0) + dt * hs;
      if (p.stepT > 2.6) { p.stepT = 0; audio.footstep(false); }
    }
  }
}

// ---------------------------------------------------------------------------
// Visual sync for Thor (refined in combat section)
// ---------------------------------------------------------------------------
const thorPose = { legPhase: 0, landBob: 0 };
function resetThorPose() {
  const T = thor;
  T.armR.rotation.set(-0.42, 0, 0.14);
  T.armL.rotation.set(-0.18, 0, -0.14);
  T.elbowR.rotation.set(-0.62, 0, 0);
  T.elbowL.rotation.set(-0.28, 0, 0);
  T.legR.rotation.set(0, 0, 0);
  T.legL.rotation.set(0, 0, 0);
  T.kneeR.rotation.set(0, 0, 0);
  T.kneeL.rotation.set(0, 0, 0);
  T.torso.rotation.set(0, 0, 0);
  T.head.rotation.set(0, 0, 0);
  T.visual.rotation.set(0, 0, 0);
  T.visual.position.set(0, 0, 0);
}

function syncPlayerVisual(dt) {
  const p = player, T = thor;
  T.root.position.copy(p.pos);
  T.root.rotation.y = p.yaw;

  const hs = Math.hypot(p.vel.x, p.vel.z);
  const moving = hs > 0.6;
  const runSpeed = 7.4;

  // reset pose to rest then layer animation
  resetThorPose();

  if (p.dead) {
    T.visual.rotation.x = damp(T.visual.rotation.x, -Math.PI * 0.48, 7, dt || 1);
    T.visual.position.y = 0.1;
  } else if (p.flying) {
    T.visual.rotation.x = damp(T.visual.rotation.x, 0.52, 6, dt || 1);
    T.visual.position.y = damp(T.visual.position.y, 0.35 + Math.sin(realTime * 3) * 0.08, 5, dt || 1);
    T.armR.rotation.x = -1.05; T.armR.rotation.z = 0.5;
    T.armL.rotation.x = -0.55; T.armL.rotation.z = -0.62;
    T.elbowR.rotation.x = -0.5; T.elbowL.rotation.x = -0.35;
    T.legR.rotation.x = 0.36; T.legL.rotation.x = 0.28;
    T.kneeR.rotation.x = -0.45; T.kneeL.rotation.x = -0.3;
  } else {
    // locomotion
    if (p.grounded && moving) {
      const phase = thorPose.legPhase += (dt || 0) * (5.4 + hs * 1.15);
      const amp = clamp(hs / runSpeed, 0, 1.35);
      const s = Math.sin(phase), c = Math.cos(phase);
      T.legR.rotation.x = s * 0.72 * amp;
      T.legL.rotation.x = -s * 0.72 * amp;
      T.kneeR.rotation.x = Math.max(0, -c) * 0.95 * amp;
      T.kneeL.rotation.x = Math.max(0, c) * 0.95 * amp;
      T.armL.rotation.x = -0.18 - s * 0.62 * amp;
      T.armL.rotation.z = -0.16;
      T.elbowL.rotation.x = -0.32 - Math.max(0, s) * 0.42 * amp;
      T.armR.rotation.x = -0.42 + s * 0.26 * amp;
      T.armR.rotation.z = 0.16;
      T.elbowR.rotation.x = -0.62;
      T.visual.position.y = Math.abs(s) * 0.075 * amp;
      T.visual.rotation.x = 0.07 * amp;
      T.torso.rotation.y = s * 0.09 * amp;
      T.torso.rotation.x = 0.04;
    } else if (p.grounded) {
      // idle breathing
      const b = Math.sin(realTime * 1.7) * 0.5 + 0.5;
      T.visual.position.y = b * 0.018;
      T.armR.rotation.x = -0.42 + Math.sin(realTime * 1.5) * 0.03;
      T.armL.rotation.x = -0.18 + Math.sin(realTime * 1.5 + 0.4) * 0.03;
      T.elbowR.rotation.x = -0.6;
    } else {
      // airborne
      const up = clamp(p.vel.y / 12, -1, 1);
      T.legR.rotation.x = 0.32 - up * 0.2; T.legL.rotation.x = -0.18 + up * 0.15;
      T.kneeR.rotation.x = -0.55; T.kneeL.rotation.x = -0.3;
      T.armR.rotation.x = -0.7; T.armL.rotation.x = -0.45; T.armL.rotation.z = -0.38;
      T.elbowR.rotation.x = -0.55; T.elbowL.rotation.x = -0.4;
      T.visual.rotation.x = 0.1 - up * 0.08;
    }
    if (p.inWater) {
      T.armsSwim = true;
      T.armL.rotation.x = -0.6 + Math.sin(realTime * 4) * 0.35;
      T.armR.rotation.x = -0.5 - Math.sin(realTime * 4) * 0.25;
    }
    if (p.hurtT > 0) {
      T.visual.rotation.x -= Math.sin((p.hurtT / 0.24) * Math.PI) * 0.16;
    }
    if (p.attackState === 'heavy') {
      const t = p.attackT / p.attackDur;
      const raise = t < 0.42 ? smoothstep(0, 0.42, t) : 1 - smoothstep(0.42, 0.64, t);
      const slam = t >= 0.42 ? smoothstep(0.42, 0.66, t) : 0;
      T.armR.rotation.x = lerp(-0.42, -2.55, raise) + slam * 1.9;
      T.armR.rotation.z = 0.2;
      T.elbowR.rotation.x = lerp(-0.62, -0.15, raise);
      T.armL.rotation.x = lerp(-0.18, -1.4, raise) + slam * 0.6;
      T.armL.rotation.z = -0.35;
      T.torso.rotation.x = 0.18 * raise + 0.22 * slam;
      T.visual.rotation.x = 0.14 * slam;
      T.kneeR.rotation.x = -0.45 * raise; T.legR.rotation.x = 0.25 * raise;
      T.kneeL.rotation.x = -0.35 * raise; T.legL.rotation.x = -0.2 * raise;
    } else if (p.attackState === 'light') {
      const t = clamp(p.attackT / p.attackDur, 0, 1);
      const hit = p.combo === 1 ? 1 : p.combo === 2 ? -1 : 1;
      const wind = smoothstep(0, 0.22, t);
      const swing = smoothstep(0.2, 0.5, t);
      const rec = smoothstep(0.62, 1, t);
      T.armR.rotation.x = lerp(-0.42, -1.65, wind) - swing * 0.35 + rec * 0.4;
      T.armR.rotation.z = 0.16 - wind * 0.55 * hit + swing * 1.15 * hit - rec * 0.55 * hit;
      T.elbowR.rotation.x = lerp(-0.62, -0.3, swing);
      T.armL.rotation.x = -0.3 - wind * 0.45;
      T.armL.rotation.z = -0.3;
      T.torso.rotation.y = -wind * 0.35 * hit + swing * 0.65 * hit - rec * 0.3 * hit;
      T.torso.rotation.x = 0.06 + swing * 0.08;
    } else if (p.parryT > 0) {
      T.armR.rotation.x = -1.5; T.armR.rotation.z = -0.42;
      T.elbowR.rotation.x = -1.1;
      T.armL.rotation.x = -1.1; T.armL.rotation.z = 0.25;
      T.elbowL.rotation.x = -0.8;
      T.torso.rotation.y = -0.25;
    } else if (p.charging) {
      const c = p.charge;
      T.armR.rotation.x = lerp(-0.42, -1.25, c);
      T.armL.rotation.x = lerp(-0.18, -1.1, c);
      T.armR.rotation.z = lerp(0.14, 0.42, c);
      T.armL.rotation.z = lerp(-0.14, -0.42, c);
      T.elbowR.rotation.x = -0.5; T.elbowL.rotation.x = -0.5;
      T.visual.position.y = -0.08 * c + Math.sin(realTime * 38) * 0.015 * c;
      T.torso.rotation.x = 0.16 * c;
      T.kneeR.rotation.x = -0.32 * c; T.kneeL.rotation.x = -0.32 * c;
      T.legR.rotation.x = 0.2 * c; T.legL.rotation.x = 0.2 * c;
    } else if (p.castT > 0) {
      const t = clamp(p.castT, 0, 0.45) / 0.45;
      if (p.castKind === 'chain' || p.castKind === 'strike') {
        T.armR.rotation.x = -2.15 + (1 - t) * 0.4; T.armR.rotation.z = 0.25;
        T.elbowR.rotation.x = -0.2;
        T.armL.rotation.x = -0.5; T.armL.rotation.z = -0.4;
        T.torso.rotation.x = -0.1;
      } else if (p.castKind === 'throw') {
        T.armR.rotation.x = -1.5; T.armR.rotation.z = 0.2;
        T.elbowR.rotation.x = -0.25;
        T.torso.rotation.y = 0.4;
      }
    } else if (p.dashT > 0) {
      T.visual.rotation.x = 0.36;
      T.armR.rotation.x = -0.25 + 0.7; T.armL.rotation.x = -0.5;
      T.armR.rotation.z = 0.5; T.armL.rotation.z = -0.5;
      T.legR.rotation.x = -0.5; T.legL.rotation.x = 0.55;
      T.kneeR.rotation.x = -0.7; T.kneeL.rotation.x = -0.4;
    }
    if (p.overchargeT > 0 || p.transformed) {
      T.visual.position.y += Math.sin(realTime * 9) * 0.008;
    }
  }

  // cape
  updateThorCape(T, realTime, clamp(hs / runSpeed, 0, 1.4), env.wind, p.flying);
  T.root.updateMatrixWorld(true);

  // aura visuals
  const auraOn = p.transformed ? 1 : p.overchargeT > 0 ? 0.55 : p.charging ? 0.35 + p.charge * 0.4 : 0;
  if (auraOn > 0) {
    aura.position.copy(p.pos);
    auraSprite.position.y = 1.3;
    auraMat.opacity = damp(auraMat.opacity, auraOn * (0.55 + Math.sin(realTime * 8) * 0.12), 8, dt || 1);
    auraMat.color.setHex(p.transformed ? 0xffd27a : 0x6fdcff);
    auraSprite.scale.setScalar(p.transformed ? 6.2 : 4.4);
    auraLight.intensity = damp(auraLight.intensity, auraOn * (p.transformed ? 38 : 16), 8, dt || 1);
    auraLight.color.setHex(p.transformed ? 0xffc36a : 0x6fdcff);
  } else {
    auraMat.opacity = damp(auraMat.opacity, 0, 8, dt || 1);
    auraLight.intensity = damp(auraLight.intensity, 0, 8, dt || 1);
  }
  // eye/pendant emissive boost
  T.mats.eye.emissiveIntensity = p.transformed ? 4.5 : p.overchargeT > 0 ? 3.2 : 1.8;
}

// ---------------------------------------------------------------------------
// Placeholder hooks for later sections (replaced/extended in later blocks)
// ---------------------------------------------------------------------------
let enemies = [];
let projectiles = [];
let pickups = [];
let allies = [];
let captives = [];
let interactables = [];
let boss = null;
let bossEngaged = false;
let victoryShown = false;
let victoryDelay = 0;
let gameMuted = false;
let waypoint = null;
let vfx = [];
let gameReady = false;

function syncCamera(dt, snap = false) {
  const p = player;
  if (mode === 'title') {
    const ty = 0.42 + Math.sin(realTime * 0.05) * 0.26;
    const pitch = 0.2;
    const dist = 13.2;
    const target = tmpV1.set(p.pos.x, p.pos.y + 2.1, p.pos.z);
    const offX = Math.sin(ty) * Math.cos(pitch) * dist;
    const offY = Math.sin(pitch) * dist;
    const offZ = Math.cos(ty) * Math.cos(pitch) * dist;
    camera.position.set(target.x + offX, target.y + offY, target.z + offZ);
    // shift Thor to right side of frame
    const rightX = Math.cos(ty), rightZ = -Math.sin(ty);
    camera.position.x -= rightX * -1.9; camera.position.z -= rightZ * -1.9;
    camera.lookAt(target.x - rightX * 1.9, target.y, target.z - rightZ * 1.9);
    camera.fov = 52; camera.updateProjectionMatrix();
    return;
  }
  const target = tmpV1.set(p.pos.x, p.pos.y + 1.72, p.pos.z);
  const cp = Math.cos(camPitch), sp = Math.sin(camPitch);
  let dist = camDist;
  // camera collision against terrain: sample ray from target to desired pos
  const dirX = Math.sin(camYaw) * cp, dirY = sp, dirZ = Math.cos(camYaw) * cp;
  for (let i = 1; i <= 8; i++) {
    const d = (i / 8) * dist;
    const sx = target.x + dirX * d, sy = target.y + dirY * d, sz = target.z + dirZ * d;
    const minY = groundAt(sx, sz) + 0.42;
    if (sy < minY) { dist = Math.max(2.2, d - 0.5); break; }
  }
  const desiredX = target.x + dirX * dist, desiredY = target.y + dirY * dist, desiredZ = target.z + dirZ * dist;
  const desired = tmpV2.set(desiredX, desiredY, desiredZ);
  const minCamY = Math.max(groundAt(desiredX, desiredZ) + 0.45, WATER_LEVEL + 0.3);
  if (desired.y < minCamY) desired.y = minCamY;
  if (snap) cam.pos.copy(desired);
  else cam.pos.lerp(desired, 1 - Math.exp(-14 * Math.max(dt, 0.0001)));
  // small aim offset to the right so Thor sits slightly left of center
  const fwdX = -Math.sin(camYaw), fwdZ = -Math.cos(camYaw);
  const rightX = Math.cos(camYaw), rightZ = -Math.sin(camYaw);
  const lookX = target.x + rightX * 0.55 + fwdX * 2.0;
  const lookY = target.y + 0.25;
  const lookZ = target.z + rightZ * 0.55 + fwdZ * 2.0;
  cam.look.set(lookX, lookY, lookZ);
  // shake
  let sx = 0, sy = 0, sz = 0;
  if (camShake > 0.001) {
    sx = (Math.random() - 0.5) * camShake;
    sy = (Math.random() - 0.5) * camShake;
    sz = (Math.random() - 0.5) * camShake;
  }
  camera.position.set(cam.pos.x + sx, cam.pos.y + sy, cam.pos.z + sz);
  camera.lookAt(lookX + sx * 0.4, lookY + sy * 0.4, lookZ + sz * 0.4);
  const targetFov = p.flying ? 64 : p.transformed ? 62 : p.slowActive ? 60 : 58;
  cam.fov = snap ? targetFov : damp(cam.fov, targetFov, 5, dt);
  camera.fov = cam.fov + (p.dashT > 0 ? 5 : 0);
  camera.updateProjectionMatrix();
  camDist = snap ? cam.targetDist : damp(camDist, cam.targetDist, 8, dt);
}

function updateCameraShake(dt) {
  if (camShake > 0.001) {
    camShake = Math.max(0, camShake - dt * (camShake * 6 + 0.6));
  }
}

// ---------------------------------------------------------------------------
// HUD update (core bars; abilities/compass extended below)
// ---------------------------------------------------------------------------
function updateHud() {
  const p = player;
  if (ui.barHp) ui.barHp.style.width = `${clamp(p.hp / p.maxHp, 0, 1) * 100}%`;
  if (ui.txtHp) ui.txtHp.textContent = `${Math.ceil(Math.max(0, p.hp))} / ${p.maxHp}`;
  if (ui.barEnergy) ui.barEnergy.style.width = `${clamp(p.energy / p.maxEnergy, 0, 1) * 100}%`;
  if (ui.txtEnergy) ui.txtEnergy.textContent = `${Math.ceil(p.energy)}`;
  if (ui.barFlight) ui.barFlight.style.width = `${clamp(p.flight / p.maxFlight, 0, 1) * 100}%`;
  if (ui.barSlow) ui.barSlow.style.width = `${clamp(p.slow / p.maxSlow, 0, 1) * 100}%`;
  const transRatio = p.transformed ? clamp(p.transT / p.transDur, 0, 1) : clamp(p.trans / p.maxTrans, 0, 1);
  if (ui.barTrans) ui.barTrans.style.width = `${transRatio * 100}%`;
  const transMini = ui.barTrans && ui.barTrans.parentElement;
  if (transMini) transMini.classList.toggle('ready', p.trans >= p.maxTrans && !p.transformed);
  if (ui.barHonor) ui.barHonor.style.width = `${clamp(p.honor / p.maxHonor, 0, 1) * 100}%`;
  if (ui.honorTxt) ui.honorTxt.textContent = `${Math.round(p.honor)} / ${p.maxHonor}`;
  if (ui.honorWrap) ui.honorWrap.classList.toggle('unworthy', !p.worthy);
  if (ui.dignity) {
    ui.dignity.classList.toggle('worthy', p.worthy);
    ui.dignity.classList.toggle('unworthy', !p.worthy);
    const txt = p.worthy ? 'DIGNE' : 'INDIGNE';
    if (ui.dignity.textContent !== txt) ui.dignity.textContent = txt;
  }
  if (ui.lvlBadge) ui.lvlBadge.textContent = `${p.level}`;
  if (ui.levelTxt) ui.levelTxt.textContent = `Niv. ${p.level} · ${Math.floor(p.xp)} PX`;
  if (ui.xpFill) ui.xpFill.style.width = `${clamp(p.xp / p.xpNext, 0, 1) * 100}%`;
  if (ui.xpText) ui.xpText.textContent = `Niveau ${p.level} · ${Math.floor(p.xp)} / ${p.xpNext} XP`;
  if (ui.barUlt) ui.barUlt.style.height = `${clamp(p.ult / p.maxUlt, 0, 1) * 100}%`;
  if (ui.ultBar) ui.ultBar.classList.toggle('ready', p.ult >= p.maxUlt);

  // fx overlays
  if (ui.fxSlow) ui.fxSlow.classList.toggle('active', p.slowActive);
  if (ui.fxTrans) ui.fxTrans.classList.toggle('active', p.transformed);
  if (ui.fxCharge) ui.fxCharge.style.opacity = p.charging ? `${0.25 + p.charge * 0.55}` : '0';
  if (ui.fxFlash) ui.fxFlash.style.opacity = `${clamp(env.flash * 0.34 + (fxFlash || 0), 0, 0.6)}`;
  if (ui.fxDamage) ui.fxDamage.style.opacity = `${clamp(player.hurtFlash || 0, 0, 0.85)}`;

  // charge button
  if (ui.chargeBtn) {
    const locked = !p.worthy;
    const ready = p.worthy && p.trans >= p.maxTrans && !p.transformed && !p.charging;
    const active = p.transformed;
    const charging = p.charging;
    ui.chargeBtn.classList.toggle('locked', locked && !active);
    ui.chargeBtn.classList.toggle('ready', ready);
    ui.chargeBtn.classList.toggle('charging', charging);
    ui.chargeBtn.classList.toggle('active', active);
    let prog = 0, label = 'CHARGE', sub = 'Maintenir G';
    if (active) { prog = clamp(p.transT / p.transDur, 0, 1); label = 'ACTIF'; sub = `${Math.ceil(p.transT)} s`; }
    else if (charging) { prog = p.charge; label = `${Math.floor(p.charge * 100)}%`; sub = 'Maintenir…'; }
    else if (locked) { prog = 0; label = 'CHARGE'; sub = 'Indigne'; }
    else if (ready) { prog = 1; label = 'CHARGE'; sub = 'Prêt · G'; }
    else { prog = p.trans / p.maxTrans; label = 'CHARGE'; sub = `${Math.floor(p.trans)}% jauge`; }
    if (ui.chargeRing) ui.chargeRing.style.strokeDashoffset = `${282.74 * (1 - clamp(prog, 0, 1))}`;
    if (ui.chargeLabel && ui.chargeLabel.textContent !== label) ui.chargeLabel.textContent = label;
    if (ui.chargeSub && ui.chargeSub.textContent !== sub) ui.chargeSub.textContent = sub;
  }
  if (ui.reticle) ui.reticle.classList.toggle('aiming', player.aimTeleport);
  if (ui.dpState) {
    const st = !p.worthy ? 'Indigne' : p.transformed ? 'Transcendant' : p.overchargeT > 0 ? 'Surcharge' : p.flying ? 'Vol' : 'Éveillé';
    if (ui.dpState.textContent !== st) ui.dpState.textContent = st;
  }
  if (ui.interactChip) {
    const it = ui.interact;
    if (!it) ui.interactChip.classList.add('hidden');
    else {
      ui.interactChip.classList.remove('hidden');
      ui.interactChip.classList.toggle('disabled', !!it.disabled);
      ui.interactChip.classList.toggle('good', !!it.good && !it.disabled);
      if (ui.interactText.textContent !== it.text) ui.interactText.textContent = it.text;
      if (ui.interactKey.textContent !== (it.key || 'E')) ui.interactKey.textContent = it.key || 'E';
    }
  }
  // player hurt flash decay
  player.hurtFlash = Math.max(0, (player.hurtFlash || 0) - 0.035);
}
let fxFlash = 0;

// ---------------------------------------------------------------------------
// Mode switching & title screen wiring
// ---------------------------------------------------------------------------
function setMode(next) {
  mode = next;
  const overlays = { title: 'overlay-title', pause: 'overlay-pause', skills: 'overlay-skills', map: 'overlay-map', victory: 'overlay-victory', dead: 'overlay-dead' };
  for (const [k, id] of Object.entries(overlays)) {
    const el = $(id);
    if (!el) continue;
    const show = k === next || (k === 'title' && next === 'title');
    if (show) { el.classList.remove('hidden'); el.classList.add('visible'); }
    else { el.classList.add('hidden'); el.classList.remove('visible'); }
  }
  const showHud = next !== 'title';
  if (ui.hud) ui.hud.classList.toggle('hidden', !showHud);
  if (next === 'playing') {
    if (IS_TOUCH || IS_SMALL()) $('touch-controls')?.classList.remove('hidden');
  }
}

function startGame() {
  if (mode !== 'title') return;
  audio.init(); audio.resume(); audio.ui();
  setPlayerSpawn();
  for (const c of world.crystals) { /* initial visuals handled by world */ }
  setMode('playing');
  syncPlayerVisual(0);
  syncCamera(0.016, true);
  requestPointerLock();
  setTimeout(() => {
    showBanner('CHAPITRE I', 'MIDGARD ASSIÉGÉ', 'Libérez les camps, purifiez les cristaux et terrassez le Colosse', 'gold', 4200);
  }, 350);
  setTimeout(() => {
    toast('Maintenez G pour charger la transcendance', { type: 'gold', icon: '⚡' });
  }, 2400);
}

function setupTitleUI() {
  $('start-btn')?.addEventListener('click', startGame);
  $('btn-title-help')?.addEventListener('click', () => {
    audio.init(); audio.resume(); audio.ui();
    $('title-help').classList.toggle('hidden');
  });
  $('title-help-close')?.addEventListener('click', () => $('title-help').classList.add('hidden'));
  // generic hover sounds
  document.addEventListener('pointerenter', (e) => {
    const t = e.target;
    if (t && t.matches && t.matches('button') && audio.ctx) audio.hover();
  }, true);
}

// ---------------------------------------------------------------------------
// Main loop
// ---------------------------------------------------------------------------
let lastFrame = performance.now();
let loopStarted = false;
function frame(now) {
  requestAnimationFrame(frame);
  let dt = Math.min(0.05, Math.max(0.0001, (now - lastFrame) / 1000));
  lastFrame = now;
  realTime += dt;
  const playing = mode === 'playing';
  const simDt = playing ? dt : 0;

  if (playing) updateGame(dt);
  const envDt = (playing || mode === 'title') ? dt : 0;
  updateEnvironment(envDt, realTime);
  updateRain(envDt);

  if (world.update) world.update(envDt, realTime, env);
  updateVfx(playing || mode === 'title' ? dt : 0);

  // animate player / enemies visuals even on title (idle) or when paused (frozen)
  if (mode === 'title') {
    syncPlayerVisual(dt);
    updateHeldHammer(dt);
  }
  syncCamera(playing ? dt : (mode === 'title' ? dt : 0), false);
  updateCameraShake(dt);
  updateHud();
  renderer.render(scene, camera);
}

function updateGame(dt) {
  player.stats.time += dt;
  updatePlayerTimers(dt);
  updatePlayerMovement(dt);
  updateAbilities(dt);
  updateHeldHammer(dt);
  updateThrowPhysics(dt);
  updateEnemies(dt);
  updateProjectiles(dt);
  updatePickups(dt);
  updateBreakables(dt);
  updateInteractables(dt);
  updateAllyNpcs(dt);
  updateTransformation(dt);
  updateHudDynamic(dt);
  syncPlayerVisual(dt);
  checkBossEngage(dt);
}

// ===========================================================================
// GAMEPLAY SYSTEMS
// ===========================================================================
const ABILITIES = [
  { id: 'chain', key: '1', name: 'Chaîne d’éclairs', short: 'Chaîne', icon: 'chain', cd: 5.5, cost: 22, desc: 'Foudre en chaîne' },
  { id: 'strike', key: '2', name: 'Frappe du ciel', short: 'Frappe', icon: 'sky', cd: 8.5, cost: 34, desc: 'Éclair céleste' },
  { id: 'overcharge', key: '3', name: 'Surcharge', short: 'Surcharge', icon: 'overcharge', cd: 19, cost: 34, desc: 'Afflux de foudre' },
  { id: 'storm', key: '4', name: 'Tempête du Tonnerre', short: 'Tempête', icon: 'ultimate', cd: 1, cost: 0, desc: 'Ultime · jauge pleine', ult: true }
];
const QUICK_ACTIONS = [
  { id: 'flight', key: 'F', name: 'Vol', icon: 'wing' },
  { id: 'tp', key: 'T', name: 'Téléport.', icon: 'tp' },
  { id: 'waypoint', key: 'Y', name: 'Repère', icon: 'target' },
  { id: 'slow', key: 'V', name: 'Ralenti', icon: 'slow' },
  { id: 'dash', key: 'Maj', name: 'Ruée', icon: 'bolt' },
  { id: 'parry', key: 'C', name: 'Parade', icon: 'parry' },
  { id: 'attract', key: 'X', name: 'Attraction', icon: 'pull' },
  { id: 'recall', key: 'R', name: 'Rappel', icon: 'recall' }
];
const ABILITY_BY_ID = Object.fromEntries(ABILITIES.map(a => [a.id, a]));
const QUICK_BY_ID = Object.fromEntries(QUICK_ACTIONS.map(a => [a.id, a]));
const MOBILE_POWERS = ['chain', 'strike', 'overcharge', 'storm', 'tp', 'flight'];
const ALL_LOCATIONS = Object.values(LOCATIONS);
const CABIN_ICON = { village: 'home', camp: 'skull', crystal: 'crystal', ruins: 'rune', boss: 'boss' };

// ---------------------------------------------------------------------------
// Derived stats & progression
// ---------------------------------------------------------------------------
function recomputeDerived() {
  const s = player.skills, d = player.derived;
  const n = (k) => s[k] || 0;
  d.hammerDmg = 1 + 0.15 * n('h1');
  d.bounce = n('h2');
  d.bounceRetain = Math.min(0.95, 0.62 + 0.14 * n('h2'));
  d.shockMult = 1 + 0.18 * n('h3');
  d.shockRadius = 1 + 0.10 * n('h3');
  d.shieldMult = 1 + 0.50 * n('h4');
  d.heavyMult = 1 + 0.12 * n('h4');
  d.recallMult = 1 + 0.28 * n('h5');
  d.recallSpeed = 24 + 6 * n('h5');
  d.chainTargets = 2 + n('l1');
  d.lightningCdMult = Math.max(0.4, 1 - 0.14 * n('l2'));
  d.lightningDmg = 1 + 0.18 * n('l3');
  d.overchargeDur = 8 + 3 * n('l4');
  d.overchargeMult = 1 + 0.10 * n('l4');
  d.stormMult = 1 + 0.22 * n('l5');
  d.stormImpacts = 5 + n('l5');
  d.slowDrainMult = Math.max(0.35, 1 - 0.12 * n('m1'));
  d.flightSpeedMult = 1 + 0.15 * n('m2');
  d.flightDrainMult = Math.max(0.4, 1 - 0.10 * n('m2'));
  d.tpRange = 1 + 0.20 * n('m3');
  d.tpCdMult = Math.max(0.4, 1 - 0.12 * n('m3'));
  d.dashCdMult = Math.max(0.4, 1 - 0.18 * n('m4'));
  d.dashMult = 1 + 0.12 * n('m4');
  d.transDur = 16 * (1 + 0.10 * n('m5'));
  return d;
}

function ensurePlayerSystems() {
  const p = player;
  p.cd = p.cd || {};
  p.cdMax = p.cdMax || {};
  for (const a of [...ABILITIES, ...QUICK_ACTIONS, { id: 'storm' }, { id: 'slow' }]) {
    if (p.cd[a.id] === undefined) p.cd[a.id] = 0;
    if (p.cdMax[a.id] === undefined) p.cdMax[a.id] = 1;
  }
  if (!p.derived) p.derived = {};
  p.overchargeDur = p.overchargeDur || 8;
  p.overchargeMult = p.overchargeMult || 1;
  p.plunge = false;
  p.stormLeft = 0; p.stormTick = 0;
  p.attractT = 0;
  p.attractTarget = p.attractTarget || new THREE.Vector3();
  p.lastCombatT = -99;
  p.transReadyNotified = false;
  p.ultReadyNotified = false;
  p.chargeHeld = false;
  p.chargeBtnHeld = false;
  p.stats = p.stats || { kills: 0, deaths: 0, camps: 0, crystals: 0, goodDeeds: 0, time: 0 };
  p.derived = recomputeDerived();
}

function addXp(amount, opts = {}) {
  if (!(amount > 0)) return;
  const p = player;
  p.xp += amount;
  let leveled = false;
  while (p.xp >= p.xpNext) {
    p.xp -= p.xpNext;
    p.level++;
    p.xpNext = Math.round(p.xpNext * 1.22 + 14);
    p.skillPoints++;
    p.maxHp += 12;
    p.hp = Math.min(p.maxHp, p.hp + 24);
    p.maxEnergy += 3;
    p.energy = Math.min(p.maxEnergy, p.energy + 12);
    leveled = true;
  }
  if (leveled) {
    audio.levelUp();
    fxFlash = Math.max(fxFlash, 0.28);
    spawnGlow(tmpV1.set(p.pos.x, p.pos.y + 1.3, p.pos.z), 0xffd27a, 6.5, 0.85);
    spawnBolt(tmpV1.set(p.pos.x + 2, p.pos.y, p.pos.z), tmpV2.set(p.pos.x, p.pos.y + 4.5, p.pos.z), { color: 0xffe3a0, jitter: 1.2, life: 0.35 });
    toast(`Niveau ${p.level} atteint · +1 point de compétence`, { type: 'gold', icon: '✦', dur: 3800 });
    const dot = $('skill-dot'); if (dot) dot.classList.remove('hidden');
  } else if (opts.toast) {
    toast(`+${Math.round(amount)} PX`, { type: 'xp', icon: '✦', dur: 2000 });
  }
}

function addHonor(delta, opts = {}) {
  const p = player;
  const before = p.honor;
  p.honor = clamp(p.honor + delta, 0, p.maxHonor);
  if (p.honor === before) return;
  if (delta > 0 && !p.worthy && p.honor >= 60 && !opts.noRestore) restoreWorthy();
  else if (delta < 0 && p.worthy && p.honor < 25) becomeUnworthy();
}

function restoreWorthy() {
  const p = player;
  const was = p.worthy;
  p.worthy = true;
  p.honor = Math.max(p.honor, 60);
  attachHammerToHand();
  if (!was || p.honor < 60) {
    toast('Mjölnir vous reconnaît — Dignité retrouvée', { type: 'gold', icon: '⚡', dur: 3600 });
    spawnGlow(tmpV1.set(p.pos.x, p.pos.y + 1.2, p.pos.z), 0xffe2a0, 5, 0.7);
    fxFlash = Math.max(fxFlash, 0.25);
  }
}

function becomeUnworthy() {
  const p = player;
  p.worthy = false;
  p.transformed = false; p.transT = 0;
  p.charging = false; p.chargeHeld = false; p.charge = 0;
  p.overchargeT = 0; p.stormLeft = 0; p.stormT = 0;
  p.charging = false;
  dropHammerNearPlayer();
  audio.badDeed();
  shake(0.55, 0.6);
  fxFlash = Math.max(fxFlash, 0.35);
  showBanner('INDIGNE', 'MJÖLNIR VOUS ABANDONNE', 'Accomplissez de bonnes actions pour regagner sa faveur', 'danger', 3400);
  toast('Honneur brisé — Mjölnir gît à terre', { type: 'bad', icon: '✖', dur: 3600 });
}

function addUlt(amount) {
  const p = player;
  if (amount <= 0) return;
  p.ult = clamp(p.ult + amount, 0, p.maxUlt);
  if (p.ult >= p.maxUlt && !p.ultReadyNotified) {
    p.ultReadyNotified = true;
    toast('Jauge ultime pleine — Tempête du Tonnerre (4)', { type: 'gold', icon: '🌩', dur: 3000 });
  }
}

function addTransGauge(amount) {
  const p = player;
  if (amount <= 0 || p.transformed) return;
  p.trans = clamp(p.trans + amount, 0, p.maxTrans);
  if (p.trans >= p.maxTrans && !p.transReadyNotified) {
    p.transReadyNotified = true;
    toast('Transcendance prête — maintenez G', { type: 'gold', icon: '⚡', dur: 3200 });
  }
}

function addCombatTime() { player.lastCombatT = realTime; }

// ---------------------------------------------------------------------------
// VFX — procedural particles, bolts, shockwaves
// ---------------------------------------------------------------------------
function addVfx(entry) {
  vfx.push(entry);
  if (vfx.length > 220) {
    const old = vfx.shift();
    try { old.dispose && old.dispose(); } catch (_) {}
  }
}

function updateVfx(dt) {
  for (let i = vfx.length - 1; i >= 0; i--) {
    const e = vfx[i];
    e.t = (e.t || 0) + dt;
    if (e.update) e.update(e, dt);
    if (e.t >= e.life) {
      try { e.dispose && e.dispose(); } catch (_) {}
      vfx.splice(i, 1);
    }
  }
  if (fxFlash > 0) fxFlash = Math.max(0, fxFlash - dt * 2.4);
  if (audio.ctx && audio.amb) {
    const speed = clamp(Math.hypot(player.vel.x, player.vel.z) / 12, 0, 1);
    audio.updateAmbience({
      wind: env.wind, rain: env.rain, storm: env.storm, slow: player.slowActive,
      charge: player.charging ? player.charge : 0, speed,
      altitude: clamp((player.pos.y - groundAt(player.pos.x, player.pos.z)) / 35, 0, 1) * (player.flying ? 1 : 0.15)
    });
  }
}

function spawnGlow(pos, color = 0x7fe8ff, scale = 2, life = 0.4) {
  const mat = new THREE.SpriteMaterial({ map: TEX.glow, color, transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending, depthWrite: false });
  const sp = new THREE.Sprite(mat);
  sp.position.copy(pos);
  sp.scale.setScalar(scale);
  scene.add(sp);
  addVfx({
    life, sprite: sp,
    update: (e) => {
      const k = clamp(e.t / e.life, 0, 1);
      mat.opacity = (1 - k) * 0.9;
      sp.scale.setScalar(scale * (0.75 + k * 0.9));
    },
    dispose: () => { scene.remove(sp); mat.dispose(); }
  });
}

function spawnDust(x, y, z, count = 6, scale = 1) {
  const n = Math.max(1, Math.min(18, Math.round(count)));
  const parts = [];
  for (let i = 0; i < n; i++) {
    const mat = new THREE.SpriteMaterial({ map: TEX.dust, color: 0xd8c7ad, transparent: true, opacity: 0.5, depthWrite: false });
    const sp = new THREE.Sprite(mat);
    const a = Math.random() * TAU, r = Math.random() * 0.5 * scale;
    sp.position.set(x + Math.cos(a) * r, y + 0.25 + Math.random() * 0.4, z + Math.sin(a) * r);
    const s = (0.55 + Math.random() * 0.6) * scale;
    sp.scale.setScalar(s);
    scene.add(sp);
    parts.push({ sp, mat, base: s, vx: Math.cos(a) * (0.5 + Math.random()) * scale, vy: 0.6 + Math.random() * 1.1, vz: Math.sin(a) * (0.5 + Math.random()) * scale });
  }
  addVfx({
    life: 0.75 + scale * 0.2,
    update: (e, dt) => {
      const k = clamp(e.t / e.life, 0, 1);
      for (const p of parts) {
        p.sp.position.x += p.vx * dt * (1 - k * 0.5);
        p.sp.position.y += p.vy * dt * (1 - k * 0.6);
        p.sp.position.z += p.vz * dt * (1 - k * 0.5);
        p.mat.opacity = (1 - k) * 0.5;
        p.sp.scale.setScalar(p.base * (1 + k * 1.5));
      }
    },
    dispose: () => { for (const p of parts) { scene.remove(p.sp); p.mat.dispose(); } }
  });
}

function spawnBolt(a, b, opts = {}) {
  const color = opts.color !== undefined ? opts.color : 0x9fe8ff;
  const life = opts.life !== undefined ? opts.life : 0.22;
  const jitter = opts.jitter !== undefined ? opts.jitter : 1.4;
  const segs = opts.segs || 10;
  const branches = opts.branches !== undefined ? opts.branches : 1;
  const pts = [];
  const dir = new THREE.Vector3().subVectors(b, a);
  const len = dir.length() || 0.001;
  dir.multiplyScalar(1 / len);
  const side = new THREE.Vector3(0, 1, 0);
  if (Math.abs(dir.y) > 0.88) side.set(1, 0, 0);
  const ortho1 = new THREE.Vector3().crossVectors(dir, side).normalize();
  const ortho2 = new THREE.Vector3().crossVectors(dir, ortho1).normalize();
  let prev = a.clone();
  for (let i = 1; i <= segs; i++) {
    const k = i / segs;
    const amp = (i === segs ? 0.2 : 1) * jitter;
    const p = a.clone().addScaledVector(dir, len * k);
    p.addScaledVector(ortho1, (Math.random() - 0.5) * 2 * amp);
    p.addScaledVector(ortho2, (Math.random() - 0.5) * 2 * amp);
    pts.push(prev.x, prev.y, prev.z, p.x, p.y, p.z);
    if (i > 1 && i < segs - 1 && Math.random() < branches / segs + 0.08) {
      let bp = p.clone();
      let bd = p.clone().addScaledVector(ortho1, (Math.random() - 0.5) * len * 0.28);
      bd.addScaledVector(ortho2, (Math.random() - 0.5) * len * 0.28);
      bd.addScaledVector(dir, -len * 0.18);
      for (let k2 = 0; k2 < 3; k2++) {
        const np = bp.clone().lerp(bd, (k2 + 1) / 3);
        np.addScaledVector(ortho1, (Math.random() - 0.5) * jitter * 0.8);
        pts.push(bp.x, bp.y, bp.z, np.x, np.y, np.z);
        bp = np;
      }
    }
    prev = p;
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
  const mat = new THREE.LineBasicMaterial({ color, transparent: true, opacity: 0.95, blending: THREE.AdditiveBlending, depthWrite: false });
  const line = new THREE.LineSegments(geo, mat);
  line.frustumCulled = false;
  scene.add(line);
  addVfx({
    life,
    update: (e) => { mat.opacity = Math.max(0, 1 - e.t / e.life) * 0.95; },
    dispose: () => { scene.remove(line); geo.dispose(); mat.dispose(); }
  });
}

function spawnShockwave(pos, radius = 5, color = 0xffc66a, life = 0.45) {
  const geo = new THREE.RingGeometry(0.78, 1.0, 48);
  const mat = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
  const ring = new THREE.Mesh(geo, mat);
  ring.rotation.x = -Math.PI / 2;
  ring.position.set(pos.x, pos.y + 0.12, pos.z);
  ring.scale.setScalar(Math.max(0.4, radius * 0.16));
  scene.add(ring);
  addVfx({
    life, ring,
    update: (e) => {
      const k = clamp(e.t / e.life, 0, 1);
      const s = lerp(Math.max(0.4, radius * 0.16), radius, 1 - Math.pow(1 - k, 2.2));
      ring.scale.setScalar(s);
      mat.opacity = (1 - k) * 0.8;
    },
    dispose: () => { scene.remove(ring); geo.dispose(); mat.dispose(); }
  });
  spawnGlow(tmpV1.set(pos.x, pos.y + 0.6, pos.z), color, radius * 0.85, life * 0.9);
}

function spawnFloatText(worldPos, text, cls = '') {
  if (!ui.floatLayer || !ui.floatLayer.children) return;
  const proj = projectToScreen(worldPos, camera, window.innerWidth, window.innerHeight, {});
  if (!proj.visible || proj.behind) return;
  const el = document.createElement('div');
  el.className = 'dmg-num' + (cls ? ' ' + cls : '');
  el.textContent = text;
  el.style.left = `${proj.x.toFixed(1)}px`;
  el.style.top = `${proj.y.toFixed(1)}px`;
  ui.floatLayer.appendChild(el);
  if (ui.floatLayer.children.length > 44) ui.floatLayer.removeChild(ui.floatLayer.firstChild);
  setTimeout(() => { if (el.parentNode) el.parentNode.removeChild(el); }, 960);
}

function spawnDamageNumber(pos, amount, opts = {}) {
  let cls = '';
  if (opts.electric) cls = 'electric';
  else if (opts.player) cls = 'player';
  else if (opts.heavy) cls = 'heavy';
  const n = Math.max(1, Math.round(amount));
  spawnFloatText(pos, (opts.prefix || '') + n + (opts.suffix || ''), cls);
}

// ---------------------------------------------------------------------------
// Ability / quick-bar DOM construction & overlay controls
// ---------------------------------------------------------------------------
function buildAbilityUI() {
  const da = $('desktop-abilities');
  if (da) {
    da.innerHTML = ABILITIES.map(a => `
      <button class="ability-btn${a.ult ? ' ult' : ''}" data-ability="${a.id}" title="${a.name} — ${a.desc}">
        <span class="ab-ic">${svgIcon(a.icon)}</span>
        <span class="ab-txt"><b>${a.short}</b><em>${a.ult ? 'Ultime' : a.cost + ' Foudre'}</em></span>
        <span class="key">${a.key}</span>
        <span class="cd-mask"></span><span class="cd-num"></span>
        ${a.ult ? '<span class="ab-prog"></span>' : ''}
      </button>`).join('');
    da.addEventListener('click', (e) => {
      const b = e.target.closest('[data-ability]');
      if (b) useAbility(b.dataset.ability);
    });
  }
  const dq = $('desktop-quick');
  if (dq) {
    dq.innerHTML = QUICK_ACTIONS.map(a => `
      <button class="quick-btn" data-quick="${a.id}" title="${a.name}">
        ${svgIcon(a.icon)}<span>${a.name}</span><kbd>${a.key}</kbd>
        <span class="cd-mask"></span>
      </button>`).join('');
    dq.addEventListener('click', (e) => {
      const b = e.target.closest('[data-quick]');
      if (b) triggerQuick(b.dataset.quick);
    });
  }
  const mp = $('mobile-power-row');
  if (mp) {
    mp.innerHTML = MOBILE_POWERS.map(id => {
      const a = ABILITY_BY_ID[id] || QUICK_BY_ID[id];
      return `<button class="mp-btn${id === 'storm' ? ' ult' : ''}" data-ability="${id}" aria-label="${a.name}">
        ${svgIcon(a.icon)}<span class="mp-label">${a.short || a.name}</span>
        <span class="cd-mask"></span><span class="cd-num"></span>
      </button>`;
    }).join('');
    mp.addEventListener('click', (e) => {
      const b = e.target.closest('[data-ability]');
      if (!b) return;
      const id = b.dataset.ability;
      if (id === 'tp') performAimedTeleport();
      else if (id === 'flight') toggleFlight();
      else useAbility(id);
    });
  }
}

function setupGameUI() {
  buildAbilityUI();
  // HUD control buttons
  $('btn-mute')?.addEventListener('click', toggleMute);
  $('btn-map')?.addEventListener('click', openMap);
  $('btn-skills')?.addEventListener('click', openSkills);
  $('btn-pause')?.addEventListener('click', () => { if (mode === 'playing') pauseGame(); });
  // Overlay close buttons
  qsa('[data-close]').forEach(b => b.addEventListener('click', () => {
    const which = b.dataset.close;
    if (which === 'pause') resumeGame();
    else closeOverlayToReturn();
  }));
  $('btn-resume')?.addEventListener('click', resumeGame);
  $('btn-pause-skills')?.addEventListener('click', () => openSkills());
  $('btn-pause-map')?.addEventListener('click', () => openMap());
  $('btn-pause-mute')?.addEventListener('click', toggleMute);
  $('btn-respawn')?.addEventListener('click', () => { audio.ui(); respawnAtVillage(true); });
  $('btn-revive')?.addEventListener('click', () => { audio.ui(); respawnAtVillage(true); });
  $('btn-victory-continue')?.addEventListener('click', continueAfterVictory);
  $('btn-skills-close')?.addEventListener('click', closeOverlayToReturn);
  $('btn-map-clear')?.addEventListener('click', () => { waypoint = null; renderMap(); renderMapSide(); audio.ui(); });
  $('btn-map-teleport')?.addEventListener('click', () => { if (teleportToWaypoint(true)) closeOverlayToReturn(); });
  $('interact-chip')?.addEventListener('click', performInteraction);
  // Charge button (hold G / touch hold)
  const chargeBtn = $('btn-charge');
  if (chargeBtn) {
    const down = (e) => { e.preventDefault(); player.chargeHeld = true; player.chargeBtnHeld = true; };
    const up = (e) => { if (e) e.preventDefault(); player.chargeHeld = false; player.chargeBtnHeld = false; };
    chargeBtn.addEventListener('pointerdown', down);
    chargeBtn.addEventListener('pointerup', up);
    chargeBtn.addEventListener('pointercancel', up);
    chargeBtn.addEventListener('pointerleave', (e) => { if (player.chargeBtnHeld) up(e); });
  }
  // Touch action buttons
  qsa('.tbtn').forEach(btn => {
    const act = btn.dataset.act;
    let holdTimer = null;
    const setPressed = (v) => btn.classList.toggle('pressed', v);
    btn.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      setPressed(true);
      try { btn.setPointerCapture(e.pointerId); } catch (_) {}
      audio.init(); audio.resume();
      if (act === 'attack') triggerAttack('light');
      else if (act === 'heavy') {
        if (player.flying) input.touchDescend = true;
        else triggerAttack('heavy');
      } else if (act === 'jump') {
        if (player.flying) input.touchAscend = true;
        else handleGameKeyDown({ code: 'Space' });
      } else if (act === 'throw') {
        if (mj.state === 'held') throwHammer();
        else if (mj.state === 'embedded' || mj.state === 'flying') {
          if (Math.hypot(mj.pos.x - player.pos.x, mj.pos.z - player.pos.z) < 8) recallHammer();
          else attractHammer();
        }
      } else if (act === 'dash') {
        if (player.flying) { /* boost while flying */ input.touchBoost = true; }
        else startDash();
      }
    });
    const release = (e) => {
      if (e) e.preventDefault();
      setPressed(false);
      if (act === 'jump') input.touchAscend = false;
      if (act === 'heavy') input.touchDescend = false;
      if (act === 'dash') input.touchBoost = false;
    };
    btn.addEventListener('pointerup', release);
    btn.addEventListener('pointercancel', release);
    btn.addEventListener('pointerleave', (e) => { if (e.buttons) return; });
  });
  // Skill tree delegation
  $('tree-cols')?.addEventListener('click', (e) => {
    const node = e.target.closest('[data-skill]');
    if (!node) return;
    const br = SKILL_BRANCHES.find(b => b.skills.some(s => s.id === node.dataset.skill));
    const sk = br && br.skills.find(s => s.id === node.dataset.skill);
    if (!sk) return;
    if (player.skills[sk.id] >= sk.max) { audio.ui(); return; }
    if (player.skillPoints <= 0) {
      node.classList.remove('denied'); void node.offsetWidth; node.classList.add('denied');
      audio.ui();
      const hint = $('sk-hint'); if (hint) hint.textContent = 'Aucun point disponible — gagnez des niveaux en combattant.';
      return;
    }
    player.skillPoints--;
    player.skills[sk.id]++;
    recomputeDerived();
    audio.goodDeed();
    const hint = $('sk-hint'); if (hint) hint.textContent = `${sk.name} améliorée (rang ${player.skills[sk.id]}/${sk.max}).`;
    renderSkills();
  });
  // Map canvas interactions
  const mapCv = $('map-canvas');
  if (mapCv) {
    const canvasPoint = (e) => {
      const r = mapCv.getBoundingClientRect();
      return [((e.clientX - r.left) / r.width) * mapCv.width, ((e.clientY - r.top) / r.height) * mapCv.height];
    };
    const poiAt = (px, py) => {
      let best = null, bd = 22;
      for (const k of [...ZONE_KEYS, ...CRYSTAL_KEYS]) {
        const l = LOCATIONS[k];
        const [mx, my] = mapWorldToPx(l.x, l.z, mapCv.width);
        const dd = Math.hypot(px - mx, py - my);
        if (dd < bd) { bd = dd; best = l; }
      }
      return best;
    };
    mapCv.addEventListener('mousemove', (e) => {
      const [px, py] = canvasPoint(e);
      const poi = poiAt(px, py);
      const [wx, wz] = mapPxToWorld(px, py, mapCv.width);
      const hov = $('map-hover');
      if (hov) hov.textContent = poi ? poi.name : `X ${Math.round(wx)} · Z ${Math.round(wz)}`;
    });
    mapCv.addEventListener('click', (e) => {
      const [px, py] = canvasPoint(e);
      const poi = poiAt(px, py);
      if (poi) setWaypoint(poi.x, poi.z, poi.name);
      else {
        const [wx, wz] = mapPxToWorld(px, py, mapCv.width);
        setWaypoint(clamp(wx, -PLAY_RADIUS, PLAY_RADIUS), clamp(wz, -PLAY_RADIUS, PLAY_RADIUS), 'Repère');
      }
      audio.ui();
    });
  }
  $('map-list')?.addEventListener('click', (e) => {
    const row = e.target.closest('[data-poi]');
    if (!row) return;
    const l = LOCATIONS[row.dataset.poi];
    if (l) { setWaypoint(l.x, l.z, l.name); audio.ui(); }
  });
  // Compass DOM
  setupCompassDom();
}

// ---------------------------------------------------------------------------
// Pause / overlays / menus
// ---------------------------------------------------------------------------
function fmtDuration(sec) {
  const s = Math.max(0, Math.floor(sec || 0));
  const m = Math.floor(s / 60);
  return `${String(m).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
}

function renderPauseStats() {
  const el = $('pause-stats');
  if (!el) return;
  const p = player;
  el.innerHTML = `
    <div class="ps"><b>${p.level}</b><span>Niveau</span></div>
    <div class="ps"><b>${p.stats.kills}</b><span>Ennemis vaincus</span></div>
    <div class="ps"><b>${p.stats.crystals} / ${CRYSTAL_KEYS.length}</b><span>Cristaux</span></div>
    <div class="ps"><b>${fmtDuration(p.stats.time)}</b><span>Temps de jeu</span></div>`;
}

function pauseGame() {
  if (mode !== 'playing') return;
  renderPauseStats();
  player.chargeHeld = false; player.chargeBtnHeld = false; player.parryHold = false; player.aimTeleport = false;
  setMode('paused');
  exitPointerLock();
  audio.ui();
}

function resumeGame() {
  if (mode !== 'paused') return;
  setMode('playing');
  requestPointerLock();
  audio.ui();
}

function openSkills() {
  if (mode !== 'playing' && mode !== 'paused') return;
  returnMode = mode === 'paused' ? 'paused' : 'playing';
  renderSkills();
  setMode('skills');
  exitPointerLock();
  audio.ui();
}

function openMap() {
  if (mode !== 'playing' && mode !== 'paused') return;
  returnMode = mode === 'paused' ? 'paused' : 'playing';
  renderMap();
  renderMapSide();
  setMode('map');
  exitPointerLock();
  audio.ui();
}

function closeOverlayToReturn() {
  if (mode !== 'skills' && mode !== 'map') return;
  setMode(returnMode === 'paused' ? 'paused' : 'playing');
  if (mode === 'playing') requestPointerLock();
  audio.ui();
}

function closeAllOverlays() {
  ui.interact = null;
}

function onEscape() {
  if (mode === 'title') {
    $('title-help')?.classList.add('hidden');
    return;
  }
  if (mode === 'playing') { pauseGame(); return; }
  if (mode === 'paused') { resumeGame(); return; }
  if (mode === 'skills' || mode === 'map') { closeOverlayToReturn(); return; }
  if (mode === 'victory') { continueAfterVictory(); return; }
}

function toggleMute() {
  gameMuted = !gameMuted;
  audio.init();
  audio.setMuted(gameMuted);
  const use = qs('#btn-mute use');
  if (use) use.setAttribute('href', gameMuted ? '#i-mute' : '#i-sound');
  const label = $('pause-mute-label');
  if (label) label.textContent = gameMuted ? 'Activer le son' : 'Couper le son';
  toast(gameMuted ? 'Son coupé' : 'Son activé', { icon: gameMuted ? '🔇' : '🔊', dur: 1400 });
}

function renderSkills() {
  const p = player;
  const setTxt = (id, v) => { const el = $(id); if (el) el.textContent = v; };
  setTxt('sk-level', `${p.level}`);
  setTxt('sk-points', `${p.skillPoints}`);
  const fill = $('sk-xp-fill'); if (fill) fill.style.width = `${clamp(p.xp / p.xpNext, 0, 1) * 100}%`;
  setTxt('sk-xp-text', `${Math.floor(p.xp)} / ${p.xpNext} XP`);

  const passives = $('passives-row');
  if (passives) {
    passives.innerHTML = PASSIVES.map(ps => `
      <div class="passive-card" title="${ps.desc}">
        <span class="pc-ic">${ps.icon}</span>
        <div><b>${ps.name}</b><span>${ps.desc}</span></div>
      </div>`).join('');
  }

  const cols = $('tree-cols');
  if (cols) {
    cols.innerHTML = SKILL_BRANCHES.map(br => {
      const total = br.skills.reduce((n, s) => n + (p.skills[s.id] || 0), 0);
      const maxTotal = br.skills.reduce((n, s) => n + s.max, 0);
      const rows = br.skills.map(sk => {
        const rank = p.skills[sk.id] || 0;
        const maxed = rank >= sk.max;
        let cls = 'skill-node';
        if (rank > 0) cls += ' owned';
        if (maxed) cls += ' maxed';
        if (!maxed) cls += ' available';
        if (!maxed && p.skillPoints <= 0) cls += ' nopoints';
        const pips = Array.from({ length: sk.max }, (_, i) => `<i class="${i < rank ? 'on' : ''}"></i>`).join('');
        return `
          <button class="${cls}" data-skill="${sk.id}" type="button" title="${sk.desc}">
            <span class="sn-icon">${sk.icon}</span>
            <span class="sn-body">
              <span class="sn-name">${sk.name}<span class="pips">${pips}</span></span>
              <span class="sn-desc">${sk.desc}</span>
              <span class="sn-cost">${maxed ? 'Rang maximal' : `Rang ${rank}/${sk.max} · ${sk.unit}`}</span>
            </span>
          </button>`;
      }).join('');
      return `
        <div class="tree-col" style="--branch-color:${br.color}">
          <div class="tc-head">
            <span class="tc-icon">${svgIcon(br.icon)}</span>
            <div><h3>${br.name}</h3><em>${br.subtitle}</em></div>
            <span class="tc-rank">${total} / ${maxTotal}</span>
          </div>
          <div class="tc-list">${rows}</div>
        </div>`;
    }).join('');
  }
  const hint = $('sk-hint');
  if (hint) {
    hint.textContent = p.skillPoints > 0
      ? `Cliquez sur une compétence pour dépenser un point (${p.skillPoints} disponible${p.skillPoints > 1 ? 's' : ''}).`
      : 'Aucun point disponible — gagnez des niveaux en combattant.';
  }
}

function renderMapSide() {
  const list = $('map-list');
  if (list) {
    const keys = [...ZONE_KEYS, ...CRYSTAL_KEYS];
    list.innerHTML = keys.map(k => {
      const l = LOCATIONS[k];
      let done = false, status = '';
      if (l.type === 'camp') { const c = world.camps[k]; done = !!(c && c.cleared); status = done ? 'Libéré' : 'Occupé'; }
      else if (l.type === 'crystal') { const c = world.crystalByKey[k]; done = !!(c && c.active); status = done ? 'Purifié' : 'Corrompu'; }
      else if (l.type === 'boss') { done = !!(boss && !boss.alive); status = done ? 'Vaincu' : 'Gardien'; }
      else if (l.type === 'village') { status = 'Refuge'; }
      else { status = 'Ruines'; }
      const dist = Math.round(Math.hypot(l.x - player.pos.x, l.z - player.pos.z));
      return `<button class="map-row${done ? ' done' : ''}" data-poi="${k}" type="button">
        <span class="mr-ic" style="--mr-color:${l.color};color:${l.color}">${svgIcon(CABIN_ICON[l.type] || 'rune')}</span>
        <b>${l.name}</b><em>${status} · ${dist} m</em>
      </button>`;
    }).join('');
  }
  const nameEl = $('map-target-name'), distEl = $('map-target-dist');
  if (nameEl) nameEl.textContent = waypoint ? waypoint.name : 'Aucun';
  if (distEl) {
    distEl.textContent = waypoint
      ? `${Math.round(Math.hypot(waypoint.x - player.pos.x, waypoint.z - player.pos.z))} m`
      : 'Cliquez sur la carte pour placer un repère';
  }
}

function renderMap() {
  const cv = $('map-canvas');
  if (!cv) return;
  const ctx = cv.getContext('2d');
  const size = cv.width;
  ctx.clearRect(0, 0, size, size);
  if (world.mapCanvas) ctx.drawImage(world.mapCanvas, 0, 0, size, size);
  else { ctx.fillStyle = '#1c2b2e'; ctx.fillRect(0, 0, size, size); }

  // subtle map grid
  ctx.save();
  ctx.strokeStyle = 'rgba(255,230,180,0.06)';
  ctx.lineWidth = 1;
  for (let i = 1; i < 8; i++) {
    const v = (i / 8) * size;
    ctx.beginPath(); ctx.moveTo(v, 0); ctx.lineTo(v, size); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, v); ctx.lineTo(size, v); ctx.stroke();
  }
  ctx.restore();

  // POIs
  const keys = [...ZONE_KEYS, ...CRYSTAL_KEYS];
  for (const k of keys) {
    const l = LOCATIONS[k];
    const [x, y] = mapWorldToPx(l.x, l.z, size);
    let done = false, col = l.color || '#ffd27a', glyph = '◆';
    if (l.type === 'camp') { done = !!(world.camps[k] && world.camps[k].cleared); glyph = '⚔'; col = done ? '#8fe3b0' : '#ff7661'; }
    else if (l.type === 'crystal') { done = !!(world.crystalByKey[k] && world.crystalByKey[k].active); glyph = '◆'; col = done ? '#7be6ff' : '#a88cff'; }
    else if (l.type === 'boss') { done = !!(boss && !boss.alive); glyph = '☠'; col = done ? '#8fe3b0' : '#ff9d4d'; }
    else if (l.type === 'village') { glyph = '⌂'; col = '#f4c96b'; }
    else if (l.type === 'ruins') { glyph = 'ᛉ'; col = '#9dd8ff'; }
    // halo
    ctx.save();
    ctx.globalAlpha = done ? 0.35 : 0.55;
    ctx.fillStyle = col;
    ctx.beginPath(); ctx.arc(x, y, done ? 17 : 22, 0, TAU); ctx.fill();
    ctx.restore();
    // badge
    ctx.beginPath(); ctx.arc(x, y, 14, 0, TAU);
    ctx.fillStyle = 'rgba(6,11,19,0.9)'; ctx.fill();
    ctx.lineWidth = 2.5; ctx.strokeStyle = col; ctx.stroke();
    ctx.fillStyle = col;
    ctx.font = 'bold 16px Georgia, serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(glyph, x, y + 1);
    // label for major zones
    if (l.type !== 'crystal') {
      ctx.font = '600 15px Georgia, serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'top';
      ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(5,9,15,0.85)';
      ctx.strokeText(l.name, x, y + 19);
      ctx.fillStyle = done ? '#b9e8ca' : '#f2ead8';
      ctx.fillText(l.name, x, y + 19);
    }
  }

  // waypoint
  if (waypoint) {
    const [x, y] = mapWorldToPx(waypoint.x, waypoint.z, size);
    ctx.save();
    ctx.translate(x, y);
    ctx.strokeStyle = '#8ff0ff'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(0, 0, 11, 0, TAU); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-17, 0); ctx.lineTo(17, 0); ctx.moveTo(0, -17); ctx.lineTo(0, 17); ctx.stroke();
    ctx.fillStyle = '#e8fdff'; ctx.beginPath(); ctx.arc(0, 0, 4, 0, TAU); ctx.fill();
    ctx.restore();
  }

  // Mjolnir marker
  if (mj.state !== 'held') {
    const [x, y] = mapWorldToPx(mj.pos.x, mj.pos.z, size);
    ctx.save();
    ctx.fillStyle = player.worthy ? '#ffe2a4' : '#ff6a5e';
    ctx.strokeStyle = 'rgba(5,9,15,0.9)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.rect(x - 8, y - 8, 16, 16); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#2a1a0a'; ctx.font = 'bold 12px Georgia'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('⚒', x, y + 1);
    ctx.restore();
  }

  // player arrow
  const [px, py] = mapWorldToPx(player.pos.x, player.pos.z, size);
  ctx.save();
  ctx.translate(px, py);
  const dx = Math.sin(player.yaw), dz = Math.cos(player.yaw);
  ctx.rotate(Math.atan2(dz, dx));
  ctx.fillStyle = '#fff4d6';
  ctx.strokeStyle = 'rgba(5,9,15,0.9)'; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.moveTo(14, 0); ctx.lineTo(-9, -8); ctx.lineTo(-5, 0); ctx.lineTo(-9, 8); ctx.closePath();
  ctx.fill(); ctx.stroke();
  ctx.restore();
}

function setWaypoint(x, z, name = 'Repère') {
  waypoint = { x, z, name };
  if (mode === 'map') { renderMap(); renderMapSide(); }
}
// ===========================================================================
// GAMEPLAY — entités, combat, pouvoirs, progression, HUD dynamique
// ===========================================================================
const _gv1 = new THREE.Vector3(), _gv2 = new THREE.Vector3(), _gv3 = new THREE.Vector3(), _gv4 = new THREE.Vector3();
const _proj = { x: 0, y: 0, z: 0, visible: false, behind: false };
const PROJ_GEO = new THREE.SphereGeometry(0.24, 8, 6);
const PICKUP_GEO = new THREE.OctahedronGeometry(0.22, 0);
const COMPASS_FOV = 1.25;
const COMPASS_DIRS = [
  { label: 'N', angle: 0, north: true }, { label: 'NE', angle: Math.PI / 4 },
  { label: 'E', angle: Math.PI / 2 }, { label: 'SE', angle: Math.PI * 0.75 },
  { label: 'S', angle: Math.PI }, { label: 'SO', angle: -Math.PI * 0.75 },
  { label: 'O', angle: -Math.PI / 2 }, { label: 'NO', angle: -Math.PI / 4 }
];
const compassCards = [];
const hudCache = { abilities: [], quicks: [], mobiles: [], compassObjective: null, objIconUse: null, objText: null, objDist: null, bossBar: null, bossFill: null, bossSub: null, throwLabel: null };
const objectiveState = { x: 0, z: 0, hasTarget: false };

function distXZ(ax, az, bx, bz) { return Math.hypot(ax - bx, az - bz); }
function playerCenter(out) { return out.set(player.pos.x, player.pos.y + 1.15, player.pos.z); }
function enemyCenter(e, out) { return out.set(e.pos.x, e.pos.y + e.height * 0.55, e.pos.z); }
function hammerDamageMult() {
  const p = player;
  let m = p.derived.hammerDmg || 1;
  if (p.overchargeT > 0) m *= 1 + 0.25 * (p.derived.overchargeMult || 1);
  if (p.transformed) m *= 1.45;
  return m;
}
function lightningDamage(base) {
  const p = player;
  let m = p.derived.lightningDmg || 1;
  if (p.transformed) m *= 1.25;
  if (p.overchargeT > 0) m *= 1.15;
  if (p.hp / p.maxHp < 0.35) m *= 1.35; // passif Dernier éclair
  return base * m;
}
function startCooldown(id, sec) {
  player.cd[id] = sec;
  player.cdMax[id] = Math.max(0.01, sec);
}
function denyToast(msg, icon = '⚡') {
  const p = player;
  if (realTime - (p.lastDenyT || -99) < 1.4) return;
  p.lastDenyT = realTime;
  toast(msg, { type: 'bad', icon, dur: 1600 });
}

// ---------------------------------------------------------------------------
// Compass DOM + HUD caches
// ---------------------------------------------------------------------------
function setupCompassDom() {
  if (compassCards.length) return;
  const track = $('compass-track');
  if (track) {
    for (const d of COMPASS_DIRS) {
      const el = document.createElement('div');
      el.className = 'cp-card' + (d.north ? ' north' : '');
      el.textContent = d.label;
      track.appendChild(el);
      compassCards.push({ el, angle: d.angle });
    }
  }
  hudCache.compassObjective = $('compass-objective');
  hudCache.objIconUse = qs('#obj-icon use');
  hudCache.objText = $('obj-text');
  hudCache.objDist = $('obj-dist');
  hudCache.bossBar = $('boss-bar');
  hudCache.bossFill = $('boss-fill');
  hudCache.bossSub = $('boss-sub');
  hudCache.throwLabel = $('t-throw-label');
  hudCache.abilities = qsa('#desktop-abilities [data-ability]');
  hudCache.quicks = qsa('#desktop-quick [data-quick]');
  hudCache.mobiles = qsa('#mobile-power-row [data-ability]');
}

function updateCompass() {
  if (!compassCards.length) return;
  const heading = normalizeAngle(-camYaw);
  for (const c of compassCards) {
    const rel = normalizeAngle(c.angle - heading);
    const visible = Math.abs(rel) <= COMPASS_FOV;
    c.el.style.opacity = visible ? '0.95' : '0';
    c.el.style.left = `${50 + (rel / COMPASS_FOV) * 50}%`;
  }
  // Objectif courant
  const p = player;
  let target = null, text = 'Midgard est libéré — explorez librement', icon = 'target', danger = false;
  if (waypoint) {
    target = waypoint; text = `Repère : ${waypoint.name}`; icon = 'target';
  } else {
    const openCamps = CAMP_KEYS.filter(k => world.camps[k] && !world.camps[k].cleared);
    const jailedCamps = CAMP_KEYS.filter(k => world.camps[k] && world.camps[k].cleared && !world.camps[k].captiveFreed);
    const badCrystals = CRYSTAL_KEYS.filter(k => world.crystalByKey[k] && !world.crystalByKey[k].active);
    if (openCamps.length) {
      const l = LOCATIONS[pick(openCamps)].type ? null : null;
      let best = null, bd = 1e9;
      for (const k of openCamps) { const loc = LOCATIONS[k]; const d = distXZ(p.pos.x, p.pos.z, loc.x, loc.z); if (d < bd) { bd = d; best = loc; } }
      target = best; text = `Libérez ${best.name}`; icon = 'camp'; danger = true;
    } else if (jailedCamps.length) {
      let best = null, bd = 1e9;
      for (const k of jailedCamps) { const loc = LOCATIONS[k]; const d = distXZ(p.pos.x, p.pos.z, loc.x, loc.z); if (d < bd) { bd = d; best = loc; } }
      target = best; text = `Secourez le captif de ${best.name}`; icon = 'chain'; danger = false;
    } else if (badCrystals.length) {
      let best = null, bd = 1e9;
      for (const k of badCrystals) { const loc = LOCATIONS[k]; const d = distXZ(p.pos.x, p.pos.z, loc.x, loc.z); if (d < bd) { bd = d; best = loc; } }
      target = best; text = `Purifiez ${best.name}`; icon = 'crystal'; danger = false;
    } else if (boss && boss.alive) {
      target = LOCATIONS.boss; text = 'Terrassez le Colosse du Crépuscule'; icon = 'boss'; danger = true;
    }
  }
  if (target) {
    objectiveState.hasTarget = true; objectiveState.x = target.x; objectiveState.z = target.z;
    if (hudCache.objText) hudCache.objText.textContent = text;
    if (hudCache.objDist) hudCache.objDist.textContent = `· ${Math.round(distXZ(p.pos.x, p.pos.z, target.x, target.z))} m`;
  } else {
    objectiveState.hasTarget = false;
    if (hudCache.objText) hudCache.objText.textContent = text;
    if (hudCache.objDist) hudCache.objDist.textContent = '';
  }
  if (hudCache.objIconUse) hudCache.objIconUse.setAttribute('href', `#i-${icon}`);
  if (hudCache.compassObjective) hudCache.compassObjective.classList.toggle('red', danger);
}

// ---------------------------------------------------------------------------
// Initialisation du monde jouable
// ---------------------------------------------------------------------------
const CAMP_ROSTERS = {
  camp_shadow: [
    ['draugr', -8.5, 1.5], ['draugr', 8.5, -2.5], ['draugr', -6.5, 6.5], ['shield', 2.5, -8.5], ['archer', 3.5, 4.5]
  ],
  camp_crows: [
    ['draugr', -9, 1.5], ['draugr', 9, -2], ['archer', -8, 6.5], ['shield', 0, 5.2], ['brute', 2.5, -4.5]
  ],
  camp_shore: [
    ['draugr', -10, -1], ['draugr', 2, -5], ['shield', 4, 1.5], ['archer', -1, 6], ['archer', 9, 1], ['brute', 1.5, 6]
  ]
};

function initGameWorld() {
  enemies.length = 0; projectiles.length = 0; pickups.length = 0; allies.length = 0; captives.length = 0; interactables.length = 0; vfx.length = 0;
  boss = null; bossEngaged = false; victoryShown = false; victoryDelay = 0; waypoint = null;

  // Ennemis des camps
  for (const key of CAMP_KEYS) {
    const loc = LOCATIONS[key];
    const roster = CAMP_ROSTERS[key] || [];
    for (const [type, ox, oz] of roster) {
      spawnEnemy(type, loc.x + ox, loc.z + oz, { campKey: key });
    }
  }
  // Boss
  const bl = LOCATIONS.boss;
  boss = spawnEnemy('boss', bl.x, bl.z, { isBoss: true });

  // Villageois
  const vl = LOCATIONS.village;
  const villagerDefs = [
    { name: 'Eirik le Forgeron', ox: -3.6, oz: 6.4, opts: { tunic: 0x6b4a32, apron: 0x4c3424, hair: 0xb07038, hat: 'long', cloak: 0x4b2c21 }, dialog: 'Que Mjölnir guide votre bras, fils d’Odin.' },
    { name: 'Sigrid', ox: 4.2, oz: 7.2, opts: { tunic: 0x7a3b36, apron: 0xc9b184, hair: 0xd8b45a, hat: 'bun', scale: 0.94 }, dialog: 'Les camps brûlent encore… mais votre retour réchauffe nos cœurs.' },
    { name: 'Haldor le Chasseur', ox: 2.4, oz: -1.8, opts: { tunic: 0x3f5a43, apron: 0x5c442d, hair: 0x6a4b2a, hat: 'hood', cloak: 0x2f4434 }, dialog: 'Les cristaux corrompus empoisonnent la rivière. Purifiez-les.' },
    { name: 'Astrid', ox: -1.8, oz: 7.6, opts: { tunic: 0x4c6a8a, apron: 0x8a6a48, hair: 0xcaa255, hat: 'hat', scale: 0.72 }, dialog: 'Un jour, moi aussi je brandirai un marteau !' }
  ];
  for (const v of villagerDefs) {
    const model = createNpcModel(v.opts);
    const gx = vl.x + v.ox, gz = vl.z + v.oz;
    const gy = groundAt(gx, gz);
    model.root.position.set(gx, gy, gz);
    const yaw = Math.atan2(vl.x + 0.4 - gx, vl.z + 4.2 - gz);
    model.root.rotation.y = yaw;
    scene.add(model.root);
    const ally = {
      kind: 'villager', name: v.name, dialog: v.dialog, model,
      pos: model.root.position, home: new THREE.Vector3(gx, gy, gz),
      target: new THREE.Vector3(gx, gy, gz), targetYaw: yaw, yaw,
      wanderT: 1.5 + Math.random() * 4, speed: 0, walkPhase: Math.random() * 6,
      rewardGiven: false, lastBlessT: -99, dead: false, phase: Math.random() * 6
    };
    allies.push(ally);
    interactables.push({
      id: 'npc_' + allies.length, kind: 'npc', ref: ally,
      pos: new THREE.Vector3(gx, gy + 1.2, gz), radius: 2.9,
      getInfo: () => ({ text: player.worthy ? `Parler à ${ally.name}` : `Demander la rédemption à ${ally.name}`, enabled: true, good: true }),
      action: () => talkToNpc(ally)
    });
  }

  // Captifs dans les cages
  for (const key of CAMP_KEYS) {
    const loc = LOCATIONS[key];
    const cage = world.cages[key];
    if (!cage || !loc.cage) continue;
    const opts = [
      { tunic: 0x5d6f86, apron: 0x7e6a4e, hair: 0x8b5a2b, hat: 'bun', scale: 0.86 },
      { tunic: 0x6f5a45, apron: 0x8a7250, hair: 0x4d3524, hat: 'long', scale: 0.9 },
      { tunic: 0x4f6655, apron: 0x9a845e, hair: 0xc9a45e, hat: 'hat', scale: 0.84 }
    ][captives.length % 3];
    const model = createNpcModel(opts);
    model.root.position.set(0, 0.26, 0);
    model.root.rotation.y = 0;
    cage.group.add(model.root);
    const cap = {
      kind: 'captive', campKey: key, name: 'Captif', model, freed: false,
      pos: new THREE.Vector3(loc.x + loc.cage.x, loc.h, loc.z + loc.cage.z),
      home: new THREE.Vector3(loc.x + loc.cage.x, loc.h, loc.z + loc.cage.z),
      target: null, targetYaw: 0, yaw: 0, wanderT: 1, speed: 0, walkPhase: Math.random() * 6,
      dead: false, phase: Math.random() * 6
    };
    captives.push(cap);
    const cagePos = new THREE.Vector3(loc.x + loc.cage.x, loc.h + 1.2, loc.z + loc.cage.z);
    interactables.push({
      id: 'cage_' + key, kind: 'cage', ref: cap, campKey: key,
      pos: cagePos, radius: 3.8,
      getInfo: () => {
        const camp = world.camps[key];
        if (camp.captiveFreed) return { text: 'Captif libéré', enabled: false, good: false };
        if (!camp.cleared) return { text: 'Cage verrouillée — gardiens en vie', enabled: false, good: false };
        return { text: 'Libérer le captif', enabled: true, good: true };
      },
      action: () => freeCaptive(key)
    });
  }

  // Cristaux corrompus
  for (const key of CRYSTAL_KEYS) {
    const loc = LOCATIONS[key];
    const rec = world.crystalByKey[key];
    const recRef = rec;
    interactables.push({
      id: 'crystal_' + key, kind: 'crystal', ref: recRef,
      pos: new THREE.Vector3(loc.x, loc.h + 1.6, loc.z), radius: 4.2,
      getInfo: () => recRef.active
        ? { text: 'Cristal purifié', enabled: false, good: false }
        : { text: 'Purifier le cristal', enabled: true, good: true },
      action: () => purifyCrystal(key)
    });
  }

  // Obélisque des ruines
  const rl = LOCATIONS.ruins;
  const ruinState = { done: false };
  interactables.push({
    id: 'ruins_obelisk', kind: 'ruins', ref: ruinState,
    pos: new THREE.Vector3(rl.x, rl.h + 1.2, rl.z), radius: 4.6,
    getInfo: () => ruinState.done
      ? { text: 'Les runes murmurent encore…', enabled: false, good: false }
      : { text: 'Méditer devant l’obélisque', enabled: true, good: true },
    action: () => {
      if (ruinState.done) return;
      ruinState.done = true;
      player.stats.goodDeeds++;
      addXp(45); addHonor(8); addTransGauge(18); addUlt(10);
      spawnGlow(new THREE.Vector3(rl.x, rl.h + 2.2, rl.z), 0x8fe8ff, 6, 0.9);
      spawnShockwave(new THREE.Vector3(rl.x, rl.h, rl.z), 6, 0x8fe8ff, 0.6);
      audio.pulseGood();
      showBanner('RUINES DU SCEPTRE', 'SAGESSE ANCIENNE', 'La foudre répond à ceux qui écoutent', 'good', 2800);
    }
  });

  setupCompassDom();
}

// ---------------------------------------------------------------------------
// Projectiles, pickups, débris
// ---------------------------------------------------------------------------
function spawnEnemyProjectile(origin, target, speed = 15, dmg = 10, color = 0xff9a4a, owner = null) {
  const mat = new THREE.MeshBasicMaterial({ color });
  const mesh = new THREE.Mesh(PROJ_GEO, mat);
  mesh.position.copy(origin);
  scene.add(mesh);
  const spMat = new THREE.SpriteMaterial({ map: TEX.glow, color, transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending, depthWrite: false });
  const sp = new THREE.Sprite(spMat); sp.scale.setScalar(1.8); mesh.add(sp);
  const dir = new THREE.Vector3().subVectors(target, origin);
  if (dir.lengthSq() < 0.001) dir.set(0, 0, 1);
  dir.normalize();
  projectiles.push({ mesh, mat, spMat, pos: mesh.position, vel: dir.multiplyScalar(speed), dmg, life: 4.5, radius: 0.45, owner, dead: false });
  return projectiles[projectiles.length - 1];
}

function updateProjectiles(dt) {
  for (let i = projectiles.length - 1; i >= 0; i--) {
    const pr = projectiles[i];
    if (pr.dead) {
      scene.remove(pr.mesh); pr.mat.dispose(); pr.spMat.dispose();
      projectiles.splice(i, 1); continue;
    }
    pr.life -= dt;
    pr.pos.addScaledVector(pr.vel, dt);
    pr.mesh.rotation.x += dt * 5; pr.mesh.rotation.y += dt * 7;
    let kill = pr.life <= 0;
    const gy = groundAt(pr.pos.x, pr.pos.z);
    if (pr.pos.y <= gy + 0.12) { kill = true; spawnDust(pr.pos.x, gy, pr.pos.z, 4, 0.45); }
    if (!kill && !player.dead) {
      const cx = player.pos.x, cy = player.pos.y + 1.1, cz = player.pos.z;
      const d2 = (pr.pos.x - cx) ** 2 + (pr.pos.y - cy) ** 2 + (pr.pos.z - cz) ** 2;
      if (d2 < 1.0) {
        if (player.parryT > 0) {
          parrySuccess(pr.owner);
          spawnGlow(pr.pos, 0xffffff, 2.2, 0.25);
          kill = true;
        } else {
          damagePlayer(pr.dmg, pr.owner, { projectile: true });
          kill = true;
        }
      }
    }
    if (kill) {
      pr.dead = true;
      scene.remove(pr.mesh); pr.mat.dispose(); pr.spMat.dispose();
      projectiles.splice(i, 1);
    }
  }
}

function spawnPickup(kind, x, y, z, amount = 15) {
  const color = kind === 'health' ? 0xff6b7a : kind === 'energy' ? 0x6fe8ff : 0xffd27a;
  const mat = new THREE.MeshBasicMaterial({ color });
  const mesh = new THREE.Mesh(PICKUP_GEO, mat);
  mesh.position.set(x, Math.max(y, groundAt(x, z)) + 0.8, z);
  scene.add(mesh);
  const spMat = new THREE.SpriteMaterial({ map: TEX.glow, color, transparent: true, opacity: 0.8, blending: THREE.AdditiveBlending, depthWrite: false });
  const sp = new THREE.Sprite(spMat); sp.scale.setScalar(1.4); mesh.add(sp);
  pickups.push({
    kind, amount, mesh, mat, spMat, pos: mesh.position,
    vel: new THREE.Vector3(rand(-2.2, 2.2), 4.5 + Math.random() * 2, rand(-2.2, 2.2)),
    life: 22, age: 0, phase: Math.random() * 6, settled: false
  });
}

function updatePickups(dt) {
  const p = player;
  for (let i = pickups.length - 1; i >= 0; i--) {
    const pk = pickups[i];
    pk.age += dt; pk.life -= dt;
    if (pk.life <= 0) {
      scene.remove(pk.mesh); pk.mat.dispose(); pk.spMat.dispose(); pickups.splice(i, 1); continue;
    }
    const dx = p.pos.x - pk.pos.x, dy = (p.pos.y + 1.0) - pk.pos.y, dz = p.pos.z - pk.pos.z;
    const dist = Math.hypot(dx, dy, dz);
    if (!p.dead && dist < 5.5) {
      const pull = Math.min(1, dt * (8 + (5.5 - dist) * 4));
      pk.pos.x += dx * pull; pk.pos.y += dy * pull; pk.pos.z += dz * pull;
      pk.settled = false;
    } else if (!pk.settled) {
      pk.vel.y -= 15 * dt;
      pk.pos.addScaledVector(pk.vel, dt);
      const gy = groundAt(pk.pos.x, pk.pos.z) + 0.55;
      if (pk.pos.y <= gy) {
        pk.pos.y = gy;
        if (pk.vel.y < -1.2) { pk.vel.y *= -0.32; pk.vel.x *= 0.65; pk.vel.z *= 0.65; }
        else { pk.vel.set(0, 0, 0); pk.settled = true; }
      }
    } else {
      pk.pos.y = groundAt(pk.pos.x, pk.pos.z) + 0.55 + Math.sin(realTime * 2.4 + pk.phase) * 0.12;
    }
    pk.mesh.rotation.y += dt * 2.4;
    const s = 1 + Math.sin(realTime * 5 + pk.phase) * 0.12;
    pk.mesh.scale.setScalar(s);
    if (!p.dead && dist < 1.35) {
      let label = '';
      if (pk.kind === 'health') { p.hp = Math.min(p.maxHp, p.hp + pk.amount); label = `+${Math.round(pk.amount)} Vie`; }
      else if (pk.kind === 'energy') { p.energy = Math.min(p.maxEnergy, p.energy + pk.amount); label = `+${Math.round(pk.amount)} Foudre`; }
      else { addXp(pk.amount, { toast: false }); label = `+${Math.round(pk.amount)} PX`; }
      spawnFloatText(new THREE.Vector3(p.pos.x, p.pos.y + 2.35, p.pos.z), label, pk.kind === 'health' ? 'player' : 'electric');
      spawnGlow(pk.pos, pk.mat.color.getHex(), 1.8, 0.3);
      audio.pickup();
      scene.remove(pk.mesh); pk.mat.dispose(); pk.spMat.dispose(); pickups.splice(i, 1);
    }
  }
}

function damageBreakables(x, z, radius, dmg) {
  for (const b of world.breakables) {
    if (!b.alive) continue;
    const bp = b.group.position;
    const dx = bp.x - x, dz = bp.z - z;
    const dist = Math.hypot(dx, dz);
    if (dist > radius + b.radius) continue;
    b.hp -= dmg;
    b.moving = true;
    const inv = 1 / Math.max(0.25, dist);
    if (b.hp <= 0) {
      b.alive = false; b.brokenT = 0;
      b.vel.set(dx * inv * 4 + rand(-1.5, 1.5), 4.5 + Math.random() * 2.5, dz * inv * 4 + rand(-1.5, 1.5));
      b.angVel.set(rand(-7, 7), rand(-7, 7), rand(-7, 7));
      spawnDust(bp.x, bp.y, bp.z, 7, 0.8);
      spawnGlow(bp.clone(), 0xffd9a0, 1.6, 0.25);
      audio.punch(0.55);
      addUlt(0.8);
      if (Math.random() < 0.45) spawnPickup(Math.random() < 0.45 ? 'health' : 'energy', bp.x, bp.y, bp.z, Math.random() < 0.45 ? 12 : 16);
    } else {
      b.vel.x += dx * inv * 3.2; b.vel.z += dz * inv * 3.2; b.vel.y += 2.2;
      b.angVel.set(rand(-3, 3), rand(-3, 3), rand(-3, 3));
    }
  }
}

function updateBreakables(dt) {
  for (const b of world.breakables) {
    const bp = b.group.position;
    if (!b.alive) {
      if (b.brokenT < 1) {
        b.brokenT += dt;
        b.vel.y -= 22 * dt;
        bp.addScaledVector(b.vel, dt);
        b.group.rotation.x += b.angVel.x * dt; b.group.rotation.y += b.angVel.y * dt;
        const gy = groundAt(bp.x, bp.z);
        if (bp.y < gy + 0.2) { bp.y = gy + 0.2; b.vel.y *= -0.25; b.vel.x *= 0.7; b.vel.z *= 0.7; }
        b.group.scale.setScalar(Math.max(0.04, 1 - b.brokenT * 1.15));
        if (b.brokenT >= 0.9) { b.group.visible = false; b.brokenT = 2; }
      }
      continue;
    }
    if (!b.moving) continue;
    b.vel.y -= 20 * dt;
    bp.addScaledVector(b.vel, dt);
    b.group.rotation.x += b.angVel.x * dt; b.group.rotation.y += b.angVel.y * dt; b.group.rotation.z += b.angVel.z * dt;
    const gy = groundAt(bp.x, bp.z);
    const restOff = b.home.y - b.homeY;
    const floor = gy + restOff;
    if (bp.y <= floor) {
      bp.y = floor;
      if (b.vel.y < -1.6) { b.vel.y *= -0.26; b.angVel.multiplyScalar(0.55); }
      else { b.vel.y = 0; b.vel.x *= Math.max(0, 1 - 8 * dt); b.vel.z *= Math.max(0, 1 - 8 * dt); b.angVel.multiplyScalar(Math.max(0, 1 - 7 * dt)); }
      if (Math.abs(b.vel.x) + Math.abs(b.vel.z) + Math.abs(b.vel.y) < 0.06 && b.angVel.length() < 0.12) { b.moving = false; b.vel.set(0, 0, 0); b.angVel.set(0, 0, 0); }
    }
  }
}

// __GAMEPLAY_CHUNK_CONT__

function onResize() {
  const w = window.innerWidth, h = window.innerHeight;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, PIXEL_CAP));
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
}

function boot() {
  setupInput();
  setupJoystick();
  setupTitleUI();
  setWeather('clear', true);
  setPlayerSpawn();
  player.yaw = player.targetYaw = Math.atan2(SPAWN_TARGET.x - SPAWN.x, SPAWN_TARGET.z - SPAWN.z);
  setPlayerSpawn();
  syncPlayerVisual(0);
  updateEnvironment(0, 0);
  // initial camera snap
  syncCamera(0.016, true);
  renderer.render(scene, camera);
  window.addEventListener('resize', onResize);
  // hide loading
  const loading = ui.loading;
  if (loading) {
    loading.classList.add('fade');
    setTimeout(() => loading.classList.add('hidden'), 550);
  }
  setMode('title');
  if (!loopStarted) { loopStarted = true; lastFrame = performance.now(); requestAnimationFrame(frame); }
  window.__THOR_GAME__ = { player, world, setMode, startGame, env, cam, get mode() { return mode; } };
}

boot();
