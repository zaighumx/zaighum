// Wind circle — a faithful port of the Codrops 3D text circle demo
// (davidfaure/3d-text-circle-animation-codrops, MIT) with Zaighum's own words.
// Same ingredients as the demo: Three.js + three-msdf-text-utils, the demo's
// Neuton MSDF font atlas, the demo's shaders and its circle trigonometry.
// Adapted only where the demo's full-screen setup doesn't fit a homepage band:
// the canvas lives in the band (not full-screen), it auto-rotates instead of
// scrolling, drag spins it instead of the wheel, and the ink colour follows
// the site's light/dark theme.
import * as THREE from 'three';
import { MSDFTextGeometry, uniforms } from 'three-msdf-text-utils';

// His words — repeated twice, exactly as the demo's data.js repeats its list.
const WORDS = ['Banking', 'Operations', 'Counter Service', 'Customer Service', 'Phone Banking', 'Administration', 'Credit Analyst', 'Karachi', 'BSBA', 'Finance'];
const DATA = [...WORDS, ...WORDS];

const CIRCLE_SPEED = 0.0007; // demo value
const AMPLITUDE = 0.004;     // demo value
const SCALE = 0.008;         // demo value

// Demo's text-vertex.glsl, verbatim.
const VERT = `// Attribute
attribute vec2 layoutUv;

attribute float lineIndex;

attribute float lineLettersTotal;
attribute float lineLetterIndex;

attribute float lineWordsTotal;
attribute float lineWordIndex;

attribute float wordIndex;

attribute float letterIndex;

// Varyings
varying vec2 vUv;
varying vec2 vLayoutUv;
varying vec3 vViewPosition;
varying vec3 vNormal;

varying float vLineIndex;

varying float vLineLettersTotal;
varying float vLineLetterIndex;

varying float vLineWordsTotal;
varying float vLineWordIndex;

varying float vWordIndex;

varying float vLetterIndex;

uniform float uSpeed;
uniform float uAmplitude;

mat4 rotationMatrix(vec3 axis, float angle) {
    axis = normalize(axis);
    float s = sin(angle);
    float c = cos(angle);
    float oc = 1.0 - c;
    
    return mat4(oc * axis.x * axis.x + c,           oc * axis.x * axis.y - axis.z * s,  oc * axis.z * axis.x + axis.y * s,  0.0,
                oc * axis.x * axis.y + axis.z * s,  oc * axis.y * axis.y + c,           oc * axis.y * axis.z - axis.x * s,  0.0,
                oc * axis.z * axis.x - axis.y * s,  oc * axis.y * axis.z + axis.x * s,  oc * axis.z * axis.z + c,           0.0,
                0.0,                                0.0,                                0.0,                                1.0);
}

vec3 rotate(vec3 v, vec3 axis, float angle) {
\tmat4 m = rotationMatrix(axis, angle);
\treturn (m * vec4(v, 1.0)).xyz;
}

void main() {

    // Varyings
    vUv = uv;
    vLayoutUv = layoutUv;
    vNormal = normal;

    vLineIndex = lineIndex;

    vLineLettersTotal = lineLettersTotal;
    vLineLetterIndex = lineLetterIndex;

    vLineWordsTotal = lineWordsTotal;
    vLineWordIndex = lineWordIndex;

    vWordIndex = wordIndex;

    vLetterIndex = letterIndex;

    vec3 newPosition = position;

    newPosition = rotate(newPosition, vec3(0.0, 0.0, 1.0), uSpeed * position.x * uAmplitude);
    
    vec4 mvPosition = vec4(newPosition, 1.0);
    // Output
    mvPosition = modelViewMatrix * mvPosition;
    gl_Position = projectionMatrix * mvPosition;

    vViewPosition = -mvPosition.xyz;
}`;

