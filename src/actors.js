import * as T from 'three';

// Each rigid part shares one material and carries its own palette in vertex colors.
const paint = new T.MeshLambertMaterial({ vertexColors: true });
const pair = [-1, 1];
const pi = Math.PI;

function attach(parent, obj, x, y, z, rx = 0, ry = 0, rz = 0) {
  obj.position.set(x, y, z);
  obj.rotation.set(rx, ry, rz);
  parent.add(obj);
  return obj;
}

function sketch(parent, geometry, color, ...pose) {
  const shape = attach(parent, new T.Mesh(geometry, paint), ...pose);
  shape.tint = new T.Color(color);
  return shape;
}

function ball(parent, c, x, y, z, a, b, d, rz = 0, segments = 9) {
  const shape = sketch(parent, new T.SphereGeometry(1, segments, Math.ceil(segments * .67)), c, x, y, z, 0, 0, rz);
  shape.scale.set(a, b, d);
  return shape;
}

function drum(parent, c, x, y, z, top, bottom, h, n = 12, rx = 0, rz = 0) {
  return sketch(parent, new T.CylinderGeometry(top, bottom, h, n), c, x, y, z, rx, 0, rz);
}

function box(parent, c, x, y, z, w, h, d, radius, rx = 0, rz = 0) {
  const g = new T.BoxGeometry(w, h, d, 3, 3, 3);
  const v = g.attributes.position, n = g.attributes.normal;
  const pt = new T.Vector3(), dir = new T.Vector3();
  const half = new T.Vector3(w / 2, h / 2, d / 2).addScalar(-radius);
  for (let i = 0; i < v.count; i++) {
    pt.fromBufferAttribute(v, i);
    dir.set(...pt.toArray().map((a, j) => Math.abs(a) > half.getComponent(j) + radius * .5 ? Math.sign(a) : 0)).normalize();
    pt.set(Math.sign(pt.x) * half.x, Math.sign(pt.y) * half.y, Math.sign(pt.z) * half.z).addScaledVector(dir, radius);
    v.setXYZ(i, pt.x, pt.y, pt.z);
    n.setXYZ(i, dir.x, dir.y, dir.z);
  }
  return sketch(parent, g, c, x, y, z, rx, 0, rz);
}

function part(parent, x, y, z, draw) {
  const shapes = new T.Group();
  draw(shapes);
  shapes.updateMatrixWorld();
  const pos = [], normals = [], rgb = [], indices = [];
  shapes.traverse(s => {
    if (!s.isMesh) return;
    const geo = s.geometry.applyMatrix4(s.matrixWorld);
    const offset = pos.length / 3;
    pos.push(...geo.attributes.position.array);
    normals.push(...geo.attributes.normal.array);
    for (let i = 0; i < geo.attributes.position.count; i++) rgb.push(s.tint.r, s.tint.g, s.tint.b);
    for (const i of geo.index.array) indices.push(i + offset);
    geo.dispose();
  });
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new T.Float32BufferAttribute(normals, 3));
  g.setAttribute('color', new T.Float32BufferAttribute(rgb, 3));
  g.setIndex(indices);
  return attach(parent, new T.Mesh(g, paint), x, y, z);
}

const skin = 0xffc18e, cream = 0xfff1ce, denim = 0x3175ac, boot = 0x834928, red = 0xf04632;
const fur = 0xb4693a, mint = 0x28977f, dark = 0x39202a, gold = 0xffb72c;

