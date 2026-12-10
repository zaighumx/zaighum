// Wind circle — the Codrops 3D text circle demo
// (davidfaure/3d-text-circle-animation-codrops, MIT), copied as-is.
// The demo's own files, in one module: main.js (App) + components/canvas.js
// + components/gallery.js + components/text.js + utils/data.js +
// shaders/text-vertex.glsl + shaders/text-fragment.glsl. Nothing about how
// the ring moves, bends or sits has been re-engineered — except three
// deliberate departures (see the list below), all measured from the live
// demo itself on 10 Dec 2026: the speed, the camera distance, and a slow
// drift the live page has but the repo code does not.
//
// The only changes are where the demo's full-screen page setup cannot apply
// to a homepage band:
//  - the canvas is #wind-webgl inside .wind-band (not full-screen #webgl),
//    so sizes come from the canvas element, not window.innerWidth/Height;
//  - drag/wheel are scoped to the canvas (the page wheel still scrolls the
//    page); drag is vertical, exactly like the demo;
//  - the demo's lil-gui debug panel is left out (it is a dev tool, not the
//    animation) and its commented-out gsap intro is left out;
//  - the ink colour follows the site's light/dark theme (the demo is fixed
//    #222, which would vanish in the site's dark mode);
//  - the demo's words are kept as-is (his words were swapped in before;
//    he said copy the demo exactly, so the original words are back);
//  - three deliberate departures from the repo, all from the live demo
//    itself (device-browser study + deep research, 10 Dec 2026):
//    circleSpeed 0.007 not 0.0007 (10x — he asked for 10x speed after
//    the 4x version; the original is slow by design, he wants it fast),
//    camera z=4 not 5 (z=3 cropped the edges on his phone, he said
//    "kinarey kat rahe hain" — z=4 fits the whole ring inside the band
//    with margin, still much bigger than z=5's small circle), and a
//    slow clockwise drift of ~0.0002 rad/frame (the live demo drifts
//    on its own; the repo code has no drift).
import * as THREE from 'three';
import { MSDFTextGeometry, uniforms } from 'three-msdf-text-utils';

// Demo's utils/data.js, verbatim — the demo's own words, not his.
// (His words were here before; he said copy the demo exactly, so the
// demo's words go back in.)
const DATA = [
  { id: 1, title: 'Aurora' },
  { id: 2, title: 'Bungalow' },
  { id: 3, title: 'Chatoyant' },
  { id: 4, title: 'Demure' },
  { id: 5, title: 'Denouement' },
  { id: 6, title: 'Felicity' },
  { id: 7, title: 'Idyllic' },
  { id: 8, title: 'Labyrinth' },
  { id: 9, title: 'Lagoon' },
  { id: 10, title: 'Lullaby' },
  { id: 11, title: 'Aurora' },
  { id: 12, title: 'Bungalow' },
  { id: 13, title: 'Chatoyant' },
  { id: 14, title: 'Demure' },
  { id: 15, title: 'Denouement' },
  { id: 16, title: 'Felicity' },
  { id: 17, title: 'Idyllic' },
  { id: 18, title: 'Labyrinth' },
  { id: 19, title: 'Lagoon' },
  { id: 20, title: 'Lullaby' },
];

// Demo's utils/math.js lerp (gsap.utils.interpolate for numbers is this).
const lerp = (p1, p2, t) => p1 + (p2 - p1) * t;

// Demo's shaders/text-vertex.glsl, verbatim.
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
	mat4 m = rotationMatrix(axis, angle);
	return (m * vec4(v, 1.0)).xyz;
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

// Demo's shaders/text-fragment.glsl, verbatim.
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