// Demo's text-fragment.glsl, verbatim.
const FRAG = `// Varyings
varying vec2 vUv;

// Uniforms: Common
uniform float uOpacity;
uniform float uThreshold;
uniform float uAlphaTest;
uniform vec3 uColor;
uniform vec3 uColorBlack;
uniform sampler2D uMap;

// Uniforms: Strokes
uniform vec3 uStrokeColor;
uniform float uStrokeOutsetWidth;
uniform float uStrokeInsetWidth;

// Utils: Median
float median(float r, float g, float b) {
    return max(min(r, g), min(max(r, g), b));
}

void main() {
    // Common
    // Texture sample
    vec3 s = texture2D(uMap, vUv).rgb;

    // Signed distance
    float sigDist = median(s.r, s.g, s.b) - 0.5;

    float afwidth = 1.4142135623730951 / 2.0;

    #ifdef IS_SMALL
        float alpha = smoothstep(uThreshold - afwidth, uThreshold + afwidth, sigDist);
    #else
        float alpha = clamp(sigDist / fwidth(sigDist) + 0.5, 0.0, 1.0);
    #endif

    // Strokes
    // Outset
    float sigDistOutset = sigDist + uStrokeOutsetWidth * 0.5;

    // Inset
    float sigDistInset = sigDist - uStrokeInsetWidth * 0.5;

    #ifdef IS_SMALL
        float outset = smoothstep(uThreshold - afwidth, uThreshold + afwidth, sigDistOutset);
        float inset = 1.0 - smoothstep(uThreshold - afwidth, uThreshold + afwidth, sigDistInset);
    #else
        float outset = clamp(sigDistOutset / fwidth(sigDistOutset) + 0.5, 0.0, 1.0);
        float inset = 1.0 - clamp(sigDistInset / fwidth(sigDistInset) + 0.5, 0.0, 1.0);
    #endif

    // Border
    float border = outset * inset;

    // Alpha Test
    if (alpha < uAlphaTest) discard;
    // Output: Common
    vec4 filledFragColor = vec4(uColorBlack, uOpacity * alpha);

    // Output: Strokes
    vec4 strokedFragColor = vec4(uStrokeColor, uOpacity * border);

    gl_FragColor = filledFragColor;
}`;

const lerp = (a, b, t) => a + (b - a) * t;

