import {
  BoxGeometry,
  BufferGeometry,
  CanvasTexture,
  DirectionalLight,
  Float32BufferAttribute,
  Group,
  HemisphereLight,
  MathUtils,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  PerspectiveCamera,
  PlaneGeometry,
  Scene,
  SRGBColorSpace,
  Texture,
  TextureLoader,
  WebGLRenderer,
} from "three";

// World units are inches. Every wrap is assumed to be a 5.5" x 8.5" trade
// paperback cropped to its trim marks, so whatever width is left over after the
// two covers is the spine.
const COVER_WIDTH = 5.5;
const COVER_HEIGHT = 8.5;
const COVER_THICKNESS = 0.025;
const SPINE_RADIUS = 0.05;

// Matches the perspective of the CSS book this replaces
const VIEW_DISTANCE_PX = 1800;

const FRONT_YAW = MathUtils.degToRad(27);
const BACK_YAW = Math.PI - FRONT_YAW;
const REST_PITCH = MathUtils.degToRad(5);
const MIN_PITCH = MathUtils.degToRad(-15);
const MAX_PITCH = MathUtils.degToRad(35);
const RADIANS_PER_PX = 0.01;

export type BookScene = {
  resize: (width: number, height: number, bookHeight: number) => void;
  grab: () => void;
  drag: (dx: number, dy: number) => void;
  release: () => void;
  flip: (animate: boolean) => void;
  dispose: () => void;
};

type ProfilePoint = { x: number; z: number; nx: number; nz: number };

/** Outside of the cover seen from above: back edge, round the spine, front edge */
function coverProfile(depth: number): ProfilePoint[] {
  const right = COVER_WIDTH / 2;
  const left = -right;
  const half = depth / 2;
  const r = SPINE_RADIUS;
  const points: ProfilePoint[] = [];

  // The scored crease where a paperback cover hinges open
  const crease = (x: number) =>
    0.018 * Math.exp(-(((x - (left + 0.3)) / 0.035) ** 2));
  const creaseSlope = (x: number) =>
    (crease(x + 0.001) - crease(x - 0.001)) / 0.002;

  const xs = [right, 0, left + 0.5];
  for (let i = 1; i <= 24; i++) xs.push(left + 0.5 - (i / 24) * 0.4);
  xs.push(left + r);

  const face = (x: number, side: 1 | -1): ProfilePoint => {
    const slope = creaseSlope(x);
    const length = Math.hypot(slope, 1);
    return {
      x,
      z: side * (half - crease(x)),
      nx: slope / length,
      nz: side / length,
    };
  };
  const corner = (centerZ: number, from: number) => {
    for (let i = 1; i <= 8; i++) {
      const angle = from - (i / 8) * (Math.PI / 2);
      const nx = Math.cos(angle);
      const nz = Math.sin(angle);
      points.push({ x: left + r + r * nx, z: centerZ + r * nz, nx, nz });
    }
  };

  xs.forEach((x) => points.push(face(x, -1)));
  corner(-half + r, -Math.PI / 2);
  corner(half - r, -Math.PI);
  [...xs].reverse().forEach((x) => points.push(face(x, 1)));
  return points;
}

