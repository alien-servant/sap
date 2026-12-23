"use strict";
const T = THREE,
  $ = (id) => document.getElementById(id),
  pi = Math.PI,
  half = pi / 2;
const scene = new T.Scene(),
  cam = new T.PerspectiveCamera(66, 1, 0.06, 430);
const renderer = new T.WebGLRenderer({
  canvas: $("view"),
  antialias: true,
  powerPreference: "high-performance",
});
function resize() {
  renderer.setPixelRatio(
    Math.min(
      devicePixelRatio,
      1.65,
      Math.sqrt(2100000 / (innerWidth * innerHeight)),
    ),
  );
  renderer.setSize(innerWidth, innerHeight, false);
  cam.aspect = innerWidth / innerHeight;
  cam.fov = cam.aspect < 1 ? 78 : 64;
  cam.updateProjectionMatrix();
}
resize();
window.onresize = resize;
const loader = new T.TextureLoader(),
  assets = [];
function texture(file) {
  const map = loader.load(file);
  map.colorSpace = T.SRGBColorSpace;
  map.anisotropy = 4;
  map.wrapS = map.wrapT = T.RepeatWrapping;
  assets.push(map);
  return map;
}
const sky = texture("sky.jpg");
sky.mapping = T.EquirectangularReflectionMapping;
scene.background = sky;
scene.fog = new T.FogExp2(0xffdab3, 0.0083);
scene.add(new T.HemisphereLight(0xdce8ff, 0xfecba8, 1.56));
const sun = new T.DirectionalLight(0xffd59d, 2.55);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, {
  left: -57,
  right: 57,
  bottom: -57,
  top: 57,
  near: 1,
  far: 240,
});
sun.shadow.normalBias = 0.028;
sun.shadow.bias = -0.00015;
scene.add(sun, sun.target);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = T.PCFSoftShadowMap;
renderer.shadowMap.autoUpdate = false;
const batches = new Map(),
  boxGeo = new T.BoxGeometry(),
  plane = new T.PlaneGeometry(),
  pole = new T.CylinderGeometry(0.5, 0.5, 1, 12),
  ball = new T.SphereGeometry(0.5, 12, 8);
const colors = new Map();
function mat(color, map, options) {
  return new T.MeshLambertMaterial({ color, map: map || null, ...options });
}
function stamp(g, m, x, y, z, w, h, d, ry = 0, rx = 0, cast = true) {
  if (typeof m === "number") {
    if (!colors.has(m)) colors.set(m, mat(m));
    m = colors.get(m);
  }
  if (!batches.has(m)) batches.set(m, new Map());
  const set = batches.get(m),
    key = g.id + "-" + cast;
  if (!set.has(key)) set.set(key, { g, cast, transforms: [] });
  set
    .get(key)
    .transforms.push(
      new T.Matrix4().compose(
        new T.Vector3(x, y, z),
        new T.Quaternion().setFromEuler(new T.Euler(rx, ry, 0, "YXZ")),
        new T.Vector3(w, h, d),
      ),
    );
}
function box(...args) {
  stamp(boxGeo, ...args);
}
function face(m, x, y, z, w, h, a = 0, b = 0, cast = false) {
  stamp(plane, m, x, y, z, w, h, 1, a, b, cast);
}
function cyl(m, x, y, z, w, h) {
  stamp(pole, m, x, y, z, w, h, w);
}
function bake() {
  for (const [m, set] of batches)
    for (const { g, cast, transforms } of set.values()) {
      const mesh = new T.InstancedMesh(g, m, transforms.length);
      transforms.forEach((a, i) => mesh.setMatrixAt(i, a));
      mesh.castShadow = cast;
      mesh.receiveShadow = true;
      scene.add(mesh);
    }
  batches.clear();
}
function label(
  txt,
  bg = "#1c3432",
  fg = "#fff2cb",
  font = "Georgia",
  aspect = 8,
) {
  const c = document.createElement("canvas");
  c.width = 768;
  c.height = Math.round(c.width / aspect);
  const ctx = c.getContext("2d");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, c.width, c.height);
  ctx.strokeStyle = fg;
  ctx.lineWidth = 3;
  ctx.strokeRect(7, 7, c.width - 14, c.height - 14);
  ctx.fillStyle = fg;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = "bold " + Math.round(c.height * 0.62) + "px " + font;
  ctx.fillText(txt, 384, c.height * 0.54, 720);
  const map = new T.CanvasTexture(c);
  map.colorSpace = T.SRGBColorSpace;
  map.anisotropy = 4;
  return mat(0xffffff, map);
}
const asphalt = texture("asphalt_02.jpg"),
  walk = texture("concrete_floor_02.jpg"),
  brick = texture("red_brick.jpg");