// Site ink colour (--ink) as a 0..1 vector, so the ring follows light/dark mode.
function inkVector() {
  const raw = (getComputedStyle(document.documentElement).getPropertyValue('--ink') || '#0f2236').trim();
  const n = parseInt(raw.slice(1), 16);
  return new THREE.Vector3(((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255);
}

// One word on the circle — the demo's Text class, word string instead of {title}.
class RingText {
  constructor(word, group, index, length) {
    this.word = word;
    this.group = group;
    this.index = index;
    this.numberOfText = length;
    this.angleCalc = ((this.numberOfText / 10) * Math.PI) / this.numberOfText;
  }

  load(font, atlas) {
    const geometry = new MSDFTextGeometry({ text: this.word, font });
    const material = new THREE.ShaderMaterial({
      side: THREE.DoubleSide,
      opacity: 0.5,
      transparent: true,
      defines: { IS_SMALL: false },
      extensions: { derivatives: true },
      uniforms: {
        uColorBlack: { value: inkVector() },
        uSpeed: { value: 0.0 },
        uAmplitude: { value: AMPLITUDE },
        ...uniforms.common,
        ...uniforms.rendering,
        ...uniforms.strokes,
      },
      vertexShader: VERT,
      fragmentShader: FRAG,
    });
    material.uniforms.uMap.value = atlas;
    this.mesh = new THREE.Mesh(geometry, material);
    this.material = material;
    this.group.add(this.mesh);
    this.mesh.scale.set(SCALE, -SCALE, SCALE);
    this.place(0);
  }

  // Demo's updateX/updateY/updateZ, combined: scroll is already × circleSpeed.
  place(scroll) {
    const a = this.index * this.angleCalc - scroll;
    this.mesh.position.x = Math.cos(a);
    this.mesh.position.y = Math.sin(a);
    this.mesh.rotation.z = (this.index / this.numberOfText) * 2 * Math.PI - scroll;
  }

  update(scrollY, speed) {
    if (!this.mesh) return;
    this.material.uniforms.uSpeed.value = speed;
    this.material.uniforms.uAmplitude.value = AMPLITUDE;
    this.place(scrollY * CIRCLE_SPEED);
  }
}

async function init() {
  const band = document.querySelector('.wind-band');
  const canvas = document.getElementById('wind-webgl');
  if (!band || !canvas) return;

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  } catch (e) {
    band.style.display = 'none';
    return;
  }

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(75, 1, 0.1, 1000);
  camera.position.z = 5;

  const group = new THREE.Group();
  scene.add(group);

  // Demo's font atlas + layout data, vendored in the repo.
  const [font, atlas] = await Promise.all([
    fetch('Neuton-Regular-msdf.json').then((r) => r.json()),
    new Promise((resolve, reject) => new THREE.TextureLoader().load('Neuton-Regular.png', resolve, undefined, reject)),
  ]);

  const texts = DATA.map((word, index) => {
    const t = new RingText(word, group, index, DATA.length);
    t.load(font, atlas);
    return t;
  });

  // Frame the ring: fit the group's bounding box into view, then centre it.
  const box = new THREE.Box3().setFromObject(group);
  const size = box.getSize(new THREE.Vector3());
  const center = box.getCenter(new THREE.Vector3());
  group.position.x = -center.x;
  group.position.y = -center.y;

  function fitCamera() {
    const w = canvas.clientWidth || 1;
    const h = canvas.clientHeight || 1;
    camera.aspect = w / h;
    const halfFov = THREE.MathUtils.degToRad(camera.fov / 2);
    const fitH = size.y / 2 / Math.tan(halfFov);
    const fitW = size.x / 2 / Math.tan(halfFov) / camera.aspect;
    camera.position.z = Math.max(fitH, fitW) * 1.18;
    camera.updateProjectionMatrix();
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(w, h, false);
  }
  fitCamera();
  new ResizeObserver(fitCamera).observe(band);

  // Ink colour follows the site's light/dark theme.
  const applyInk = () => {
    const v = inkVector();
    texts.forEach((t) => t.material && t.material.uniforms.uColorBlack.value.copy(v));
  };
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', applyInk);

  // Motion: the demo's scroll value, but driven by steady auto-rotation
  // (a full turn in ~48s) instead of the page wheel — the wheel stays the
  // page's. Dragging the ring spins it by hand and pauses the auto-spin.
  const y = { current: 0, target: 0, lerp: 0.1 };
  const speed = { current: 0, target: 0, lerp: 0.1 };
  const AUTO_PER_FRAME = (2 * Math.PI / CIRCLE_SPEED) / (48 * 60);
  let dragging = false;
  let dragStartX = 0;
  let dragBase = 0;

  canvas.style.touchAction = 'pan-y';
  canvas.addEventListener('pointerdown', (e) => {
    dragging = true;
    dragStartX = e.clientX;
    dragBase = y.target;
    canvas.setPointerCapture(e.pointerId);
  });
  canvas.addEventListener('pointermove', (e) => {
    if (!dragging) return;
    y.target = dragBase + (e.clientX - dragStartX) * 2;
  });
  const endDrag = () => { dragging = false; };
  canvas.addEventListener('pointerup', endDrag);
  canvas.addEventListener('pointercancel', endDrag);

  function frame() {
    if (!dragging) y.target += AUTO_PER_FRAME;
    y.current = lerp(y.current, y.target, y.lerp);
    speed.target = (y.target - y.current) * 0.001;
    speed.current = lerp(speed.current, speed.target, speed.lerp);
    texts.forEach((t) => t.update(y.current, speed.current));
    renderer.render(scene, camera);
    requestAnimationFrame(frame);
  }
  frame();
}

init().catch(() => {
  const band = document.querySelector('.wind-band');
  if (band) band.style.display = 'none';
});
