/**
 * Keyboard + mouse + touch input.
 *
 * Touch buttons emit virtual key codes (Space / KeyF / KeyC / ShiftLeft) so the
 * match simulation only ever has to look at one control vocabulary.
 */
const PREVENT_DEFAULT = new Set([
  'Space',
  'ArrowUp',
  'ArrowDown',
  'ArrowLeft',
  'ArrowRight',
  'Tab',
])

const TOUCH_KEYS = {
  shoot: 'Space',
  pass: 'KeyF',
  feint: 'KeyC',
  sprint: 'ShiftLeft',
}

export class Input {
  constructor(canvas) {
    this.canvas = canvas
    this.enabled = false
    this.pointerLocked = false
    this.onLockChange = null

    this.keys = new Set()
    this.pressed = new Set()
    this.released = new Set()

    this.mouse = [false, false, false]
    this.mousePressed = [false, false, false]
    this.mouseReleased = [false, false, false]

    this.look = { dx: 0, dy: 0, wheel: 0 }
    this.dragging = false
    this._lastPointer = { x: 0, y: 0 }
    this.touchAxes = { x: 0, y: 0 }
    this.hasTouch = false
    this._touchLookId = -1
    this._touchLook = { x: 0, y: 0 }

    this._onKeyDown = (e) => {
      if (!this.enabled) return
      if (PREVENT_DEFAULT.has(e.code)) e.preventDefault()
      if (e.repeat) return
      this.keys.add(e.code)
      this.pressed.add(e.code)
    }
    this._onKeyUp = (e) => {
      if (this.keys.has(e.code)) {
        this.keys.delete(e.code)
        if (this.enabled) this.released.add(e.code)
      }
    }
    this._onBlur = () => this._releaseAll()
    this._onMouseMove = (e) => {
      if (!this.enabled) return
      if (this.pointerLocked) {
        this.look.dx += e.movementX || 0
        this.look.dy += e.movementY || 0
      } else if (this.dragging) {
        const dx = e.clientX - this._lastPointer.x
        const dy = e.clientY - this._lastPointer.y
        this._lastPointer.x = e.clientX
        this._lastPointer.y = e.clientY
        this.look.dx += dx * 1.25
        this.look.dy += dy * 1.25
      }
    }
    this._onMouseDown = (e) => {
      if (!this.enabled) return
      if (e.target !== this.canvas) return
      if (this.pointerLocked) {
        if (e.button >= 0 && e.button <= 2 && !this.mouse[e.button]) {
          this.mouse[e.button] = true
          this.mousePressed[e.button] = true
        }
        e.preventDefault()
      } else if (e.button === 0) {
        this.dragging = true
        this._lastPointer.x = e.clientX
        this._lastPointer.y = e.clientY
        e.preventDefault()
      }
    }
    this._onMouseUp = (e) => {
      if (e.button === 0) this.dragging = false
      if (e.button >= 0 && e.button <= 2 && this.mouse[e.button]) {
        this.mouse[e.button] = false
        if (this.enabled) this.mouseReleased[e.button] = true
      }
    }
    this._onWheel = (e) => {
      if (!this.enabled) return
      if (e.target !== this.canvas && !this.pointerLocked) return
      e.preventDefault()
      this.look.wheel += e.deltaY
    }
    this._onContextMenu = (e) => e.preventDefault()
    this._onLockChange = () => {
      const locked = document.pointerLockElement === this.canvas
      if (locked === this.pointerLocked) return
      this.pointerLocked = locked
      if (!locked) {
        this.mouse[0] = this.mouse[1] = this.mouse[2] = false
        this.dragging = false
      }
      this.onLockChange?.(locked)
    }

    window.addEventListener('keydown', this._onKeyDown)
    window.addEventListener('keyup', this._onKeyUp)
    window.addEventListener('blur', this._onBlur)
    document.addEventListener('mousemove', this._onMouseMove)
    document.addEventListener('mousedown', this._onMouseDown)
    document.addEventListener('mouseup', this._onMouseUp)
    document.addEventListener('pointerlockchange', this._onLockChange)
    canvas.addEventListener('wheel', this._onWheel, { passive: false })
    canvas.addEventListener('contextmenu', this._onContextMenu)

    this._onTouchStart = (e) => {
      if (!this.enabled) return
      for (const t of e.changedTouches) {
        if (this._touchLookId === -1) {
          this._touchLookId = t.identifier
          this._touchLook.x = t.clientX
          this._touchLook.y = t.clientY
        }
      }
    }
    this._onTouchMove = (e) => {
      if (!this.enabled || this._touchLookId === -1) return
      for (const t of e.changedTouches) {
        if (t.identifier === this._touchLookId) {
          this.look.dx += (t.clientX - this._touchLook.x) * 1.5
          this.look.dy += (t.clientY - this._touchLook.y) * 1.2
          this._touchLook.x = t.clientX
          this._touchLook.y = t.clientY
        }
      }
    }
    this._onTouchEnd = (e) => {
      for (const t of e.changedTouches) {
        if (t.identifier === this._touchLookId) this._touchLookId = -1
      }
    }
    canvas.addEventListener('touchstart', this._onTouchStart, { passive: true })
    canvas.addEventListener('touchmove', this._onTouchMove, { passive: true })
    canvas.addEventListener('touchend', this._onTouchEnd, { passive: true })
    canvas.addEventListener('touchcancel', this._onTouchEnd, { passive: true })
  }

