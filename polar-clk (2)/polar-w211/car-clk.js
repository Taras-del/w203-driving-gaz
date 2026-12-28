// The real car: 2003 Mercedes-Benz CLK 55 AMG (assets/clk55.glb).
(() => {
  shell.clear(); cab.clear();                       // remove the old box car and cockpit
  wheels.forEach(w => car.remove(w.g)); wheels.length = 0;
  const say = t => { const e = document.querySelector('#loading'); e.textContent = t; e.hidden = !t; };
  say('Loading CLK 55 AMG…');
  const V = () => new T.Vector3(), boxOf = o => new T.Box3().setFromObject(o);
  let paintMat, steerPivot, axis, eye, brakeMats = [];

  new T.GLTFLoader().load('assets/clk55.glb', gltf => {
    const root = new T.Group(), scn = gltf.scene; root.add(scn);
    const size = boxOf(scn).getSize(V());
    scn.rotation.y = PI;                              // the model faces +z, the game drives to -z
    scn.scale.setScalar(4.638 / size.z);              // real CLK length, same scale on all axes
    const b = boxOf(scn), c = b.getCenter(V());
    scn.position.set(-c.x, -b.min.y, -c.z); root.updateMatrixWorld(true);

    const rims = [], steering = [], tires = [];
    scn.traverse(o => {
      if (!o.isMesh) return;
      const name = o.name + ' ' + o.parent.name, m = o.material, mn = m.name;
      if (/steering_wheel/.test(name)) steering.push(o);
      else if (/lod0_wheel_/.test(name)) rims.push(o);
      if (mn === 'tire') tires.push(o);
      o.castShadow = !/INT_|glass|Window/i.test(mn);
      if (mn === 'CarPaint') {
        paintMat = m; m.map = null; m.metalness = .8; m.roughness = .3; m.envMapIntensity = 1.1;
        if ('clearcoat' in m) { m.clearcoat = 1; m.clearcoatRoughness = .08; }
      } else if (/Window|Light_glass|Glass_light/.test(mn)) {
        if ('transmission' in m) m.transmission = 0;
        m.transparent = true; m.opacity = .22; m.depthWrite = false; m.roughness = .05; m.envMapIntensity = 2;
      } else if (/EXT_Metal|mirrors/.test(mn)) { m.roughness = .15; m.metalness = 1; m.envMapIntensity = 1.6; }
      if (/tail_light|glass_red/.test(name)) {
        o.material = o.material.clone(); o.material.emissive.set(0xaa0010); brakeMats.push(o.material);
      } else if (/head_light/.test(name)) {
        o.material = o.material.clone(); o.material.emissive.set(0x8899aa);
      }
    });

    // four wheels: rims are separate parts, tires are one mesh that we split in four
    const corners = [[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([sx, sz]) => {
      const mine = rims.filter(o => { const p = boxOf(o).getCenter(V()); return Math.sign(p.x) === sx && Math.sign(p.z) === sz; });
      const box = new T.Box3(); mine.forEach(o => box.union(boxOf(o)));
      const g = new T.Group(), s = new T.Group(); box.getCenter(g.position); g.add(s); root.add(g); g.updateMatrixWorld(true);
      mine.forEach(o => s.attach(o));
      return { g, s, front: sz < 0, sx, sz };
    });
    tires.forEach(tire => {
      const geo = tire.geometry.index ? tire.geometry.toNonIndexed() : tire.geometry.clone();
      geo.applyMatrix4(tire.matrixWorld);
      const P = geo.attributes.position;
      corners.forEach(w => {
        const out = { position: [], normal: [], uv: [] };
        for (let i = 0; i < P.count; i += 3) {
          if (Math.sign(P.getX(i) + P.getX(i + 1) + P.getX(i + 2)) !== w.sx || Math.sign(P.getZ(i) + P.getZ(i + 1) + P.getZ(i + 2)) !== w.sz) continue;
          for (let k = i; k < i + 3; k++) for (const n in out) {
            const a = geo.attributes[n]; if (!a) continue;
            out[n].push(a.getX(k), a.getY(k)); if (a.itemSize > 2) out[n].push(a.getZ(k));
          }
        }
        const part = new T.BufferGeometry();
        for (const n in out) if (out[n].length) part.setAttribute(n, new T.Float32BufferAttribute(out[n], n === 'uv' ? 2 : 3));
        part.translate(-w.g.position.x, -w.g.position.y, -w.g.position.z);
        w.s.add(new T.Mesh(part, tire.material));
      });
      tire.parent.remove(tire);
    });
    wheels.push(...corners);

    // steering wheel: turn it around its own tilted column
    const box = new T.Box3(); steering.forEach(o => box.union(boxOf(o)));
    steerPivot = new T.Group(); box.getCenter(steerPivot.position); root.add(steerPivot); steerPivot.updateMatrixWorld(true);
    const rim = steering.reduce((a, o) => o.geometry.attributes.position.count > a.geometry.attributes.position.count ? o : a);
    const rp = rim.geometry.attributes.position, mid = boxOf(rim).getCenter(V()), p = V();
    let yy = 0, zz = 0, yz = 0;
    for (let i = 0; i < rp.count; i++) { p.fromBufferAttribute(rp, i).applyMatrix4(rim.matrixWorld).sub(mid); yy += p.y * p.y; zz += p.z * p.z; yz += p.y * p.z; }
    const a = .5 * Math.atan2(2 * yz, yy - zz);
    axis = new T.Vector3(0, -Math.sin(a), Math.cos(a)); if (axis.z < 0) axis.negate();
    steering.forEach(o => steerPivot.attach(o));
    eye = steerPivot.position.clone().add(new T.Vector3(0, .27, .47));
    car.add(root); say('');
  }, undefined, () => say('Car model did not load. Start the local server (see README).'));

  window.carFrame = () => {
    if (!eye) return;
    wheels.forEach(w => w.g.visible = true);
    steerPivot.quaternion.setFromAxisAngle(axis, steer * 2.3);
    paintMat.color.setHex(+document.querySelector('#paint').value);
    const braking = run && (key.ArrowDown || (view !== 3 && key.KeyS));
    brakeMats.forEach(m => m.emissiveIntensity = braking ? 2 : .5);
    if (run && view === 0) { car.updateMatrixWorld(true); cam.position.copy(car.localToWorld(v.copy(eye))); cam.lookAt(car.localToWorld(v.set(eye.x, eye.y - .2, eye.z - 3))); }
  };
})();
