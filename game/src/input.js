// Gobble Dash — Turkey Escape
// input.js — one job: keyboard + mouse state, with edge-triggered presses
// so a jump fires exactly once per key press or click.

export class Input {
  constructor(canvas) {
    this.canvas = canvas;
    this.keys = new Set();
    this.pressedKeys = new Set();
    this.mouse = { x: 0, y: 0, clicked: false, down: false };
    this.scale = 1;
    this.offsetX = 0;
    this.offsetY = 0;

    window.addEventListener('keydown', (event) => {
      if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(event.code)) {
        event.preventDefault();
      }
      if (!event.repeat) this.pressedKeys.add(event.code);
      this.keys.add(event.code);
    });
    window.addEventListener('keyup', (event) => {
      this.keys.delete(event.code);
    });
    window.addEventListener('blur', () => {
      this.keys.clear();
    });

    canvas.addEventListener('pointermove', (event) => {
      const point = this.toLogical(event);
      this.mouse.x = point.x;
      this.mouse.y = point.y;
    });
    canvas.addEventListener('pointerdown', (event) => {
      const point = this.toLogical(event);
      this.mouse.x = point.x;
      this.mouse.y = point.y;
      this.mouse.down = true;
      this.mouse.clicked = true;
    });
    window.addEventListener('pointerup', () => {
      this.mouse.down = false;
    });
  }

  // Convert a pointer event to logical canvas coordinates.
  toLogical(event) {
    const rect = this.canvas.getBoundingClientRect();
    return {
      x: (event.clientX - rect.left) / rect.width * this.canvas.width,
      y: (event.clientY - rect.top) / rect.height * this.canvas.height,
    };
  }

  down(...codes) {
    return codes.some((code) => this.keys.has(code));
  }

  pressed(...codes) {
    return codes.some((code) => this.pressedKeys.has(code));
  }

  jumpPressed() {
    return this.pressed('Space', 'ArrowUp', 'KeyW');
  }

  jumpHeld() {
    return this.down('Space', 'ArrowUp', 'KeyW');
  }

  hideHeld() {
    return this.down('ArrowDown', 'KeyS');
  }

  dashHeld() {
    return this.down('ArrowRight', 'KeyD');
  }

  backHeld() {
    return this.down('ArrowLeft', 'KeyA');
  }

  restartPressed() {
    return this.pressed('KeyR', 'Enter');
  }

  anyKeyPressed() {
    return this.pressedKeys.size > 0;
  }

  // Call at the end of each frame: a press lives for exactly one frame.
  endFrame() {
    this.pressedKeys.clear();
    this.mouse.clicked = false;
  }

  inside(rect) {
    return (
      this.mouse.x >= rect.x &&
      this.mouse.x <= rect.x + rect.w &&
      this.mouse.y >= rect.y &&
      this.mouse.y <= rect.y + rect.h
    );
  }

  clickedInside(rect) {
    return this.mouse.clicked && this.inside(rect);
  }
}
