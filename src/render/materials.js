import * as THREE from 'three'
import { PITCH, TEAMS } from '../config.js'
import {
  bakePitchTextures,
  createGrassNormalMap,
  createConcreteTextures,
  createAsphaltTextures,
  createRustTextures,
  createLinePaintTextures,
  createBallTextures,
  createFabricTextures,
  createNetTexture,
  createAdBoardTexture,
  createContactShadowTexture,
  createAimChevronTexture,
  createSoftGlowTexture,
  createCrestTexture,
  createRingTexture,
  createConfettiTexture,
  createScreenNoiseTexture,
} from './textures.js'

/** Adds a physically-plausible back-lit translucency term to a PBR material. */
export function addBacklit(material, { color = '#ffb35e', strength = 0.35, sunDir, key = 'default' } = {}) {
  const uniforms = {
    uBackDir: { value: sunDir.clone().normalize() },
    uBackColor: { value: new THREE.Color(color) },
    uBackStrength: { value: strength },
  }
  material.userData.backlit = uniforms
  material.onBeforeCompile = (shader) => {
    shader.uniforms.uBackDir = uniforms.uBackDir
    shader.uniforms.uBackColor = uniforms.uBackColor
    shader.uniforms.uBackStrength = uniforms.uBackStrength
    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
        uniform vec3 uBackDir;
        uniform vec3 uBackColor;
        uniform float uBackStrength;`
      )
      .replace(
        '#include <opaque_fragment>',
        `
        {
          vec3 blV = normalize(vViewPosition);
          vec3 blL = normalize((viewMatrix * vec4(uBackDir, 0.0)).xyz);
          float blAim = pow(saturate(dot(-blL, blV)), 2.2);
          float blThin = 1.0 - abs(dot(normalize(normal), blV));
          outgoingLight += diffuseColor.rgb * uBackColor * uBackStrength * (0.15 + 0.85 * blAim) * (0.45 + 0.55 * blThin);
        }
        #include <opaque_fragment>`
      )
  }
  material.customProgramCacheKey = () => `rafale-backlit-${key}`
  return material
}

