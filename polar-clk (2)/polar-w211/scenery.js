// Detailed winter scenery: sky, mountains, pines, road and snow materials, guardrails, lamps.
(() => {
  const HAZE = new T.Color(0x34496b);
  let seed = 1; const R1 = () => rnd(seed++);
  scene.background = HAZE; scene.fog.color.copy(HAZE); scene.fog.density = .0085;
  R.toneMappingExposure = 1.15;

  // sky dome with stars
  const [skyT] = tex(2048, 1024, g => {
    const q = g.createLinearGradient(0, 0, 0, 512);
    q.addColorStop(0, '#050a18'); q.addColorStop(.6, '#152647'); q.addColorStop(1, '#4a6288');
    g.fillStyle = q; g.fillRect(0, 0, 2048, 1024); g.fillStyle = '#34496b'; g.fillRect(0, 512, 2048, 512);
    for (let i = 0; i < 1600; i++) { g.fillStyle = `rgba(230,240,255,${R1()})`; g.fillRect(R1() * 2048, R1() * 420, 1.5, 1.5); }
  });
  const dome = new T.Mesh(new T.SphereGeometry(900, 32, 24), new T.MeshBasicMaterial({ map: skyT, side: T.BackSide, fog: false, depthWrite: false }));
  dome.renderOrder = -1;

  // reflections come from the sky itself
  const envScene = new T.Scene(); envScene.add(dome.clone());
  scene.environment = new T.PMREMGenerator(R).fromScene(envScene, 0, 1, 1000).texture;

  // ridged mountain ranges with snow and rock
  function range(radius, height, haze, phase) {
    const g = new T.PlaneGeometry(1, 1, 360, 24), p = g.attributes.position, col = [];
    const uv = g.attributes.uv;
    for (let i = 0; i < p.count; i++) {
      const u = uv.getX(i), v = uv.getY(i), a = u * PI * 2;
      const n = k => 1 - Math.abs(Math.sin(a * k + phase * k));
      const peak = height * (.25 + .4 * n(4) + .22 * n(11) + .13 * n(29));
      const rough = (rnd(i * 3.1 + phase) - .5) * height * .07 * Math.sin(v * PI);
      const r = radius + (v - .5) * 170 + rough;
      const y = peak * Math.pow(Math.sin(v * PI * .5), 1.5) + rough - 4;
      p.setXYZ(i, Math.cos(a) * r, y, Math.sin(a) * r);
      const snowy = y / height + (rnd(i) - .5) * .35 > .3;
      const c = new T.Color(snowy ? 0xc3d4ee : 0x29364c).lerp(HAZE, haze + (1 - v) * .3);
      col.push(c.r, c.g, c.b);
    }
    g.setAttribute('color', new T.Float32BufferAttribute(col, 3));
    const flat = g.toNonIndexed(); flat.computeVertexNormals();
    const n = flat.attributes.normal, c = flat.attributes.color;
    for (let i = 0; i < n.count; i++) { // baked moonlight
      const s = .65 + .55 * Math.abs(n.getX(i) * .8 + n.getY(i) * .3);
      c.setXYZ(i, c.getX(i) * s, c.getY(i) * s, c.getZ(i) * s);
    }
    return new T.Mesh(flat, new T.MeshBasicMaterial({ vertexColors: true, fog: false, side: T.DoubleSide }));
  }
  sky.clear(); sky.add(dome, range(720, 230, .5, 1.3), range(520, 120, .25, 4.1));

  // layered pines: drooping jagged branches, snow on the outer tips
  function pineGeometry() {
    const pos = [], col = [], dark = new T.Color(0x10291f), snow = new T.Color(0xcfdcec);
    const put = (v, c) => { pos.push(...v); col.push(c.r, c.g, c.b); };
    const tiers = 9, sides = 18;
    for (let t = 0; t < tiers; t++) {
      const y = -2.1 + t * .55, r = 2.1 * (1 - t / (tiers + .6));
      const ring = [];
      for (let i = 0; i < sides; i++) {
        const a = (i + t * .37) / sides * PI * 2, k = r * (i % 2 ? .55 : .9 + R1() * .25);
        ring.push([Math.cos(a) * k, y - (i % 2 ? 0 : .22), Math.sin(a) * k]);
      }
      for (let i = 0; i < sides; i++) {
        const a = ring[i], b = ring[(i + 1) % sides], top = [0, y + 1.05, 0];
        put(top, dark); put(b, i % 2 ? snow : dark); put(a, i % 2 ? dark : snow);
      }
    }
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
    g.setAttribute('color', new T.Float32BufferAttribute(col, 3));
    g.computeVertexNormals(); return g;
  }
  pine.geometry = pineGeometry(); pine.material = M(0xffffff, .9, 0, { vertexColors: true, side: T.DoubleSide });
  pine.castShadow = trunk.castShadow = true; cap.visible = false;

  // surface textures
  function noise(size, base, spread, extra) {
    const [t, g] = tex(size, size, g => {
      g.fillStyle = base; g.fillRect(0, 0, size, size);
      for (let i = 0; i < size * size / 5; i++) {
        g.fillStyle = `rgba(${R1() < .5 ? '0,0,0' : '255,255,255'},${R1() * spread})`;
        g.fillRect(R1() * size, R1() * size, 2, 2);
      }
      if (extra) extra(g);
    });
    t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 8; return [t, g];
  }
  function normals(source, strength) {
    const s = source.width, d = source.getContext('2d').getImageData(0, 0, s, s).data;
    const [t] = tex(s, s, g => {
      const out = g.createImageData(s, s), h = (x, y) => d[(((y + s) % s) * s + (x + s) % s) * 4] / 255;
      for (let y = 0; y < s; y++) for (let x = 0; x < s; x++) {
        const nx = (h(x - 1, y) - h(x + 1, y)) * strength, ny = (h(x, y + 1) - h(x, y - 1)) * strength;
        const l = Math.hypot(nx, ny, 1), i = (y * s + x) * 4;
        out.data.set([nx / l * 127 + 128, ny / l * 127 + 128, 127 / l + 128, 255], i);
      }
      g.putImageData(out, 0, 0);
    });
    t.encoding = T.LinearEncoding; t.wrapS = t.wrapT = T.RepeatWrapping; return t;
  }
  const [asphalt] = noise(512, '#2b2f36', .3, g => {
    for (const x of [0, 236, 482]) { // packed snow: edges and centre
      for (let i = 0; i < 2600; i++) { g.fillStyle = `rgba(205,218,235,${R1() * .35})`; g.fillRect(x + R1() * 34 - 3, R1() * 512, 2 + R1() * 6, 2 + R1() * 6); }
    }
    g.fillStyle = 'rgba(8,10,14,.35)'; for (const x of [110, 190, 300, 380]) g.fillRect(x, 0, 30, 512);
    g.fillStyle = '#b9bfc6'; g.fillRect(253, 0, 6, 230);
  });
  asphalt.repeat.set(1, 55);
  const roadN = normals(asphalt.image, .5);
  Object.assign(roadM, { map: asphalt, normalMap: roadN, roughness: .32, metalness: .15 }); roadM.color.set(0xffffff);
  const [snowT] = noise(256, '#c9d6ea', .12, g => {
    for (let i = 0; i < 90; i++) { const x = R1() * 256, y = R1() * 256, r = 6 + R1() * 24, q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, 'rgba(255,255,255,.3)'); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.fillRect(x - r, y - r, r * 2, r * 2); }
  });
  snowT.repeat.set(200, 200);
  ground.material = M(0xffffff, .85, 0, { map: snowT, normalMap: normals(snowT.image, 3) });
  snowM.color.set(0xc4d3ea);
  scene.children.forEach(o => { if (o.material && o.material.color && o.material.color.getHex() === 0x768399) o.visible = false; });

  // snow drifts, guardrails
  const rock = new T.IcosahedronGeometry(1, 3), rp = rock.attributes.position;
  for (let i = 0; i < rp.count; i++) { const x = rp.getX(i), y = rp.getY(i), z = rp.getZ(i), k = 1 + .22 * Math.sin(x * 5 + z * 3) * Math.sin(y * 4 + x * 2); rp.setXYZ(i, x * k * 1.6, y * k * .45, z * k * 1.3); }
  rock.computeVertexNormals();
  const drifts = inst(rock, snowM, 160), posts = inst(B(.12, .85, .12), M(0x59616b, .4, .8), 160);
  const rails = inst(B(.08, .28, 4.05), M(0x9aa4b0, .3, .9), 160);
  drifts.receiveShadow = true;

  // lamp halos and real light from the nearest lamps
  const [halo] = tex(64, 64, g => { const q = g.createRadialGradient(32, 32, 0, 32, 32, 32); q.addColorStop(0, '#fff'); q.addColorStop(.2, 'rgba(255,190,110,.6)'); q.addColorStop(1, 'rgba(255,160,80,0)'); g.fillStyle = q; g.fillRect(0, 0, 64, 64); });
  const lamps = [0, 1, 2].map(() => {
    const l = new T.PointLight(0xffae55, 2.2, 26, 1.6), s = new T.Sprite(new T.SpriteMaterial({ map: halo, blending: T.AdditiveBlending, depthWrite: false }));
    s.scale.set(4, 4, 1); scene.add(l, s); return [l, s];
  });
  lights.forEach(l => { l.intensity = 3.2; l.distance = 120; });
  moon.intensity = .95;

  let done;
  window.sceneryFrame = () => {
    const p = car.position;
    snowT.offset.set(p.x / 7, -p.z / 7);
    lamps.forEach(([l, s], i) => { const z = (Math.round(p.z / 40) + 1 - i) * 40, x = road(z) + 6.4; l.position.set(x, 5.7, z); s.position.set(x, 6, z); });
    if (chunk === done) return; done = chunk;
    for (let i = 0; i < 160; i++) {
      const k = Math.floor(-chunk / 4) - 30 + i, z = -k * 4, side = k % 2 ? 1 : -1;
      put(drifts, i, road(z) + side * (6.8 + rnd(k) * 5), .1, z, .5 + rnd(k + 2), rnd(k + 5) * 6);
      const x = road(z) - 5.1, yaw = Math.atan((road(z + 2) - road(z - 2)) / 4);
      put(posts, i, x, .55, z); put(rails, i, x + .08, .82, z, 1, yaw);
    }
  };
})();