asphalt.repeat.set(86, 86);
walk.repeat.set(12, 12);
brick.repeat.set(5, 3);
const stone = mat(0xffedd5, walk),
  brickwork = mat(0xa98373, brick),
  iron = 0x22272a,
  cream = 0xe7d7b7,
  glass = 0x283542;
face(mat(0x999394, asphalt), 120, 0, 50, 720, 720, 0, -half);
const treeMat = mat(0xacc480, texture("tree.webp"), {
  alphaTest: 0.48,
  side: T.DoubleSide,
});
function elm(x, z, h) {
  for (const a of [0.52, 2.09]) face(treeMat, x, h * 0.49, z, h, h, a, 0, true);
}
const shopMaps = [texture("shops.jpg"), texture("shops2.jpg")];
function slice(map, start, width, top = 0, height = 1) {
  const t = map.clone();
  t.repeat.set(width, height);
  t.offset.set(start, 1 - top - height);
  return mat(0xffffff, t);
}
const shops = [
  "MERCANTILE",
  "COFFEE",
  "BOOKS",
  "STUDIO",
  "BISTRO",
  "ANTIQUES",
  "DINER",
].map((name, i) => {
  const n = i < 4 ? 4 : 3,
    map = shopMaps[+(i >= 4)],
    u = (i % 4) / n;
  return {
    wall: slice(map, u, 1 / n),
    awning: slice(
      map,
      u + 0.003,
      1 / n - 0.006,
      i < 4 ? 0.603 : 0.523,
      i < 4 ? 0.085 : 0.082,
    ),
    sign: label(
      name,
      [
        "#732d22",
        "#254848",
        "#4d252a",
        "#293646",
        "#802720",
        "#1e4337",
        "#973b21",
      ][i],
    ),
  };
});
const lamps = new T.MeshBasicMaterial({ color: 0xffedb0 });
function lamp(x, z) {
  cyl(iron, x, 2.22, z, 0.095, 4.25);
  cyl(iron, x, 0.47, z, 0.28, 0.74);
  cyl(iron, x, 0.88, z, 0.19, 0.25);
  cyl(iron, x, 4.2, z, 0.35, 0.14);
  stamp(ball, lamps, x, 4.55, z, 0.54, 0.67, 0.54);
  cyl(iron, x, 4.88, z, 0.34, 0.09);
  cyl(iron, x, 4.99, z, 0.08, 0.18);
}
const realNames = {
  "1,-1,0": "THE VINTAGE ROSE",
  "1,1,1": "SAPULPA MAIN STREET",
  "2,-1,1": "DEWEY STREET MARKET",
  "2,-1,3": "THE ROUTE CELLAR",
};
function storefront(x, z, s, w, h, k, title) {
  const a = s > 0 ? pi : 0,
    f = shops[k],
    sign = title ? label(title, "#283933") : f.sign;
  box(brickwork, x, h / 2, z + s * 9, w, h, 18);
  face(f.wall, x, h / 2 + 0.09, z - s * 0.025, w, h - 0.14, a);
  box(cream, x, h, z, w + 0.06, 0.18, 0.52);
  box(iron, x, h - 0.23, z, w, 0.09, 0.32);
  const y = h * (k < 4 ? 0.394 : 0.48);
  face(f.awning, x, y - 0.37, z - s * 0.71, w - 0.1, 1.56, a, -1.065, true);
  box(iron, x, y - 0.78, z - s * 1.39, w - 0.12, 0.14, 0.08);
  if (title || k < 4) {
    box(iron, x, y + 0.38, z - s * 0.1, w * 0.89, 0.78, 0.2);
    face(sign, x, y + 0.38, z - s * 0.21, w * 0.87, 0.7, a);
  }
}
function court(x, z) {
  box(0xb9a889, x, 8, z + 10, 40, 16, 18);
  for (const h of [1, 4.4, 13.6, 15.9])
    box(cream, x, h, z + 10, 41, 0.42, 19.3);
  for (let j = -6; j <= 6; j++)
    for (const y of [2.65, 6.7, 10.7]) {
      box(cream, x + j * 3, y, z + 1, 1.92, 3, 0.34);
      box(glass, x + j * 3, y, z + 0.8, 1.62, 2.7, 0.12);
      box(cream, x + j * 3, y, z + 0.7, 0.08, 2.7, 0.08);
      box(cream, x + j * 3, y + 0.35, z + 0.7, 1.62, 0.1, 0.08);
    }
  for (let j = -2.5; j <= 2.5; j++) {
    cyl(cream, x + j * 3, 8.8, z - 0.68, 1.05, 9.9);
    cyl(0xcbb797, x + j * 3, 13.36, z - 0.68, 1.44, 0.65);
  }
  box(cream, x, 14.35, z, 19, 1.66, 3.5);
  face(
    label("CREEK COUNTY COURTHOUSE", "#d1bfa1", "#3b3225", "Georgia", 13),
    x,
    14.35,
    z - 1.77,
    17,
    1.28,
    pi,
  );
  for (let j = 0; j < 6; j++)
    box(0xbdb296, x, 0.2 + j * 0.15, z - 2.5 + j * 0.32, 18, 0.23, 1.15);
  box(iron, x, 2.42, z + 0.36, 5, 3.14, 0.2);
}
function station(x, z) {
  box(0xe0c492, x, 2.1, z + 8, 13, 4, 7);
  box(0x8b3825, x, 4.25, z + 8, 14, 0.5, 8);
  for (const dx of [-4, 0, 4]) box(glass, x + dx, 2, z + 4.42, 2.6, 2.46, 0.14);
  box(0x943227, x, 3.83, z + 2, 10, 0.52, 7);
  face(label("WAITE PHILLIPS", "#8a221a"), x, 3.85, z - 1.52, 6, 0.5, pi);
  for (const dx of [-4, 4]) cyl(cream, x + dx, 1.92, z - 0.8, 0.36, 3.65);
  for (const dx of [-1.2, 1.2]) {
    cyl(0xb62413, x + dx, 1, z, 0.56, 1.7);
    cyl(cream, x + dx, 1.42, z, 0.58, 0.42);
    stamp(ball, lamps, x + dx, 2.06, z, 0.5, 0.5, 0.5);
  }
}
const streets = ["Main St", "Water St", "Park St", "Oak St"];
for (let i = -1; i <= 3; i++)
  for (let row = -1; row <= 1; row++) {
    const X = 100 * i + 50,
      Z = row * 100 + 50;
    box(stone, X, 0.07, Z, 84, 0.14, 84, 0, 0, false);
    for (let s of [-1, 1]) {
      const z = Z - 38 * s,
        road = Z - 50 * s;
      for (let j = 0; j < 10; j++) {
        const x = X + (j - 4.5) * 7.6,
          k = (j * 3 + i * 4 + row * 5 + s + 28) % 7;
        if (i === 2 && road === 0 && s === 1 && j >= 4) {
          if (j === 7) court(X + 15, z);
          continue;
        }
        if (i === 0 && road === 100 && s === 1 && j >= 7) {
          if (j === 8) station(X + 23, z);
          continue;
        }
        if (i === 1 && road === 100 && s === 1 && j < 3) {
          if (j === 1) {
            storefront(x, z, s, 22.8, 13, 0, "SAPULPA HISTORICAL MUSEUM");
            box(brickwork, x, 14.6, z + 9, 22.8, 3.2, 18);
            for (let n = -3; n <= 3; n++)
              box(glass, x + n * 3, 14.6, z, 1.3, 2, 0.2);
          }
          continue;
        }
        storefront(
          x,
          z,
          s,
          7.6,
          9.2 + ((k * 7 + j * 3) % 5) * 0.54,
          k,
          road === 0 && realNames[[i, s, j]],
        );
      }
      for (let j = -2; j <= 2; j++) {
        lamp(X + j * 17, road + 8.65 * s);
        elm(X + j * 17 + 5, road + 9.1 * s, 5.6 + ((j + 2) % 3));
      }
      {
        box(0xccc4b4, X, 0.147, road + 8.12 * s, 84, 0.06, 0.23, 0, 0, false);
        box(0xffc440, X, 0.008, road + 0.135 * s, 80, 0.01, 0.087, 0, 0, false);
        box(0xd6cfbc, X, 0.008, road + 4.53 * s, 77, 0.01, 0.075, 0, 0, false);
        for (let n of [-1, 1])
          for (let j = 0; j < 8; j++)
            box(
              0xddd7c6,
              X + n * 39,
              0.007,
              road + s * (j + 0.5) * 0.93,
              2.05,
              0.01,
              0.45,
              0,
              0,
              false,
            );
      }
    }
    for (let s of [-1, 1]) {
      const x = X + s * 38;
      box(brickwork, x - s * 8, 4.5, Z, 16, 9, 40);
      for (let n = -2; n <= 2; n++) {
        face(
          shops[(n + i + 7) % 7].wall,
          x + s * 0.025,
          4.54,
          Z + n * 8,
          8,
          8.85,
          s * half,
        );
        elm(x + 3 * s, Z + n * 8, 6.4);
      }
    }
    box(brickwork, X, 5, Z, 45, 10, 41);
  }