function strawHat(h) {
  const hat = attach(h, new T.Group(), 0, .248, -.012, -.095, -.16, -.045);
  // Flared brim with a woven edge, ribbon and a little field daisy.
  drum(hat, 0xe59127, 0, -.022, 0, .62, .61, .026, 20);
  drum(hat, 0xffc347, 0, .001, 0, .49, .629, .036, 20);
  drum(hat, 0xffd35e, 0, .024, 0, .392, .515, .018, 20);
  drum(hat, 0xffc64d, 0, .145, 0, .341, .41, .251, 16);
  drum(hat, 0xffd462, 0, .292, 0, .287, .342, .052, 16);
  drum(hat, 0xffde7b, 0, .327, 0, .211, .288, .02, 16);
  drum(hat, 0xe68e24, 0, .159, 0, .381, .385, .009, 16);
  drum(hat, 0xf7ab30, 0, .218, 0, .36, .369, .011, 16);
  drum(hat, 0xc83224, 0, .054, 0, .411, .417, .047, 16);
  drum(hat, red, 0, .099, 0, .397, .414, .073, 16);
  const flower = attach(hat, new T.Group(), .318, .124, .263, -.53, .86, -.22);
  ball(flower, 0x5d922e, .079, .083, -.009, .048, .115, .026, -.63, 7);
  ball(flower, 0x97b932, -.037, .107, -.012, .039, .099, .026, .25, 7);
  for (let i = 0; i < 6; i++) {
    const a = i * pi / 3;
    ball(flower, 0xfffced, -.069 * Math.sin(a), .069 * Math.cos(a), .012, .041, .061, .03, a, 6);
  }
  ball(flower, 0xff9f21, 0, 0, .042, .052, .052, .031);
}

function farmerHead(h) {
  ball(h, skin, 0, -.008, .027, .432, .381, .392, 0, 22);
  ball(h, 0x693826, 0, .012, -.078, .449, .407, .391, 0, 16);
  for (const s of pair) {
    ball(h, skin, s * .415, -.057, .06, .081, .091, .067);
    ball(h, 0x7f4025, s * .36, .078, .17, .079, .182, .106, -.28 * s);
    ball(h, 0x743921, s * .299, .169, .24, .109, .128, .105, .64 * s);
    ball(h, 0xff8575, s * .258, -.071, .332, .072, .038, .021, 0, 10).rotation.y = s * .64;
    ball(h, 0x74381e, s * .295, -.139, -.237, .127, .158, .116, -.3 * s);
  }
  for (let i = -2; i <= 2; i++) {
    ball(h, i % 2 ? 0x834321 : 0x793a1f, .131 * i, .164, .318 - .017 * i * i, .107, .13, .084, -.37 + .27 * i);
  }
  for (const s of pair) {
    ball(h, 0x6a3623, .037 * s, -.104, .404, .045, .012, .011, s * .41, 7);
  }
  ball(h, 0xffab7a, 0, -.049, .413, .032, .022, .019);
  strawHat(h);
}

function farmerBody(b) {
  ball(b, cream, 0, .592, 0, .253, .245, .194, 0, 12);
  ball(b, denim, 0, .423, -.011, .257, .168, .212, 0, 12);
  box(b, 0x357eb7, 0, .542, .153, .309, .214, .094, .03);
  for (const s of pair) {
    box(b, denim, s * .151, .672, .139, .059, .217, .051, .013, -.42, -s * .23);
    ball(b, gold, s * .143, .613, .194, .025, .025, .015, 0, 7);
    box(b, 0x98562a, s * .198, .667, -.075, .061, .214, .077, .015, .33, s * .15);
  }
  box(b, 0x295f9a, 0, .518, .2, .147, .082, .019, .007);
  ball(b, red, 0, .773, -.004, .274, .088, .228, 0, 14);
  ball(b, 0xdf3224, -.019, .721, .169, .082, .087, .058, -.5);
  ball(b, red, .253, .698, -.161, .074, .167, .057, .91);
  box(b, 0x994820, 0, .522, -.221, .408, .363, .199, .067);
  box(b, 0xcf752b, 0, .535, -.246, .385, .313, .182, .056);
  box(b, 0xf39b37, 0, .609, -.303, .398, .159, .105, .044);
  box(b, boot, 0, .537, -.36, .069, .113, .023, .008);
  box(b, 0xffdc6a, 0, .516, -.376, .057, .045, .014, .006);
}