/** The printed outside of the cover, plus the card's inside and cut edges */
function coverGeometries(depth: number) {
  const profile = coverProfile(depth);
  const top = COVER_HEIGHT / 2;

  const lengths = [0];
  for (let i = 1; i < profile.length; i++) {
    const a = profile[i - 1];
    const b = profile[i];
    lengths.push(lengths[i - 1] + Math.hypot(b.x - a.x, b.z - a.z));
  }
  const total = lengths[lengths.length - 1];

  const inner = profile.map((p) => ({
    ...p,
    x: p.x - p.nx * COVER_THICKNESS,
    z: p.z - p.nz * COVER_THICKNESS,
  }));

  const outside = new BufferGeometry();
  const positions: number[] = [];
  const normals: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];
  profile.forEach((p, i) => {
    positions.push(p.x, -top, p.z, p.x, top, p.z);
    normals.push(p.nx, 0, p.nz, p.nx, 0, p.nz);
    uvs.push(lengths[i] / total, 0, lengths[i] / total, 1);
    if (i > 0) {
      const a = (i - 1) * 2;
      indices.push(a, a + 2, a + 1, a + 1, a + 2, a + 3);
    }
  });
  outside.setAttribute("position", new Float32BufferAttribute(positions, 3));
  outside.setAttribute("normal", new Float32BufferAttribute(normals, 3));
  outside.setAttribute("uv", new Float32BufferAttribute(uvs, 2));
  outside.setIndex(indices);

  const card: number[] = [];
  type Vec = [number, number, number];
  const quad = (a: Vec, b: Vec, c: Vec, d: Vec) =>
    card.push(...a, ...b, ...c, ...a, ...c, ...d);
  for (let i = 1; i < profile.length; i++) {
    const [o1, o2, i1, i2] = [
      profile[i - 1],
      profile[i],
      inner[i - 1],
      inner[i],
    ];
    quad(
      [i2.x, -top, i2.z],
      [i1.x, -top, i1.z],
      [i1.x, top, i1.z],
      [i2.x, top, i2.z],
    );
    quad(
      [o1.x, top, o1.z],
      [o2.x, top, o2.z],
      [i2.x, top, i2.z],
      [i1.x, top, i1.z],
    );
    quad(
      [o2.x, -top, o2.z],
      [o1.x, -top, o1.z],
      [i1.x, -top, i1.z],
      [i2.x, -top, i2.z],
    );
  }
  const last = profile.length - 1;
  const foreEdge = (a: ProfilePoint, b: ProfilePoint) =>
    quad([a.x, -top, a.z], [b.x, -top, b.z], [b.x, top, b.z], [a.x, top, a.z]);
  foreEdge(inner[0], profile[0]);
  foreEdge(profile[last], inner[last]);

  const inside = new BufferGeometry();
  inside.setAttribute("position", new Float32BufferAttribute(card, 3));
  inside.computeVertexNormals();

  return { outside, inside };
}

function canvasTexture(
  width: number,
  height: number,
  draw: (ctx: CanvasRenderingContext2D) => void,
) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (ctx) draw(ctx);
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  return texture;
}

/** Fine lines for the edges of a stack of pages */
function pageEdgeTexture(direction: "vertical" | "horizontal") {
  const size = 96;
  return canvasTexture(size, size, (ctx) => {
    for (let i = 0; i < size; i++) {
      // Deterministic noise, so the pages look the same on every visit
      const noise = Math.abs(Math.sin(i * 127.1) * 43758.5453) % 1;
      const shade = 165 + noise * 80;
      ctx.fillStyle = `rgb(${shade}, ${shade - 6}, ${shade - 22})`;
      if (direction === "vertical") ctx.fillRect(i, 0, 1, size);
      else ctx.fillRect(0, i, size, 1);
    }
  });
}

/** Blurred footprint of the book, built from stacked translucent rectangles */
function shadowTexture(width: number, depth: number, spread: number) {
  const scale = 32;
  const w = Math.round((width + spread * 2) * scale);
  const h = Math.round((depth + spread * 2) * scale);
  return canvasTexture(w, h, (ctx) => {
    const steps = 32;
    ctx.fillStyle = "rgba(0, 0, 0, 0.017)";
    for (let i = 0; i < steps; i++) {
      const inset = (i / steps) * spread * scale;
      ctx.beginPath();
      ctx.roundRect(
        inset,
        inset,
        w - inset * 2,
        h - inset * 2,
        spread * scale - inset,
      );
      ctx.fill();
    }
  });
}