for (let i = 0; i < 4; i++)
  for (let j = -1; j <= 1; j++) {
    const x = i * 100,
      z = j * 100;
    for (const s of [-1, 1]) {
      const X = x + 8.5 * s,
        Z = z + 8.5 * s;
      cyl(iron, X, 2, Z, 0.09, 4);
      const street = label(streets[i], "#105f48", "white", "Arial", 5),
        ave = label(
          ["Hobson Ave", "Dewey Ave", "Lee Ave"][j + 1],
          "#105f48",
          "white",
          "Arial",
          5,
        );
      for (const a of [0, pi]) {
        face(
          street,
          X + 0.03 * Math.sin(a + half),
          3.6,
          Z,
          1.85,
          0.38,
          a + half,
        );
        face(ave, X, 4, Z + 0.03 * Math.cos(a), 1.85, 0.38, a);
      }
    }
  }
// Catenaries over the central stretch of Route 66.
const wire = 0x312b26,
  bulb = new T.OctahedronGeometry(0.5);
for (let x = 33; x < 205; x += 34) {
  for (let i = 0; i < 28; i++) {
    const z = (i - 13.5) * 0.86,
      y = 6.6 + 0.014 * z * z;
    box(
      wire,
      x,
      y,
      z,
      0.019,
      0.92,
      0.019,
      0,
      half - Math.atan(0.028 * z),
      false,
    );
    stamp(bulb, lamps, x, y - 0.09, z, 0.095, 0.15, 0.095, 0, 0, false);
  }
}
bake();
let yaw = 0,
  pitch = 0,
  tour = false,
  elapsed = 0,
  drag = null,
  joy = null,
  dx = 0,
  dz = 0,
  keys = {},
  last = 0,
  shadowX = -999,
  shadowZ = -999;