function bearHead(h) {
  ball(h, fur, 0, 0, 0, .461, .396, .392, 0, 20);
  for (const s of pair) {
    ball(h, fur, .35 * s, .274, -.071, .164, .165, .122, 0, 12);
    ball(h, 0xffb384, .355 * s, .284, .006, .1, .099, .053);
    ball(h, 0xf58563, .287 * s, -.079, .306, .067, .043, .023, 0, 10).rotation.y = s * .6;
    ball(h, cream, .162 * s, .107, .348, .05, .023, .026, .11 * s, 8);
  }
  ball(h, 0xffda9a, 0, -.096, .353, .186, .137, .094, 0, 14);
  ball(h, dark, 0, -.043, .44, .068, .049, .032, 0, 10);
  for (const s of pair) ball(h, dark, s * .037, -.119, .445, .046, .012, .01, s * .39, 8);
  drum(h, dark, 0, -.092, .449, .009, .009, .078, 6);
  const hat = attach(h, new T.Group(), -.042, .316, .046, -.119, -.15, .163);
  ball(hat, 0x278775, 0, .011, .171, .28, .037, .26, 0, 12);
  ball(hat, mint, 0, .055, 0, .309, .149, .295, 0, 14);
  ball(hat, 0xfcb329, 0, .201, 0, .05, .029, .049);
  ball(hat, cream, 0, .096, .267, .073, .063, .026);
  ball(hat, mint, 0, .098, .29, .026, .049, .012, -.61);
}

function bearBody(b) {
  ball(b, fur, 0, .449, 0, .333, .365, .274, 0, 16);
  ball(b, fur, 0, .279, -.253, .109, .107, .101);
  drum(b, mint, 0, .394, .008, .334, .369, .305, 16).scale.z = .87;
  drum(b, 0x207864, 0, .537, .008, .338, .344, .031, 16).scale.z = .87;
  box(b, mint, 0, .539, .205, .356, .222, .109, .046, -.38);
  box(b, 0x17705e, 0, .368, .312, .255, .133, .039, .018, -.095);
  for (const s of pair) ball(b, 0xffecb2, s * .031, .37, .335, .02, .043, .009, -s * .82, 7);
  for (const s of pair) {
    box(b, mint, s * .155, .636, .165, .067, .216, .05, .018, -.65);
    ball(b, gold, s * .146, .574, .258, .023, .023, .013, 0, 7);
    ball(b, 0xffbe38, s * .082, .671, .233, .085, .059, .044, s * .23);
  }
  ball(b, 0xe47c26, 0, .672, .25, .047, .046, .04);
}

function makeTools(arm) {
  const tools = {};
  for (const key of ['hoe', 'axe', 'pick', 'water']) {
    tools[key] = part(arm, 0, -.326, .04, g => {
      if (key === 'water') {
        drum(g, 0x37bec9, -.047, -.202, .098, .128, .138, .223, 12, pi / 2);
        drum(g, 0xa3f2e8, -.047, -.202, .218, .139, .139, .028, 12, pi / 2);
        drum(g, 0x298eaa, -.047, -.202, .231, .113, .113, .011, 12, pi / 2);
        drum(g, 0x4bcedb, -.047, -.409, .112, .062, .039, .268, 9, -.46);
        drum(g, 0xffbf35, -.047, -.554, .181, .04, .072, .065, 9, -.46);
        sketch(g, new T.TorusGeometry(.091, .025, 5, 12), 0x278fab, -.047, -.044, .058, 0, pi / 2);
      } else {
        drum(g, 0xbd7633, 0, -.244, 0, .035, .037, .754, 8);
        drum(g, 0x6a4935, 0, .06, 0, .041, .042, .093, 8);
        const head = attach(g, new T.Group(), 0, -.545, 0, key === 'hoe' ? .34 : 0);
        box(head, 0x586879, 0, 0, 0, .111, .116, .191, .015);
        if (key === 'pick') {
          for (const s of pair) drum(head, 0x88a1b2, 0, .026, s * .16, 0, .068, .273, 7, s * 1.31);
        } else {
          const w = key === 'axe' ? .075 : .22;
          box(head, 0x7793a7, 0, 0, -.115, w, .23 - .69 * w, .147, .019);
          box(head, 0xd2ebed, 0, 0, -.195, w, .25 - .69 * w, .044, .014);
        }
      }
    });
    tools[key].visible = false;
  }
  return tools;
}

