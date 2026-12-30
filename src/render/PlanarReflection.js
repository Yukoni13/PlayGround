import * as THREE from 'three'

/**
 * True planar reflection: the scene is rendered a second time from a camera
 * mirrored underneath the wet pitch plane, clipped to everything above the
 * water surface. The puddle shader projects that image back with ripples.
 */
export class PlanarReflection {
  constructor(renderer, { height = 0.032, resolutionScale = 0.55, maxWidth = 1024, hidden = [] } = {}) {
    this.renderer = renderer
    this.height = height
    this.resolutionScale = resolutionScale
    this.maxWidth = maxWidth
    this.hidden = hidden
    this.virtualCamera = new THREE.PerspectiveCamera()
    this.virtualCamera.layers.set(0)
    this.textureMatrix = new THREE.Matrix4()
    this.clipPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), -height + 0.002)
    this.biasMatrix = new THREE.Matrix4().set(
      0.5, 0, 0, 0.5,
      0, 0.5, 0, 0.5,
      0, 0, 0.5, 0.5,
      0, 0, 0, 1
    )
    this.target = new THREE.WebGLRenderTarget(512, 288, {
      type: THREE.HalfFloatType,
      minFilter: THREE.LinearFilter,
      magFilter: THREE.LinearFilter,
      depthBuffer: true,
      stencilBuffer: false,
      generateMipmaps: false,
    })
    this.target.texture.name = 'PlanarReflection'
    this._v = new THREE.Vector3()
    this._look = new THREE.Vector3()
    this._up = new THREE.Vector3()
    this._fwd = new THREE.Vector3()
    this._camPos = new THREE.Vector3()
    this._quat = new THREE.Quaternion()
    this._size = new THREE.Vector2()
  }

  setSize(width, height) {
    const w = Math.max(256, Math.min(this.maxWidth, Math.round(width * this.resolutionScale)))
    const h = Math.max(144, Math.round((w * height) / width))
    this.target.setSize(w, h)
  }

  update(scene, camera) {
    const renderer = this.renderer
    const rendererSize = renderer.getDrawingBufferSize(this._size)
    const tw = this.target.width
    const th = this.target.height
    if (tw === 0 || th === 0) return

    camera.updateMatrixWorld()
    this._camPos.setFromMatrixPosition(camera.matrixWorld)
    this._quat.setFromRotationMatrix(camera.matrixWorld)
    this._fwd.set(0, 0, -1).applyQuaternion(this._quat)
    this._up.set(0, 1, 0).applyQuaternion(this._quat)

    const h = this.height
    // Mirror camera position and forward/up directions across y = h.
    this.virtualCamera.position.set(this._camPos.x, 2 * h - this._camPos.y, this._camPos.z)
    this._look.set(this._camPos.x + this._fwd.x, 2 * h - (this._camPos.y + this._fwd.y), this._camPos.z + this._fwd.z)
    this.virtualCamera.up.set(this._up.x, -this._up.y, this._up.z)
    this.virtualCamera.lookAt(this._look)
    this.virtualCamera.near = camera.near
    this.virtualCamera.far = camera.far
    this.virtualCamera.projectionMatrix.copy(camera.projectionMatrix)
    this.virtualCamera.projectionMatrixInverse.copy(camera.projectionMatrixInverse)
    this.virtualCamera.updateMatrixWorld()
    this.virtualCamera.matrixWorldInverse.copy(this.virtualCamera.matrixWorld).invert()

    this.textureMatrix
      .copy(this.biasMatrix)
      .multiply(this.virtualCamera.projectionMatrix)
      .multiply(this.virtualCamera.matrixWorldInverse)

    const prevTarget = renderer.getRenderTarget()
    const prevClipping = renderer.clippingPlanes
    const prevShadowAuto = renderer.shadowMap.autoUpdate
    const prevXr = renderer.xr.enabled
    const prevAutoClear = renderer.autoClear

    for (const obj of this.hidden) if (obj) obj.visible = false

    renderer.xr.enabled = false
    renderer.shadowMap.autoUpdate = false
    renderer.clippingPlanes = [this.clipPlane]
    renderer.autoClear = true
    renderer.setRenderTarget(this.target)
    renderer.clear()
    renderer.render(scene, this.virtualCamera)

    renderer.setRenderTarget(prevTarget)
    renderer.clippingPlanes = prevClipping
    renderer.shadowMap.autoUpdate = prevShadowAuto
    renderer.xr.enabled = prevXr
    renderer.autoClear = prevAutoClear

    for (const obj of this.hidden) if (obj) obj.visible = true
    void rendererSize
  }
}