const stops = [
  ["Dewey Avenue • Route 66", 118, -4.9, 1.35, 0.105],
  ...fleet.positions,
  ["Main & Dewey", -4, 1, 1.61, 0.07],
  ["Creek County Courthouse", 252, -6, 2.63, 0.31],
  ["Historical Museum", 113, 95, 2.58, 0.21],
  ["Waite Phillips Station", 83, 97, 3.65, 0.09],
  ["Hobson Avenue", 13, -97, 1.88, 0.1],
];
function stop() {
  tour = false;
  $("film").textContent = "▷ Tour";
}
function jump(i) {
  elapsed = 0;
  stop();
  $("places").close();
  let [name, x, z, a, b] = stops[i];
  cam.position.set(x, 1.72, z);
  yaw = a;
  pitch = b;
}
stops.forEach(([name], i) => {
  const button = document.createElement("button");
  button.textContent = name;
  button.onclick = () => jump(i);
  $("list").append(button);
});
jump(fleet.initial(stops));
 window.addEventListener("hashchange",()=>{stop();jump(fleet.initial(stops))});
$("menu").onclick = () => {
  stop();
  $("places").showModal();
};
$("close").onclick = () => $("places").close();
$("film").onclick = () => {
  if (tour) return stop();
  tour = true;
  $("film").textContent = "Ⅱ Pause";
};
let timer;
function wake() {
  document.body.classList.remove("idle");
  clearTimeout(timer);
  timer = setTimeout(() => document.body.classList.add("idle"), 2400);
}
function hide() {
  $("places").close();
  document.body.classList.toggle("clean");
  wake();
}
$("hide").onclick = $("clean").onclick = hide;
window.addEventListener("pointerdown", wake);
window.onkeydown = (e) => {
  if ($("places").open) return;
  if (e.code === "KeyH" && !e.repeat) hide();
  keys[e.code] = 1;
  if (/^(Arrow|Key[WASD])/.test(e.code)) stop();
};
window.onkeyup = (e) => (keys[e.code] = 0);
window.onblur = () => {
  keys = {};
  drag = joy = null;
  resetStick();
};
$("view").onpointerdown = (e) => {
  stop();
  drag = e;
  $("view").setPointerCapture(e.pointerId);
};
$("view").onpointermove = (e) => {
  if (drag?.pointerId !== e.pointerId) return;
  yaw += (e.clientX - drag.clientX) * 0.005;
  pitch = T.MathUtils.clamp(
    pitch - (e.clientY - drag.clientY) * 0.005,
    -1.5,
    1.5,
  );
  drag = e;
};
$("view").onlostpointercapture = () => (drag = null);
function steer(e) {
  if (e.pointerId !== joy) return;
  const r = $("pad").getBoundingClientRect();
  dx = e.clientX - r.left - 56;
  dz = e.clientY - r.top - 56;
  let L = Math.max(33, Math.hypot(dx, dz));
  dx /= L;
  dz /= L;
  $("stick").style.transform = "translate(" + dx * 33 + "px," + dz * 33 + "px)";
}
function resetStick() {
  dx = dz = 0;
  joy = null;
  $("stick").style.transform = "";
}
$("pad").onpointerdown = (e) => {
  stop();
  joy = e.pointerId;
  $("pad").setPointerCapture(joy);
  steer(e);
};
$("pad").onpointermove = steer;
$("pad").onlostpointercapture = resetStick;
function lane(v) {
  return Math.abs(v - 100 * Math.round(v / 100));
}
function free(x, z) {
  if(fleet.blocked(x,z)) return false;
  if (
    x < -64 ||
    x > 348 ||
    z < -105 ||
    z > 110 ||
    Math.min(lane(x), lane(z)) > 11.38
  )
    return false;
  if (x > 254 && x < 276 && z > 8.4 && z < 13) return false;
  if (x > 67 && x < 79 && z > 104.8) return false;
  if (Math.abs(z - 100) > 5.8 && z > 100 && x > 60 && x < 89) return false;
  if (lane(z) > 8 && lane(z) < 10) {
    const local = (((x % 100) + 100) % 100) - 50;

    for (let i = -2; i <= 2; i++) {
      if (
        Math.hypot(local - i * 17, lane(z) - 8.65) < 0.51 ||
        Math.hypot(local - i * 17 - 5, lane(z) - 9.1) < 0.55
      )
        return false;
    }
  }
  return true;
}
function update(time) {
  const dt = Math.min(0.065, (time - last) / 1000);
  last = time;
  const p = cam.position;
  if (tour) {
    elapsed += dt;
    const t = elapsed % 80;
    if (t < 49) {
      p.set(
        3 + t * 5.45,
        1.85 + 0.32 * Math.sin(t * 0.22),
        -2.6 + 2 * Math.sin(t * 0.18),
      );
      yaw = half + 0.42 * Math.sin(t * 0.32);
      pitch = 0.113;
    } else if (t < 59) {
      p.set(247 + (t - 49) * 2.9, 2.4, -5);
      yaw = Math.atan2(265 - p.x, -17);
      pitch = 0.3;
    } else if (t < 69) {
      p.set(59 + (t - 59) * 2.45, 1.8, 96);
      yaw = Math.atan2(73 - p.x, -17);
      pitch = 0.085;
    } else {
      p.set(99 + (t - 69) * 3, 2, 94);
      yaw = Math.atan2(123 - p.x, -18);
      pitch = 0.22;
    }
  } else {
    const f =
        (keys.KeyW || keys.ArrowUp || 0) -
        (keys.KeyS || keys.ArrowDown || 0) -
        dz,
      r =
        (keys.KeyD || keys.ArrowRight || 0) -
        (keys.KeyA || keys.ArrowLeft || 0) +
        dx;
    const speed =
      (dt * (keys.ShiftLeft ? 10 : 5)) / Math.max(1, Math.hypot(f, r));
    const x = p.x + speed * (Math.sin(yaw) * f + Math.cos(yaw) * r),
      z = p.z + speed * (-Math.cos(yaw) * f + Math.sin(yaw) * r);
    if (free(x, p.z)) p.x = x;
    if (free(p.x, z)) p.z = z;
    p.y +=
      (1.69 + (Math.min(lane(p.x), lane(p.z)) > 8 ? 0.14 : 0) - p.y) * dt * 9;
  }
  cam.rotation.set(pitch, -yaw, 0, "YXZ");
  if (Math.hypot(shadowX - p.x, shadowZ - p.z) > 12) {
    shadowX = p.x;
    shadowZ = p.z;
    sun.position.set(p.x + 77, 48, p.z + 29);
    sun.target.position.set(p.x, 0, p.z);
    renderer.shadowMap.needsUpdate = true;
  }
  $("loc").textContent =
    lane(p.x) < lane(p.z)
      ? streets[Math.round(p.x / 100)] || "Main St"
      : ["Hobson Ave", "Dewey Ave", "Lee Ave"][Math.round(p.z / 100) + 1];
  $("heading").textContent =
    ["N", "NE", "E", "SE", "S", "SW", "W", "NW"][
      ((Math.round((yaw * 4) / pi) % 8) + 8) % 8
    ] +
    " • " +
    Math.floor(((((yaw * 180) / pi) % 360) + 360) % 360) +
    "°";
  renderer.render(scene, cam);
  requestAnimationFrame(update);
}
T.DefaultLoadingManager.onError = (url) => {
  throw Error("Could not load " + url);
};
T.DefaultLoadingManager.onLoad = () => {
  T.DefaultLoadingManager.onLoad = undefined;
  fleet.install(scene,renderer).catch(console.error);
  scene.traverse((o) => {
    if (o.material?.map) o.material.map.needsUpdate = true;
  });
  $("status").style.display = "none";
  requestAnimationFrame(update);
};