export async function createBookScene(
  container: HTMLElement,
  wrapImage: string,
  {
    onFacingChange,
    onContextLost,
  }: {
    onFacingChange: (showingBack: boolean) => void;
    onContextLost: () => void;
  },
): Promise<BookScene> {
  const wrap: Texture<HTMLImageElement> = await new TextureLoader().loadAsync(
    wrapImage,
  );
  const wrapWidth = (wrap.image.width / wrap.image.height) * COVER_HEIGHT;
  const depth = wrapWidth - COVER_WIDTH * 2;
  if (depth < SPINE_RADIUS * 2) {
    wrap.dispose();
    throw new Error(`${wrapImage} is too narrow to be a full cover wrap`);
  }

  // Throws when WebGL is unavailable, which leaves the CSS book in place
  const renderer = new WebGLRenderer({ alpha: true, antialias: true });
  wrap.colorSpace = SRGBColorSpace;
  wrap.anisotropy = renderer.capabilities.getMaxAnisotropy();

  const scene = new Scene();
  const camera = new PerspectiveCamera();
  const book = new Group();
  scene.add(book);

  // Together these light a face pointing at the reader at about full strength,
  // so the printed colors stay true
  scene.add(new HemisphereLight(0xffffff, 0xd8d0c4, 2));
  const key = new DirectionalLight(0xffffff, 1.7);
  key.position.set(3, 5, 9);
  scene.add(key);

  const { outside, inside } = coverGeometries(depth);
  const pageInset = 0.03;
  const pagesGeometry = new BoxGeometry(
    COVER_WIDTH - COVER_THICKNESS - pageInset,
    COVER_HEIGHT - pageInset * 2,
    depth - COVER_THICKNESS * 2 - 0.036,
  );
  const shadowSpread = 0.9;
  const shadowGeometry = new PlaneGeometry(
    COVER_WIDTH + shadowSpread * 2,
    depth + shadowSpread * 2,
  );

  const foreEdge = pageEdgeTexture("vertical");
  const topEdge = pageEdgeTexture("horizontal");
  const shadowMap = shadowTexture(COVER_WIDTH, depth, shadowSpread);
  [foreEdge, topEdge].forEach((texture) => {
    texture.anisotropy = renderer.capabilities.getMaxAnisotropy();
  });

  const printed = new MeshStandardMaterial({ map: wrap, roughness: 0.85 });
  const card = new MeshStandardMaterial({ color: 0xf4f0e8, roughness: 0.9 });
  const foreEdgeMaterial = new MeshStandardMaterial({
    map: foreEdge,
    roughness: 1,
  });
  const topEdgeMaterial = new MeshStandardMaterial({
    map: topEdge,
    roughness: 1,
  });
  const shadowMaterial = new MeshBasicMaterial({
    map: shadowMap,
    transparent: true,
    depthWrite: false,
  });

  const pages = new Mesh(pagesGeometry, [
    foreEdgeMaterial,
    foreEdgeMaterial,
    topEdgeMaterial,
    topEdgeMaterial,
    foreEdgeMaterial,
    foreEdgeMaterial,
  ]);
  pages.position.x = (COVER_THICKNESS - pageInset) / 2;
  const shadow = new Mesh(shadowGeometry, shadowMaterial);
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = -COVER_HEIGHT / 2 - 0.01;
  book.add(new Mesh(outside, printed), new Mesh(inside, card), pages, shadow);

  let yaw = FRONT_YAW;
  let pitch = REST_PITCH;
  let targetYaw = yaw;
  let targetPitch = pitch;
  let velocity = 0;
  let held = false;
  let showingBack = false;
  let distance = 1;
  let frame = 0;
  let lastTime = 0;

  const render = () => {
    book.rotation.y = yaw;
    camera.position.set(
      0,
      Math.sin(pitch) * distance,
      Math.cos(pitch) * distance,
    );
    camera.lookAt(0, 0, 0);
    renderer.render(scene, camera);

    const nowShowingBack = Math.cos(targetYaw) < 0;
    if (nowShowingBack !== showingBack) {
      showingBack = nowShowingBack;
      onFacingChange(showingBack);
    }
  };

  // Only runs while something is moving, so an idle book costs nothing
  const tick = (time: number) => {
    const dt = Math.min((time - lastTime) / 1000, 0.05);
    lastTime = time;

    if (!held) {
      targetYaw += velocity * dt;
      velocity *= Math.exp(-4 * dt);
    }
    const ease = 1 - Math.exp(-(held ? 30 : 6) * dt);
    yaw += (targetYaw - yaw) * ease;
    pitch += (targetPitch - pitch) * ease;

    const moving =
      Math.abs(targetYaw - yaw) > 0.0005 ||
      Math.abs(targetPitch - pitch) > 0.0005 ||
      (!held && Math.abs(velocity) > 0.01);
    if (!moving) {
      yaw = targetYaw;
      pitch = targetPitch;
      velocity = 0;
    }
    render();
    frame = moving ? requestAnimationFrame(tick) : 0;
  };
  const wake = () => {
    if (frame) return;
    lastTime = performance.now();
    frame = requestAnimationFrame(tick);
  };

  let lastDragTime = 0;

  const handleContextLost = () => onContextLost();
  renderer.domElement.addEventListener("webglcontextlost", handleContextLost);
  container.appendChild(renderer.domElement);

  return {
    resize(width, height, bookHeight) {
      if (!width || !height || !bookHeight) return;
      const inchesPerPx = COVER_HEIGHT / bookHeight;
      // Measured from the front cover rather than the middle of the book, so
      // that the cover is the same size as the CSS one
      distance = VIEW_DISTANCE_PX * inchesPerPx + depth / 2;
      camera.fov = MathUtils.radToDeg(
        2 * Math.atan((height * inchesPerPx) / 2 / distance),
      );
      camera.aspect = width / height;
      camera.near = distance / 2;
      camera.far = distance * 2;
      camera.updateProjectionMatrix();
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      renderer.setSize(width, height);
      render();
    },
    grab() {
      held = true;
      velocity = 0;
      targetYaw = yaw;
      targetPitch = pitch;
    },
    drag(dx, dy) {
      const now = performance.now();
      const dt = Math.max((now - lastDragTime) / 1000, 0.008);
      lastDragTime = now;
      targetYaw += dx * RADIANS_PER_PX;
      targetPitch = MathUtils.clamp(
        targetPitch + dy * RADIANS_PER_PX * 0.5,
        MIN_PITCH,
        MAX_PITCH,
      );
      velocity = MathUtils.clamp((dx * RADIANS_PER_PX) / dt, -8, 8);
      wake();
    },
    release() {
      held = false;
      // A pause before letting go means "leave it here", not a throw
      if (performance.now() - lastDragTime > 80) velocity = 0;
      wake();
    },
    flip(animate) {
      velocity = 0;
      const base = showingBack ? FRONT_YAW : BACK_YAW;
      const turn = Math.PI * 2;
      targetYaw = base + Math.round((yaw - base) / turn) * turn;
      targetPitch = REST_PITCH;
      if (!animate) {
        yaw = targetYaw;
        pitch = targetPitch;
      }
      wake();
    },
    dispose() {
      cancelAnimationFrame(frame);
      renderer.domElement.removeEventListener(
        "webglcontextlost",
        handleContextLost,
      );
      [outside, inside, pagesGeometry, shadowGeometry].forEach((g) =>
        g.dispose(),
      );
      [wrap, foreEdge, topEdge, shadowMap].forEach((t) => t.dispose());
      [
        printed,
        card,
        foreEdgeMaterial,
        topEdgeMaterial,
        shadowMaterial,
      ].forEach((m) => m.dispose());
      renderer.dispose();
      renderer.forceContextLoss();
      renderer.domElement.remove();
    },
  };
}