function actor(isBear) {
  const root = new T.Group();
  const body = part(root, 0, 0, 0, isBear ? bearBody : farmerBody);
  const head = part(body, 0, isBear ? 1.022 : 1.146, 0, isBear ? bearHead : farmerHead);
  const eyes = part(head, 0, isBear ? .018 : -.016, 0, g => {
    for (const s of pair) {
      const x = (isBear ? .171 : .161) * s;
      const z = isBear ? .365 : .389;
      ball(g, dark, x, 0, z, .041, isBear ? .047 : .059, .026, 0, 10);
      ball(g, 0xfff9ec, x - .008, .018, z + .022, .013, .014, .01, 0, 7);
    }
  });
  const arms = [], legs = [];
  for (const s of pair) {
    arms.push(part(body, (isBear ? .279 : .222) * s, isBear ? .584 : .683, 0, g => {
      if (isBear) {
        ball(g, fur, 0, -.153, 0, .113, .212, .116, 0, 11);
        ball(g, 0xedb373, 0, -.257, .068, .065, .081, .031);
      } else {
        ball(g, cream, 0, -.109, 0, .101, .179, .113);
        drum(g, 0xf9d58b, 0, -.207, .014, .096, .09, .061, 10);
        ball(g, skin, 0, -.29, .043, .091, .105, .094);
      }
    }));
    legs.push(part(body, (isBear ? .168 : .129) * s, .33, 0, g => {
      if (isBear) {
        ball(g, fur, 0, -.154, .025, .132, .179, .163, 0, 12);
      } else {
        ball(g, denim, 0, -.074, 0, .123, .144, .127);
        drum(g, 0x67a5cb, 0, -.135, 0, .128, .12, .07);
        drum(g, 0xa75423, 0, -.21, 0, .105, .101, .109);
        box(g, boot, 0, -.247, .049, .213, .145, .294, .061);
        box(g, 0x562d24, 0, -.305, .043, .218, .051, .303, .022);
      }
    }));
  }
  const tools = isBear ? {} : makeTools(arms[0]);
  root.userData.animate = (t, walk = 0, action = 0, tool = '') => {
    const clock = t * 11.5;
    const swing = Math.sin(clock) * walk;
    const breath = Math.sin(t * 2.57);
    const strike = Math.sin(pi * action);
    const reach = strike * strike;
    const wave = isBear ? Math.max(0, Math.sin(t * .97 + .4)) ** 7 : 0;
    body.position.y = Math.abs(Math.sin(clock)) * .058 * walk + .008 * (1 + breath) - .042 * reach;
    body.rotation.x = .062 * walk + .19 * reach;
    body.rotation.y = .097 * swing;
    head.rotation.x = -.19 - .022 * breath - .055 * walk + .093 * strike;
    head.rotation.y = -.11 * swing + Math.sin(t * 1.31) * .065 * (1 - walk);
    head.rotation.z = .024 * Math.sin(t * 1.8) - .043 * swing + .096 * wave;
    const blink = (t + (isBear ? 2.3 : .71)) % 3.83;
    eyes.scale.y = Math.min(1, .09 + 10 * Math.abs(blink - .095));
    for (let i = 0; i < 2; i++) {
      const side = pair[i];
      legs[i].rotation.x = side * .67 * swing;
      arms[i].rotation.z = side * (.185 + .027 * breath + .16 * walk + (i ? 0 : wave * (2.24 + .34 * Math.sin(14 * t))));
      arms[i].rotation.x = -side * .61 * swing * (1 - strike) - .092 - (i ? .76 : 1.06) * strike;
    }
    for (const key in tools) tools[key].visible = tool === key && action > .06 && action < .91;
    if (tools[tool] && action > 0) {
      const windUp = Math.min(action / .23, 1);
      const follow = Math.max(0, Math.min((action - .23) / .36, 1));
      const release = Math.max(0, (action - .59) / .41);
      arms[0].rotation.x = -.092 - (tool === 'water' ? 1.04 * strike : (2 * windUp - 1.1 * follow * follow) * (1 - release));
    }
  };
  root.userData.animate(0);
  return root;
}

export function farmer() { return actor(false); }
export function bear() { return actor(true); }