export function createMaterialLibrary(sky, renderer) {
  const aniso = Math.min(8, renderer.capabilities.getMaxAnisotropy?.() || 8)
  const setAniso = (t) => {
    if (t) {
      t.anisotropy = aniso
      t.needsUpdate = true
    }
    return t
  }

  /* ---------------- Textures ---------------- */
  const pitchTex = bakePitchTextures()
  setAniso(pitchTex.map)
  setAniso(pitchTex.roughnessMap)
  const grassNormal = createGrassNormalMap(512)
  grassNormal.repeat.set(34, 23)
  grassNormal.anisotropy = aniso

  const concrete = createConcreteTextures(1024)
  Object.values(concrete).forEach(setAniso)
  const asphalt = createAsphaltTextures(512)
  Object.values(asphalt).forEach(setAniso)
  const rust = createRustTextures(512)
  Object.values(rust).forEach(setAniso)
  const linePaint = createLinePaintTextures(512)
  Object.values(linePaint).forEach(setAniso)
  const ball = createBallTextures()
  Object.values(ball).forEach(setAniso)
  const netTex = createNetTexture()
  netTex.anisotropy = aniso

  const fabHome = createFabricTextures('home', TEAMS[0].primary, TEAMS[0].secondary, TEAMS[0].accent)
  const fabAway = createFabricTextures('away', TEAMS[1].primary, TEAMS[1].secondary, TEAMS[1].accent)
  const fabGkHome = createFabricTextures('gk', TEAMS[0].gk, TEAMS[0].gkSecondary, '#ffffff')
  const fabGkAway = createFabricTextures('gk', TEAMS[1].gk, TEAMS[1].gkSecondary, '#ffffff')
  const fabShortsHome = createFabricTextures('gk', TEAMS[0].secondary, '#24304a', TEAMS[0].primary)
  const fabShortsAway = createFabricTextures('gk', TEAMS[1].secondary, TEAMS[1].primary, TEAMS[1].accent)

  const repeatFabric = (fab, rx = 2.1, ry = 2.3) => {
    for (const key of ['map', 'normalMap', 'roughnessMap']) {
      const t = fab[key]
      if (t) {
        t.repeat.set(rx, ry)
        t.anisotropy = aniso
      }
    }
    return fab
  }
  repeatFabric(fabHome, 2.2, 2.4)
  repeatFabric(fabAway, 2.2, 2.4)
  repeatFabric(fabGkHome, 2.0, 2.2)
  repeatFabric(fabGkAway, 2.0, 2.2)
  repeatFabric(fabShortsHome, 2.6, 1.5)
  repeatFabric(fabShortsAway, 2.6, 1.5)

  const contactShadowMap = createContactShadowTexture()
  const aimMap = createAimChevronTexture()
  const glowMap = createSoftGlowTexture()
  const ringMap = createRingTexture()
  const confettiMap = createConfettiTexture()
  const screenNoise = createScreenNoiseTexture()

  /* ---------------- Pitch & ground ---------------- */
  const pitch = new THREE.MeshStandardMaterial({
    map: pitchTex.map,
    roughnessMap: pitchTex.roughnessMap,
    roughness: 1.0,
    metalness: 0.0,
    normalMap: grassNormal,
    normalScale: new THREE.Vector2(1.05, 1.05),
    envMapIntensity: 0.7,
  })

  const apron = new THREE.MeshStandardMaterial({
    map: asphalt.map,
    normalMap: asphalt.normalMap,
    normalScale: new THREE.Vector2(0.65, 0.65),
    roughnessMap: asphalt.roughnessMap,
    roughness: 1.0,
    metalness: 0.08,
    color: 0xb9c2cd,
    envMapIntensity: 1.15,
  })
  for (const key of ['map', 'normalMap', 'roughnessMap']) {
    const t = apron[key]
    t.repeat.set(20, 20)
    t.anisotropy = aniso
  }

  const concreteMat = new THREE.MeshStandardMaterial({
    map: concrete.map,
    normalMap: concrete.normalMap,
    normalScale: new THREE.Vector2(1.15, 1.15),
    roughnessMap: concrete.roughnessMap,
    roughness: 1.0,
    metalness: 0.0,
    vertexColors: true,
    envMapIntensity: 0.72,
  })

  const concretePlain = new THREE.MeshStandardMaterial({
    map: concrete.map,
    normalMap: concrete.normalMap,
    normalScale: new THREE.Vector2(0.85, 0.85),
    roughnessMap: concrete.roughnessMap,
    roughness: 1.0,
    metalness: 0.0,
    color: 0xb4b0a7,
    envMapIntensity: 0.72,
  })

  const rustMat = new THREE.MeshStandardMaterial({
    map: rust.map,
    normalMap: rust.normalMap,
    normalScale: new THREE.Vector2(0.95, 0.95),
    roughnessMap: rust.roughnessMap,
    roughness: 1.0,
    metalness: 0.42,
    envMapIntensity: 1.0,
  })
  for (const key of ['map', 'normalMap', 'roughnessMap']) rust[key].repeat.set(2, 2)

  const roofMetal = new THREE.MeshStandardMaterial({
    map: rust.map,
    normalMap: rust.normalMap,
    normalScale: new THREE.Vector2(0.8, 0.8),
    roughnessMap: rust.roughnessMap,
    roughness: 0.95,
    metalness: 0.55,
    color: 0x8b98a6,
    envMapIntensity: 1.2,
    side: THREE.DoubleSide,
  })
  for (const key of ['map', 'normalMap', 'roughnessMap']) {
    const t = roofMetal[key]
    t.repeat.set(5, 2)
  }

  const lineBase = {
    map: linePaint.map,
    alphaTest: 0.42,
    roughnessMap: linePaint.roughnessMap,
    normalMap: linePaint.normalMap,
    normalScale: new THREE.Vector2(0.9, 0.9),
    roughness: 1.0,
    metalness: 0.0,
    color: 0xfff9ea,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2,
    side: THREE.DoubleSide,
  }

  /* ---------------- Goals & nets ---------------- */
  const goalFrame = rustMat // alias, clearer naming in world code
  const netMat = new THREE.MeshStandardMaterial({
    map: netTex,
    transparent: false,
    alphaTest: 0.32,
    side: THREE.DoubleSide,
    roughness: 0.94,
    metalness: 0.0,
    vertexColors: true,
    color: 0xe3dcc7,
    envMapIntensity: 0.5,
  })

  /* ---------------- Ball ---------------- */
  const ballMat = new THREE.MeshPhysicalMaterial({
    map: ball.map,
    normalMap: ball.normalMap,
    normalScale: new THREE.Vector2(1.25, 1.25),
    roughnessMap: ball.roughnessMap,
    aoMap: ball.aoMap,
    aoMapIntensity: 0.85,
    roughness: 1.0,
    metalness: 0.0,
    clearcoat: 0.34,
    clearcoatRoughness: 0.38,
    envMapIntensity: 1.25,
  })
  // The seam crevices and polished panels respond to the sky reflections; the
  // leather also catches the low sun on its rim.
  addBacklit(ballMat, { color: '#ffb266', strength: 0.04, sunDir: sky.sunDir, key: 'ball' })

  /* ---------------- Kits ---------------- */
  const makeJersey = (fab, team, key, optional = {}) => {
    const mat = new THREE.MeshPhysicalMaterial({
      map: fab.map,
      normalMap: fab.normalMap,
      normalScale: new THREE.Vector2(0.85, 0.85),
      roughnessMap: fab.roughnessMap,
      roughness: 1.0,
      metalness: 0.0,
      sheen: 0.65,
      sheenRoughness: 0.72,
      sheenColor: new THREE.Color(optional.sheen || team.accent),
      envMapIntensity: 0.85,
    })
    addBacklit(mat, { color: optional.backColor || '#ffc174', strength: optional.strength ?? 0.3, sunDir: sky.sunDir, key: `jersey-${key}` })
    return mat
  }
  const jerseyHome = makeJersey(fabHome, TEAMS[0], 'home', { sheen: '#ffe4aa', strength: 0.34 })
  const jerseyAway = makeJersey(fabAway, TEAMS[1], 'away', { sheen: '#e8fffb', strength: 0.34 })
  const jerseyGkHome = makeJersey(fabGkHome, TEAMS[0], 'gk-home', { sheen: '#f8ffd0', strength: 0.28 })
  const jerseyGkAway = makeJersey(fabGkAway, TEAMS[1], 'gk-away', { sheen: '#ffd9c8', strength: 0.28 })

  const makeShorts = (fab, team, key) => {
    const mat = new THREE.MeshPhysicalMaterial({
      map: fab.map,
      normalMap: fab.normalMap,
      normalScale: new THREE.Vector2(0.8, 0.8),
      roughnessMap: fab.roughnessMap,
      roughness: 1.0,
      sheen: 0.45,
      sheenRoughness: 0.8,
      sheenColor: new THREE.Color(team.accent),
      envMapIntensity: 0.75,
    })
    addBacklit(mat, { color: '#ffc174', strength: 0.16, sunDir: sky.sunDir, key: `shorts-${key}` })
    return mat
  }
  const shortsHome = makeShorts(fabShortsHome, TEAMS[0], 'home')
  const shortsAway = makeShorts(fabShortsAway, TEAMS[1], 'away')
  const shortsGkHome = makeShorts(fabGkHome, TEAMS[0], 'gk-home')
  const shortsGkAway = makeShorts(fabGkAway, TEAMS[1], 'gk-away')

  // Socks: reuse the knit normal map without the jersey print.
  const sockMatHome = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(TEAMS[0].primary).multiplyScalar(0.92),
    normalMap: fabHome.normalMap,
    normalScale: new THREE.Vector2(0.7, 0.7),
    roughness: 0.86,
    metalness: 0.0,
    sheen: 0.5,
    sheenColor: new THREE.Color('#ffd592'),
    envMapIntensity: 0.7,
  })
  const sockMatAway = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(TEAMS[1].primary).multiplyScalar(0.95),
    normalMap: fabAway.normalMap,
    normalScale: new THREE.Vector2(0.7, 0.7),
    roughness: 0.86,
    metalness: 0.0,
    sheen: 0.5,
    sheenColor: new THREE.Color('#d8fffb'),
    envMapIntensity: 0.7,
  })
  const sockMatGkHome = sockMatHome.clone()
  sockMatGkHome.color = new THREE.Color(TEAMS[0].gk)
  const sockMatGkAway = sockMatAway.clone()
  sockMatGkAway.color = new THREE.Color(TEAMS[1].gk)

  const SKIN = [
    { color: '#f4c9a4', rough: 0.58, sss: '#c2542f' },
    { color: '#e8b088', rough: 0.58, sss: '#b84a2b' },
    { color: '#cf9366', rough: 0.56, sss: '#a53f25' },
    { color: '#a76b43', rough: 0.55, sss: '#84301f' },
    { color: '#7a4a2d', rough: 0.52, sss: '#622114' },
    { color: '#55321f', rough: 0.5, sss: '#48170e' },
  ].map((s, idx) => {
    const m = new THREE.MeshPhysicalMaterial({
      color: s.color,
      roughness: s.rough,
      metalness: 0.0,
      sheen: 0.35,
      sheenRoughness: 0.6,
      sheenColor: new THREE.Color(s.sss),
      envMapIntensity: 0.75,
    })
    // Subtle warm subsurface-like translucency at grazing back-light, strongest on ears.
    addBacklit(m, { color: '#ff7a45', strength: 0.1, sunDir: sky.sunDir, key: `skin-${idx}` })
    return m
  })

  // Dedicated ear material: visibly translucent in backlight.
  const earMats = SKIN.map((base, idx) => {
    const s = [
      '#f0a780', '#e08f6c', '#c97852', '#9f532f', '#723f24', '#4a2818',
    ][idx]
    const m = new THREE.MeshPhysicalMaterial({
      color: s,
      roughness: 0.48,
      metalness: 0.0,
      sheen: 0.8,
      sheenRoughness: 0.5,
      sheenColor: new THREE.Color('#ff8a5c'),
      envMapIntensity: 0.8,
    })
    addBacklit(m, { color: '#ff7b45', strength: 0.85, sunDir: sky.sunDir, key: `ears-${idx}` })
    return m
  })

  const hairMats = [
    { color: '#17120f', rough: 0.52 },
    { color: '#2b1c13', rough: 0.5 },
    { color: '#56351f', rough: 0.5 },
    { color: '#c9a15c', rough: 0.46 },
    { color: '#0d0d10', rough: 0.44 },
    { color: '#5c3a24', rough: 0.5 },
  ].map(
    (h) =>
      new THREE.MeshPhysicalMaterial({
        color: h.color,
        roughness: h.rough,
        metalness: 0.0,
        sheen: 0.3,
        sheenRoughness: 0.4,
        sheenColor: new THREE.Color('#d9a66a'),
        envMapIntensity: 0.65,
      })
  )

  // Boots: glossy polished toe / studs, matte knit collar.
  const bootMain = new THREE.MeshPhysicalMaterial({
    color: 0x12151c,
    roughness: 0.42,
    metalness: 0.08,
    clearcoat: 0.5,
    clearcoatRoughness: 0.28,
    normalMap: concrete.normalMap, // placeholder replaced by fabric normal for micro knit
    normalScale: new THREE.Vector2(0.2, 0.2),
    envMapIntensity: 1.1,
  })
  bootMain.normalMap = fabHome.normalMap
  const bootAccentHome = new THREE.MeshPhysicalMaterial({
    color: 0xf7a51f,
    roughness: 0.28,
    metalness: 0.35,
    clearcoat: 0.65,
    clearcoatRoughness: 0.2,
    envMapIntensity: 1.5,
  })
  const bootAccentAway = new THREE.MeshPhysicalMaterial({
    color: 0x18c4c0,
    roughness: 0.28,
    metalness: 0.35,
    clearcoat: 0.65,
    clearcoatRoughness: 0.2,
    envMapIntensity: 1.5,
  })
  const bootAccentGk = new THREE.MeshPhysicalMaterial({
    color: 0xe8ff48,
    roughness: 0.3,
    metalness: 0.3,
    clearcoat: 0.6,
    clearcoatRoughness: 0.22,
    envMapIntensity: 1.4,
  })
  const bootSole = new THREE.MeshStandardMaterial({ color: 0x0c0d10, roughness: 0.34, metalness: 0.5, envMapIntensity: 1.2 })

  const gloveMat = new THREE.MeshPhysicalMaterial({
    color: 0xf2f0e8,
    roughness: 0.72,
    sheen: 0.5,
    sheenColor: new THREE.Color('#ffe2b0'),
    normalMap: fabHome.normalMap,
    normalScale: new THREE.Vector2(0.6, 0.6),
    envMapIntensity: 0.7,
  })

  const nameMatCache = new Map()
  const getCrestMat = (team) => {
    const key = `crest-${team.id}`
    if (!nameMatCache.has(key)) {
      nameMatCache.set(
        key,
        new THREE.MeshStandardMaterial({
          map: createCrestTexture(team),
          transparent: true,
          alphaTest: 0.15,
          roughness: 0.7,
          metalness: 0.0,
          polygonOffset: true,
          polygonOffsetFactor: -2,
          polygonOffsetUnits: -2,
        })
      )
    }
    return nameMatCache.get(key)
  }

  /* ---------------- Stadium props ---------------- */
  const adBoards = [
    createAdBoardTexture({ bg: '#0e1b2f', fg: '#fff0d2', accent: '#f5a623', label: 'RAFALE 360', sub: 'LE DERBY DU SOIR', align: 'left' }),
    createAdBoardTexture({ bg: '#f0a11c', fg: '#131b2f', accent: '#131b2f', label: 'AMBRE FC', sub: 'FIERTÉ DE L’OUEST', align: 'right' }),
    createAdBoardTexture({ bg: '#0c2f38', fg: '#f6f0df', accent: '#19b8b6', label: 'MARÉE FC', sub: 'LE RESSAC MONTE', align: 'left' }),
    createAdBoardTexture({ bg: '#11151f', fg: '#f8eedb', accent: '#ff5f45', label: 'NUIT DE MATCH', sub: 'EN DIRECT · 18:42', align: 'right' }),
    createAdBoardTexture({ bg: '#efe6d5', fg: '#101827', accent: '#f5a623', label: 'STADE 360', sub: 'TOUT LE TERRAIN VOUS REGARDE', align: 'left' }),
  ].map((tex) => {
    tex.anisotropy = aniso
    return new THREE.MeshStandardMaterial({
      map: tex,
      roughness: 0.42,
      metalness: 0.15,
      envMapIntensity: 1.0,
      emissive: 0xffffff,
      emissiveMap: tex,
      emissiveIntensity: 0.12,
    })
  })

  const glass = new THREE.MeshPhysicalMaterial({
    color: 0xb9dbe8,
    transparent: true,
    opacity: 0.28,
    roughness: 0.06,
    metalness: 0.0,
    clearcoat: 1.0,
    clearcoatRoughness: 0.05,
    envMapIntensity: 2.4,
    side: THREE.DoubleSide,
    depthWrite: false,
    normalMap: fabGkHome.normalMap,
    normalScale: new THREE.Vector2(0.08, 0.08),
  })

  const seatMats = [
    new THREE.MeshStandardMaterial({ color: 0x1d2638, roughness: 0.58, metalness: 0.1, envMapIntensity: 0.8 }),
    new THREE.MeshStandardMaterial({ color: 0xd28a1c, roughness: 0.6, metalness: 0.1, envMapIntensity: 0.8 }),
    new THREE.MeshStandardMaterial({ color: 0x118a8b, roughness: 0.6, metalness: 0.1, envMapIntensity: 0.8 }),
    new THREE.MeshStandardMaterial({ color: 0xd6d0c2, roughness: 0.65, metalness: 0.05, envMapIntensity: 0.76 }),
  ]

  const shadowBlob = new THREE.MeshBasicMaterial({
    map: contactShadowMap,
    color: 0x000000,
    transparent: true,
    opacity: 0.86,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -3,
    polygonOffsetUnits: -3,
  })

  const bench = {
    darkMetal: new THREE.MeshStandardMaterial({ color: 0x11161e, roughness: 0.42, metalness: 0.65, envMapIntensity: 1.1 }),
    rubber: new THREE.MeshStandardMaterial({ color: 0x0a0c10, roughness: 0.85, metalness: 0.05 }),
    seat: new THREE.MeshStandardMaterial({ color: 0x1a2130, roughness: 0.62, metalness: 0.05, envMapIntensity: 0.7 }),
    glass,
  }

  const flagMats = [
    new THREE.MeshStandardMaterial({ color: 0xf5a623, roughness: 0.78, side: THREE.DoubleSide }),
    new THREE.MeshStandardMaterial({ color: 0x17b5b2, roughness: 0.78, side: THREE.DoubleSide }),
    new THREE.MeshStandardMaterial({ color: 0xf2ead8, roughness: 0.78, side: THREE.DoubleSide }),
  ]

  return {
    aniso,
    setAniso,
    textures: { pitchTex, grassNormal, concrete, asphalt, rust, linePaint, ball, contactShadowMap, aimMap, glowMap, ringMap, confettiMap, screenNoise, netTex, adBoards, fabHome, fabAway },
    pitch,
    apron,
    concreteMat,
    concretePlain,
    rustMat,
    goalFrame,
    roofMetal,
    lineBase,
    netMat,
    ballMat,
    jerseys: {
      home: jerseyHome,
      away: jerseyAway,
      gkHome: jerseyGkHome,
      gkAway: jerseyGkAway,
    },
    shorts: { home: shortsHome, away: shortsAway, gkHome: shortsGkHome, gkAway: shortsGkAway },
    socks: { home: sockMatHome, away: sockMatAway, gkHome: sockMatGkHome, gkAway: sockMatGkAway },
    skin: SKIN,
    earMats,
    hair: hairMats,
    boots: { main: bootMain, home: bootAccentHome, away: bootAccentAway, gk: bootAccentGk, sole: bootSole },
    glove: gloveMat,
    getCrestMat,
    adBoards,
    glass,
    seatMats,
    shadowBlob,
    bench,
    flagMats,
  }
}
