// Keyboard and mouse for the gardener. Keys are tracked as held and as
// pressed-this-frame; the mouse reports canvas coordinates and a single
// click per press, which the main loop spends where it lands.

const held = new Set();
const tapped = new Set();
const mouse = { x: 0, y: 0, clickX: -1, clickY: -1, clicked: false };

function toCanvas(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (event.clientX - rect.left) * (canvas.width / rect.width),
    y: (event.clientY - rect.top) * (canvas.height / rect.height),
  };
}

export function attachInput(canvas) {
  window.addEventListener('keydown', (event) => {
    if (!held.has(event.code)) tapped.add(event.code);
    held.add(event.code);
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(event.code)) {
      event.preventDefault();
    }
  });
  window.addEventListener('keyup', (event) => held.delete(event.code));
  canvas.addEventListener('mousemove', (event) => {
    const p = toCanvas(canvas, event);
    mouse.x = p.x;
    mouse.y = p.y;
  });
  canvas.addEventListener('mousedown', (event) => {
    const p = toCanvas(canvas, event);
    mouse.x = p.x;
    mouse.y = p.y;
    mouse.clickX = p.x;
    mouse.clickY = p.y;
    mouse.clicked = true;
  });
}

export function isDown(code) {
  return held.has(code);
}

export function pressed(code) {
  return tapped.has(code);
}

export function getMouse() {
  return mouse;
}

export function endFrameInput() {
  tapped.clear();
  mouse.clicked = false;
}