// Site ink colour (--ink) as a 0..1 vector, so the ring follows light/dark
// mode. (The demo's value is fixed #222 / vec3(0.133); that is the only
// value changed, because #222 is invisible on the site's dark background.)
function inkVector() {
  const raw = (getComputedStyle(document.documentElement).getPropertyValue('--ink') || '#222222').trim();
  const n = parseInt(raw.slice(1), 16);
  return new THREE.Vector3(((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255);
}

// Demo's components/text.js, verbatim except the font/atlas arrive loaded
// (one shared load instead of one per word — same result) and the ink value.
class Text {
  constructor({ element, scene, sizes, index, circleSpeed, length, amplitude }) {
    this.element = element;
    this.scene = scene;
    this.sizes = sizes;
    this.index = index;
    this.length = length;
    this.circleSpeed = circleSpeed;
    this.amplitude = amplitude;

    this.scale = 0.008;
    this.numberOfText = this.length;
    this.angleCalc = ((this.numberOfText / 10) * Math.PI) / this.numberOfText;
  }

  load(font, atlas) {
    const geometry = new MSDFTextGeometry({
      text: this.element.title,
      font,
    });

    const material = new THREE.ShaderMaterial({
      side: THREE.DoubleSide,
      opacity: 0.5,
      transparent: true,
      defines: {
        IS_SMALL: false,
      },
      extensions: {
        derivatives: true,
      },
      uniforms: {
        // custom
        uColorBlack: { value: inkVector() },
        uSpeed: { value: 0.0 },
        uAmplitude: { value: this.amplitude },
        // Common
        ...uniforms.common,
        // Rendering
        ...uniforms.rendering,
        // Strokes
        ...uniforms.strokes,
      },
      vertexShader: VERT,
      fragmentShader: FRAG,
    });
    material.uniforms.uMap.value = atlas;

    this.mesh = new THREE.Mesh(geometry, material);
    this.material = material;
    this.scene.add(this.mesh);
    this.createBounds({
      sizes: this.sizes,
    });
  }

  createBounds({ sizes }) {
    if (this.mesh) {
      this.updateScale();
      this.updateZ();
      this.updateX();
      this.updateY();
    }
  }

  updateZ(z = 0) {
    this.mesh.rotation.z = (this.index / this.numberOfText) * 2 * Math.PI - z;
  }

  updateX(x = 0) {
    this.angleX = this.index * this.angleCalc - x;
    this.mesh.position.x = Math.cos(this.angleX);
  }

  updateY(y = 0) {
    this.angleY = this.index * this.angleCalc - y;
    this.mesh.position.y = Math.sin(this.angleY);
  }

  updateScale() {
    this.mesh.scale.set(this.scale, -this.scale, this.scale);
  }

  onResize(sizes) {
    this.sizes = sizes;
    this.createBounds({
      sizes: this.sizes,
    });
  }

  update(scroll, circleSpeed, speed, amplitude, drift = 0) {
    this.circleSpeed = circleSpeed;
    if (this.mesh) {
      this.mesh.material.uniforms.uSpeed.value = speed;
      this.mesh.material.uniforms.uAmplitude.value = amplitude;
      // The drift is the live demo's own slow spin, subtracted like the
      // scroll angle so the ring turns clockwise on its own.
      const angle = scroll.y * this.circleSpeed - drift;
      this.updateY(angle);
      this.updateX(angle);
      this.updateZ(angle);
    }
  }
}

// Demo's components/gallery.js, verbatim (no lil-gui panel: dev tool only).
class Gallery {
  constructor({ renderer, scene, camera, sizes }) {
    this.renderer = renderer;
    this.scene = scene;
    this.camera = camera;
    this.sizes = sizes;

    this.group = new THREE.Group();

    // The demo's value is 0.0007. Raised to 0.0028 (4x) on 10 Dec 2026
    // (he said the sensitivity was too low), kept at 4x at his choice
    // 13:17 PKT, then raised to 0.007 (10x) on 10 Dec 2026 ~13:42 PKT
    // at his instruction "speed 10x karo". The original is slow by
    // design; he wants it fast.
    this.circleSpeed = 0.007;
    this.amplitude = 0.004;

    // The deployed demo drifts slowly on its own even untouched (live
    // study, 10 Dec 2026: a few degrees in 5s, clearly visible over a
    // minute). The repo code has no such drift, but the live page does,
    // so the ring gets the same slow drift here: ~0.0002 rad/frame,
    // clockwise, kept separate from the scroll value so it never bends
    // the letters (the live demo's slow drift shows no bend either).
    this.drift = 0;

    this.y = {
      current: 0,
      target: 0,
      lerp: 0.1,
    };

    this.scrollCurrent = {
      y: 0,
    };
    this.scroll = {
      y: 0,
    };

    this.speed = {
      current: 0,
      target: 0,
      lerp: 0.1,
    };

    this.createGeometry();
    this.createText();
    this.show();
  }

  createGeometry() {
    // The demo creates this geometry and never uses it.
    this.geometry = new THREE.BoxGeometry(1, 1, 20, 20);
  }

  createText() {
    this.texts = DATA.map((element, index) => {
      return new Text({
        element,
        scene: this.group,
        sizes: this.sizes,
        length: DATA.length,
        circleSpeed: this.circleSpeed,
        amplitude: this.amplitude,
        index,
      });
    });
  }

  show() {
    this.scene.add(this.group);
  }

  onTouchDown({ y }) {
    this.scrollCurrent.y = this.scroll.y;
  }

  onTouchMove({ y }) {
    const yDistance = y.start - y.end;

    this.y.target = this.scrollCurrent.y - yDistance;
  }

  onTouchUp({ y }) {}

  onWheel({ pixelY }) {
    this.y.target -= pixelY;
  }

  onResize({ sizes }) {
    this.sizes = sizes;

    this.texts.forEach((text) => text.onResize(sizes));
  }

  update(time) {
    this.y.current = lerp(this.y.current, this.y.target, this.y.lerp);

    this.scroll.y = this.y.current;

    this.speed.target = (this.y.target - this.y.current) * 0.001;
    this.speed.current = lerp(
      this.speed.current,
      this.speed.target,
      this.speed.lerp
    );

    this.drift += 0.0002;

    this.texts.map((text) =>
      text.update(
        this.scroll,
        this.circleSpeed,
        this.speed.current,
        this.amplitude,
        this.drift
      )
    );
  }
}

// Demo's components/canvas.js, verbatim except the canvas is the band's
// #wind-webgl (sized by CSS) instead of the demo's full-screen #webgl.
class Canvas {
  constructor(element) {
    this.element = element;
    this.time = 0;

    this.y = {
      start: 0,
      distance: 0,
      end: 0,
    };

    this.createScene();
    this.createCamera();
    this.createRenderer();
    this.onResize();
    this.createGallery();
  }

  createScene() {
    this.scene = new THREE.Scene();
  }

  createCamera() {
    this.camera = new THREE.PerspectiveCamera(
      75,
      this.element.clientWidth / Math.max(this.element.clientHeight, 1),
      0.1,
      1000
    );
    // The demo's z=5 fits the whole ring inside a full-screen page. z=3
    // was tried (the live demo's ring is 130-145% of the viewport width,
    // cropped at the edges) but on his phone the edges were cut and he
    // said "kinarey kat rahe hain, chota karo". z=4 fits the whole ring
    // inside the band with margin (~80% of band height), still much
    // bigger than z=5's small contained circle.
    this.camera.position.z = 4;
  }

  createRenderer() {
    this.renderer = new THREE.WebGLRenderer({
      canvas: this.element,
      alpha: true,
      antialias: true,
    });
    this.renderer.setPixelRatio(window.devicePixelRatio);
    this.renderer.setSize(this.element.clientWidth, this.element.clientHeight, false);
  }

  createGallery() {
    this.gallery = new Gallery({
      renderer: this.renderer,
      scene: this.scene,
      camera: this.camera,
      sizes: this.sizes,
    });
  }

  onTouchDown(event) {
    this.isDown = true;
    this.y.start = event.touches ? event.touches[0].clientY : event.clientY;

    if (this.gallery) this.gallery.onTouchDown({ y: this.y.start });
  }

  onTouchMove(event) {
    if (!this.isDown) return;

    this.y.end = event.touches ? event.touches[0].clientY : event.clientY;

    if (this.gallery) this.gallery.onTouchMove({ y: this.y });
  }

  onTouchUp(event) {
    this.isDown = false;

    this.y.end = event.changedTouches
      ? event.changedTouches[0].clientY
      : event.clientY;

    if (this.gallery) this.gallery.onTouchUp({ y: this.y });
  }

  onWheel(event) {
    if (this.gallery) this.gallery.onWheel(event);
  }

  onResize() {
    const w = this.element.clientWidth || 1;
    const h = this.element.clientHeight || 1;
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();

    this.renderer.setSize(w, h, false);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

    const fov = this.camera.fov * (Math.PI / 180);
    const height = 2 * Math.tan(fov / 2) * this.camera.position.z;
    const width = height * this.camera.aspect;

    this.sizes = {
      width,
      height,
    };

    if (this.gallery)
      this.gallery.onResize({
        sizes: this.sizes,
      });
  }

  update() {
    if (this.gallery) this.gallery.update();

    this.renderer.render(this.scene, this.camera);
  }
}

// Demo's src/main.js (App), verbatim except the listeners are scoped to the
// canvas: on a full-screen demo page the window IS the canvas; on this site
// window-level drag would fight page scrolling and selection.
class App {
  constructor(element) {
    this.element = element;
    this.canvas = null;
    // The demo binds these with the auto-bind package (AutoBind(this));
    // same binding by hand, so the methods keep `this` when the browser
    // calls them as event listeners. Without this, `this.canvas` is
    // undefined inside the handlers and every drag silently does nothing.
    this.onResize = this.onResize.bind(this);
    this.onTouchDown = this.onTouchDown.bind(this);
    this.onTouchMove = this.onTouchMove.bind(this);
    this.onTouchUp = this.onTouchUp.bind(this);
    this.onWheel = this.onWheel.bind(this);
    this.ready = this.init();
  }

  async init() {
    const band = this.element.closest('.wind-band');

    // The demo's font atlas + layout data, vendored in the repo.
    const [font, atlas] = await Promise.all([
      fetch('Neuton-Regular-msdf.json').then((r) => r.json()),
      new Promise((resolve, reject) => new THREE.TextureLoader().load('Neuton-Regular.png', resolve, undefined, reject)),
    ]);

    this.canvas = new Canvas(this.element);

    // Load every word's mesh (the demo loads font+atlas per word; same result).
    this.canvas.gallery.texts.forEach((text) => text.load(font, atlas));

    // Ink colour follows the site's light/dark theme.
    const applyInk = () => {
      const v = inkVector();
      this.canvas.gallery.texts.forEach((t) => t.material && t.material.uniforms.uColorBlack.value.copy(v));
    };
    matchMedia('(prefers-color-scheme: dark)').addEventListener('change', applyInk);

    this.update();
    this.onResize();
    this.addEventListeners();

    if (band) new ResizeObserver(() => this.onResize()).observe(band);
  }

  update() {
    this.canvas.update();
    requestAnimationFrame(this.update.bind(this));
  }

  onResize() {
    window.requestAnimationFrame(() => {
      if (this.canvas && this.canvas.onResize) {
        this.canvas.onResize();
      }
    });
  }

  onTouchDown(event) {
    event.stopPropagation();
    if (this.canvas && this.canvas.onTouchDown) {
      this.canvas.onTouchDown(event);
    }
  }

  onTouchMove(event) {
    event.stopPropagation();
    if (this.canvas && this.canvas.onTouchMove) {
      this.canvas.onTouchMove(event);
    }
  }

  onTouchUp(event) {
    event.stopPropagation();

    if (this.canvas && this.canvas.onTouchUp) {
      this.canvas.onTouchUp(event);
    }
  }

  onWheel(event) {
    // The demo normalises the wheel event; a plain wheel event carries the
    // same pixelY the demo's Gallery.onWheel reads. Passive: the page still
    // scrolls while the ring spins, as the demo's scroll-to-spin intends.
    if (this.canvas && this.canvas.onWheel) {
      this.canvas.onWheel(event);
    }
  }

  addEventListeners() {
    window.addEventListener('resize', this.onResize, { passive: true });
    this.element.addEventListener('mousedown', this.onTouchDown, { passive: true });
    window.addEventListener('mouseup', this.onTouchUp, { passive: true });
    window.addEventListener('pointermove', this.onTouchMove, { passive: true });
    this.element.addEventListener('touchstart', this.onTouchDown, { passive: true });
    window.addEventListener('touchmove', this.onTouchMove, { passive: true });
    window.addEventListener('touchend', this.onTouchUp, { passive: true });
    // If the phone interrupts a touch, end the drag instead of leaving it stuck.
    window.addEventListener('touchcancel', this.onTouchUp, { passive: true });
    // Wheel over the ring spins it (demo behaviour); the page scrolls too.
    this.element.addEventListener('wheel', this.onWheel, { passive: true });
  }
}

const canvas = document.getElementById('wind-webgl');
if (canvas) {
  new App(canvas);
}