  /** Called when entering / leaving gameplay. */
  setEnabled(on) {
    this.enabled = on
    if (!on) this._releaseAll()
    else this.clearTransient()
  }

  clearTransient() {
    this.pressed.clear()
    this.released.clear()
    this.mousePressed = [false, false, false]
    this.mouseReleased = [false, false, false]
    this.look.dx = 0
    this.look.dy = 0
    this.look.wheel = 0
  }

  _releaseAll() {
    this.keys.clear()
    this.mouse = [false, false, false]
    this.dragging = false
    this.touchAxes.x = 0
    this.touchAxes.y = 0
    this.mousePressed = [false, false, false]
    this.mouseReleased = [false, false, false]
  }

  requestLock() {
    if (this.hasTouch) return
    try {
      const p = this.canvas.requestPointerLock?.()
      if (p && typeof p.catch === 'function') p.catch(() => {})
    } catch {
      /* pointer lock unavailable: drag-look fallback takes over */
    }
  }

  exitLock() {
    if (document.pointerLockElement === this.canvas) document.exitPointerLock?.()
  }

  isDown(code) {
    return this.keys.has(code)
  }

  wasPressed(code) {
    return this.pressed.has(code)
  }

  wasReleased(code) {
    return this.released.has(code)
  }

  isMouseDown(btn) {
    return this.pointerLocked && this.mouse[btn] === true
  }

  mouseWasPressed(btn) {
    return this.pointerLocked && this.mousePressed[btn] === true
  }

  mouseWasReleased(btn) {
    return this.pointerLocked && this.mouseReleased[btn] === true
  }

  /** Returns accumulated look deltas since the previous call. */
  consumeLook() {
    const out = { dx: this.look.dx, dy: this.look.dy, wheel: this.look.wheel }
    this.look.dx = 0
    this.look.dy = 0
    this.look.wheel = 0
    return out
  }

  /** Called once at the end of every frame. */
  endFrame() {
    this.pressed.clear()
    this.released.clear()
    this.mousePressed = [false, false, false]
    this.mouseReleased = [false, false, false]
  }

  /** Wires the on-screen touch controls. */
  bindTouch({ stick, knob, buttons }) {
    if (!stick || !buttons) return
    const codeByPointer = new Map()
    let stickId = -1
    const radius = 46

    const setKnob = (x, y) => {
      if (knob) knob.style.transform = `translate(${x}px, ${y}px)`
    }
    stick.addEventListener('pointerdown', (e) => {
      if (stickId !== -1) return
      stickId = e.pointerId
      stick.setPointerCapture?.(e.pointerId)
      this.hasTouch = true
      e.preventDefault()
    })
    stick.addEventListener('pointermove', (e) => {
      if (e.pointerId !== stickId) return
      const r = stick.getBoundingClientRect()
      let dx = e.clientX - (r.left + r.width / 2)
      let dy = e.clientY - (r.top + r.height / 2)
      const d = Math.hypot(dx, dy)
      if (d > radius) {
        dx = (dx / d) * radius
        dy = (dy / d) * radius
      }
      setKnob(dx, dy)
      this.touchAxes.x = dx / radius
      this.touchAxes.y = -dy / radius
    })
    const endStick = (e) => {
      if (e.pointerId !== stickId) return
      stickId = -1
      this.touchAxes.x = 0
      this.touchAxes.y = 0
      setKnob(0, 0)
    }
    stick.addEventListener('pointerup', endStick)
    stick.addEventListener('pointercancel', endStick)

    for (const btn of buttons) {
      const action = btn.dataset.touch
      const code = TOUCH_KEYS[action]
      if (!code) continue
      btn.addEventListener('pointerdown', (e) => {
        e.preventDefault()
        this.hasTouch = true
        this.pressed.add(code)
        this.keys.add(code)
        codeByPointer.set(e.pointerId, code)
        btn.classList.add('is-down')
        btn.setPointerCapture?.(e.pointerId)
      })
      const release = (e) => {
        if (!codeByPointer.has(e.pointerId)) return
        codeByPointer.delete(e.pointerId)
        btn.classList.remove('is-down')
        // keep the key held if another finger still presses the same action
        if (![...codeByPointer.values()].includes(code)) {
          this.keys.delete(code)
          this.released.add(code)
        }
      }
      btn.addEventListener('pointerup', release)
      btn.addEventListener('pointercancel', release)
    }
  }
}
