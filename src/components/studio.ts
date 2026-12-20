import * as T from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { base } from "../catalog/es";
export function create(el: HTMLElement, lost: () => void) {
  const renderer = new T.WebGLRenderer({ alpha: true, antialias: true });
  const canvas = renderer.domElement;
  canvas.style.opacity = "0";
  el.append(canvas);
  canvas.addEventListener(
    "webglcontextlost",
    () => {
      canvas.remove();
      lost();
    },
    { once: true },
  );
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(39, 1, 0.1, 30);
  camera.position.z = 6;
  const group = new T.Group();
  scene.add(group);
  const key = new T.DirectionalLight(0xffffff, 4);
  key.position.set(-3, 5, 4);
  const rim = new T.PointLight(0xff490a, 42);
  rim.position.set(2, -1, 2);
  scene.add(key, rim, new T.AmbientLight(0xffffff, 0.6));
  const metal = new T.MeshStandardMaterial({
    color: 0x999999,
    roughness: 0.24,
    metalness: 0.63,
  });
  const body = new T.Mesh(
    new RoundedBoxGeometry(3.25, 2.25, 0.15, 4, 0.075),
    metal,
  );
  const maps = [0, 4, 2, 3].map((i) => {
    const texture = new T.TextureLoader().load(
      base + "area-" + i + ".webp",
      () => renderer.render(scene, camera),
    );
    texture.colorSpace = T.SRGBColorSpace;
    return texture;
  });
  const face = new T.Mesh(
    new T.PlaneGeometry(3.14, 2.14),
    new T.MeshBasicMaterial({ map: maps[0] }),
  );
  face.position.z = 0.078;
  group.add(body, face);
  // Project the sculpted surface onto a depth grid, preserving the studio lighting.
  const reliefGeometry = new T.PlaneGeometry(4.14, 4.14, 144, 144);
  const relief = new T.Mesh(
    reliefGeometry,
    new T.MeshBasicMaterial({ alphaTest: 0.08 }),
  );
  relief.visible = false;
  scene.add(relief);
  new T.TextureLoader().load(base + "orbita.webp", (texture) => {
    const grid = document.createElement("canvas");
    grid.width = grid.height = 145;
    const ctx = grid.getContext("2d")!;
    ctx.drawImage(texture.image, 0, 0, 145, 145);
    const pixels = ctx.getImageData(0, 0, 145, 145).data;
    const points = reliefGeometry.attributes.position;
    for (let i = 0; i < points.count; i++) {
      const radius = Math.hypot(points.getX(i), points.getY(i));
      const light = pixels[i * 4] / 255;
      points.setZ(i, 0.32 * Math.cos((radius - 1.25) * 2.5) + 0.055 * light);
    }
    points.needsUpdate = true;
    texture.colorSpace = T.SRGBColorSpace;
    relief.material.map = texture;
    relief.material.needsUpdate = true;
    relief.visible = true;
  });
  const knot = new T.Mesh(
    new T.TorusKnotGeometry(1, 0.33, 240, 32, 2, 3),
    metal,
  );
  scene.add(knot);
  const points = new T.BufferGeometry();
  points.setAttribute(
    "position",
    new T.Float32BufferAttribute(
      Array.from({ length: 300 }, () => Math.random() * 5 - 2.5),
      3,
    ),
  );
  const dust = new T.Points(
    points,
    new T.PointsMaterial({ color: 0xff733b, size: 0.014 }),
  );
  scene.add(dust);
  return (p: number, x: number, y: number, t: number) => {
    const size = Math.min(1100, Math.round(el.clientWidth * devicePixelRatio));
    if (canvas.width !== size) renderer.setSize(size, size, false);
    const poster = el.querySelector<HTMLElement>("#poster")!;
    const ready = relief.visible;
    canvas.style.opacity = ready || p > 0.1 ? "1" : "0";
    if (ready) poster.style.opacity = "0";
    relief.rotation.set(
      -y * 0.21 + 0.04 * Math.sin(t),
      x * 0.27 + 0.09 * Math.sin(t * 0.53),
      0.16 * Math.sin(t * 0.33) + p * 2,
    );
    relief.scale.setScalar(Math.max(0.001, 1 - p * 3.6));

    knot.visible = p > 0.04 && p < 0.64;
    knot.rotation.set(y * 0.5 + t * 0.17, p * 4 + x * 0.7, t * 0.25);
    knot.scale.setScalar(
      Math.max(0.001, Math.min(p * 4, 1 - Math.max(0, p - 0.3) * 3)),
    );
    const i = Math.min(3, Math.max(0, Math.round(p) - 1));
    face.material.map = maps[i];
    const change = Math.abs(p - i - 1);
    const width = i === 1 ? 0.43 : 1;
    group.scale
      .set(width, i === 1 ? 1.32 : 1, 1)
      .multiplyScalar(Math.max(0.001, 1 - change * 1.35));
    group.rotation.set(
      0.08 + y * 0.17,
      -0.25 + x * 0.24 + (p - i - 1) * 2.5,
      0.05 * Math.sin(t),
    );
    group.position.y = 0.05 * Math.sin(t * 1.3);
    dust.rotation.z = t * 0.04;
    renderer.render(scene, camera);
  };
}
