import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { gap, gripAngle, home, loadArm, maxGrip } from './rm65-model';

export async function startViewer() {
  const root = document.querySelector<HTMLElement>('.viewer')!;
  const canvas = root.querySelector('canvas')!;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(34, 1, 0.001, 15);
  camera.up.set(0, 0, 1);
  const orbit = new OrbitControls(camera, canvas);
  orbit.enablePan = false;
  const render = () => renderer.render(scene, camera);
  orbit.addEventListener('change', render);

  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(3, 3),
    new THREE.ShadowMaterial({ color: 0x26539a, opacity: 0.19 })
  );
  floor.receiveShadow = true;
  const grid = new THREE.GridHelper(2, 40, 0x89b3ee, 0xb6d3f5);
  grid.rotation.x = Math.PI / 2;
  grid.material.transparent = true;
  grid.material.opacity = 0.48;
  grid.position.z = -0.0005;
  scene.add(floor, grid);
  const key = new THREE.DirectionalLight(0xfff9f0, 2.15);
  key.position.set(2,-3,4);
  key.castShadow = true;
  key.shadow.mapSize.set(1024,1024);
  Object.assign(key.shadow.camera, {left:-0.85,right:0.85,top:1.1,bottom:-0.65,near:2,far:8});
  const rim = new THREE.DirectionalLight(0xd3e3ff, 1.75);
  rim.position.set(-2,3,2);
  scene.add(key, rim, new THREE.HemisphereLight(0xf8faff, 0xa4b8d8, 1.75));

  const robot = await loadArm();
  scene.add(robot.base);
  const cube = new THREE.Mesh(new THREE.BoxGeometry(0.04,0.04,0.04),
    new THREE.MeshStandardMaterial({ color:0xff9126, roughness:0.6 }));
  cube.castShadow = true;
  cube.visible = false;
  scene.add(cube);
  const ring = new THREE.Mesh(
    new THREE.RingGeometry(0.044, 0.052, 64),
    new THREE.MeshBasicMaterial({ color: 0x175dee, side: THREE.DoubleSide })
  );
  ring.visible = false;
  scene.add(ring);
  const model = root.closest<HTMLElement>('#model')!;
  const panel = root.querySelector<HTMLElement>('.panel')!;
  const physics = root.querySelector<HTMLElement>('.physics')!;
  const presets = root.querySelectorAll<HTMLButtonElement>('[data-view]');
  const assembly = root.querySelector<HTMLElement>('.assembly')!;
  const gripActions = root.querySelector<HTMLElement>('.grip-actions')!;
  const hint = root.querySelector<HTMLElement>('.hint')!;
  const explode = root.querySelector<HTMLButtonElement>('.explode')!;
  const inputs = Array.from(panel.querySelectorAll('input'));
  const outputs = panel.querySelectorAll('output');
  const motion = root.querySelector<HTMLButtonElement>('.motion')!;
  inputs[6].max = (gap(maxGrip) * 1000).toFixed(1);

  let view = 'arm';
  let manual = false;
  let separation = 0;
  let values = home.slice();

  function target() {
    if (view === 'arm') {
      if (manual) return new THREE.Vector3(0.175, 0, 0.228);
      if (cube.visible) return new THREE.Vector3(0.18, 0, 0.27);
      return new THREE.Box3().setFromObject(robot.base).getCenter(new THREE.Vector3());
    }
    const depth = view === 'gripper' ? 0.07 : 0.011 + separation * 1.5;
    return robot.wrist.localToWorld(new THREE.Vector3(0, 0, depth));
  }

  function fit() {
    orbit.target.copy(target());
    const full = view === 'arm';
    floor.visible = grid.visible = full;
    const offset = cube.visible ? new THREE.Vector3(1, -0.67, 0.48) : new THREE.Vector3(0.59, -1, 0.47);
    // Look across the sweep so neither station hides behind the arm at pickup.
    if (manual) offset.set(1, 0.12, 0.5);
    if (!full) {
      offset.set(-1, -0.62, view === 'gripper' ? -0.18 : -0.31)
        .applyQuaternion(robot.wrist.getWorldQuaternion(new THREE.Quaternion()));
    }
    const armDistance = manual ? 1.26 : cube.visible ? 1.52 : 1.45;
    const distance = full ? armDistance : view === 'gripper' ? 0.43 : 0.225;
    orbit.minDistance = full ? 0.24 : 0.065;
    orbit.maxDistance = full ? 3.5 : 1.2;
    orbit.maxPolarAngle = full ? Math.PI / 2 : Math.PI;
    camera.position.copy(orbit.target).add(offset.setLength(distance));
    orbit.update();
    render();
  }
  root.querySelector<HTMLButtonElement>('.fit')!.onclick = fit;

  // Keep the camera locked to the moving wrist in both detail views.
  function follow() {
    if (view !== 'arm') {
      const next = target();
      camera.position.add(next.clone().sub(orbit.target));
      orbit.target.copy(next);
      orbit.update();
    }
    render();
  }

  function pose(next: number[], carry = false) {
    values = next;
    robot.pose(values);
    if (carry) {
      cube.position.copy(robot.graspCenter());
      cube.rotation.z = THREE.MathUtils.degToRad(values[0]);
    }
    inputs.forEach((input,i) => {
      const amount = i === 6 ? gap(values[i]) * 1000 : values[i];
      input.value = amount.toFixed(1);
      const fraction = (input.valueAsNumber - Number(input.min)) / (Number(input.max) - Number(input.min));
      input.style.setProperty('--pct', (fraction * 100) + '%');
      outputs[i].value = Number(input.value) + (i === 6 ? ' mm' : '°');
    });
    follow();
  }

  let detailFrame = 0;
  function transition(from: number, to: number, update: (v: number) => void) {
    cancelAnimationFrame(detailFrame);
    const start = performance.now();
    const duration = matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 460;
    function tick(now: number) {
      const t = duration ? THREE.MathUtils.clamp((now - start) / duration, 0, 1) : 1;
      update(THREE.MathUtils.lerp(from, to, (1-Math.cos(t*Math.PI))/2));
      if (t < 1) detailFrame = requestAnimationFrame(tick);
    }
    tick(start);
  }
  function spread(distance: number) {
    separation = distance;
    robot.separate(distance);
    explode.setAttribute('aria-pressed', String(distance > 0));
    explode.querySelector('span')!.textContent = distance > 0 ? 'Assemble' : 'Separate plates';
    follow();
  }
  explode.onclick = () => transition(separation, separation ? 0 : 0.022, spread);
  for (const button of gripActions.querySelectorAll('button')) {
    button.onclick = () => {
      stop();
      transition(values[6], button.dataset.grip === 'open' ? maxGrip : 0,
        q => pose([...values.slice(0, 6), q]));
    };
  }

  function selectView(next: string) {
    view = next;
    cancelAnimationFrame(detailFrame);
    for (const button of presets) button.setAttribute('aria-pressed', String(button.dataset.view === view));
    assembly.hidden = view !== 'flange';
    gripActions.hidden = view !== 'gripper' || cube.visible || manual;
    hint.hidden = view !== 'arm' || cube.visible || manual;
    if (view !== 'flange' && separation) spread(0);
    fit();
  }
  for (const button of presets) button.onclick = () => {
    if (button.dataset.view === 'flange') stop();
    selectView(button.dataset.view!);
  };

  let demoFrame = 0;
  function stop() {
    if (view === 'gripper') cancelAnimationFrame(detailFrame);
    if (!demoFrame) return;
    cancelAnimationFrame(demoFrame);
    demoFrame = 0;
    cube.visible = false;
    motion.querySelector('span')!.textContent = 'Run demo';
    motion.classList.remove('running');
    hint.hidden = view !== 'arm';
    gripActions.hidden = view !== 'gripper';
    if (view === 'arm') fit();
    else render();
  }
  for (const [i,input] of inputs.entries()) {
    input.oninput = () => {
      stop();
      const next = values.slice();
      next[i] = i === 6 ? gripAngle(input.valueAsNumber / 1000) : input.valueAsNumber;
      pose(next);
    };
    if (i < 6) {
      input.onfocus = () => { robot.pivots[i].material.emissive.setHex(0x194ea4); render(); };
      input.onblur = () => { robot.pivots[i].material.emissive.setHex(0); render(); };
    }
  }
  panel.querySelector<HTMLButtonElement>('.reset')!.onclick = () => {
    stop();
    pose(home);
    selectView('arm');
  };

  motion.onclick = () => {
    if (demoFrame) return stop();
    cube.visible = true;
    selectView('arm');
    const open = gripAngle(0.06);
    const hold = gripAngle(0.04);
    // MuJoCo FK: pad midpoint at 160 mm / 20 mm with a 40 mm gap.
    const hover = (yaw: number, q: number) => [yaw,37.37182,49.21772,0,93.41046,0,q];
    const down = (yaw: number, q: number) => [yaw,45.43893,74.14864,0,60.41243,0,q];
    const poses = [
      home, hover(-28,open), down(-28,open), down(-28,hold),
      hover(-28,hold), hover(28,hold), down(28,hold), down(28,open), hover(28,open), home
    ];
    // Scripted kinematics. The block follows the pad midpoint only during transport.
    function place(yaw: number) {
      robot.pose(down(yaw,hold));
      const point = robot.graspCenter();
      point.z = 0.02;
      return point;
    }
    const pick = place(-28);
    const drop = place(28);
    const start = performance.now();
    function tick(now: number) {
      const progress = Math.max(0, now-start) / 900;
      const i = Math.floor(progress);
      if (i >= poses.length - 1 || root.closest('[hidden]')) {
        pose(home);
        stop();
        return;
      }
      const weight = (1-Math.cos(Math.PI*(progress-i))) / 2;
      const next = poses[i].map((v,j) => THREE.MathUtils.lerp(v,poses[i+1][j],weight));
      const carry = i >= 3 && i < 6;
      if (!carry) {
        cube.position.copy(i < 3 ? pick : drop);
        cube.rotation.z = THREE.MathUtils.degToRad(i < 3 ? -28 : 28);
      }
      pose(next, carry);
      demoFrame = requestAnimationFrame(tick);
    }
    motion.querySelector('span')!.textContent = 'Stop demo';
    motion.classList.add('running');
    tick(start);
  };
  new ResizeObserver(() => {
    const {clientWidth:w,clientHeight:h} = canvas;
    if (!w || !h) return;
    renderer.setSize(w,h,false);
    camera.aspect = w/h;
    camera.updateProjectionMatrix();
    render();
  }).observe(canvas);
  // Manual mode reads all poses from the solver, including the free cube.
  function drawSimulation(q: Float64Array) {
    const angles = Array.from(q.subarray(0, 6), radians => THREE.MathUtils.radToDeg(radians));
    robot.pose([...angles, q[6]]);
    cube.position.fromArray(q, 12);
    cube.quaternion.set(q[16], q[17], q[18], q[15]);
    follow();
  }

  let task: Awaited<ReturnType<typeof import('./rm65-task').loadTask>> | undefined;
  let loading = false;
  const retry = physics.querySelector<HTMLButtonElement>('.retry')!;
  async function enablePhysics() {
    if (loading) return;
    if (!task) {
      loading = true;
      const status = physics.querySelector<HTMLElement>('.guide')!;
      status.textContent = 'Loading MuJoCo…';
      retry.hidden = true;
      try {
        const { loadTask } = await import('./rm65-task');
        task = await loadTask(physics, drawSimulation);
        ring.position.set(task.goal[0], task.goal[1], 0.0005);
      } catch (error) {
        console.error(error);
        status.textContent = 'MuJoCo could not load. Try again or use the 3D preview.';
        retry.hidden = false;
        return;
      } finally {
        loading = false;
      }
    }
    if (!manual) return;
    cube.visible = ring.visible = true;
    task.setActive(true);
    // Reveal the extra readouts without pulling visitors back after a slow download.
    const bounds = root.getBoundingClientRect();
    if (bounds.top > 0 && bounds.top < innerHeight && bounds.bottom > innerHeight) {
      root.scrollIntoView({ block: 'nearest' });
    }
  }
  retry.onclick = enablePhysics;
  function changeMode() {
    stop();
    task?.setActive(false);
    manual = model.dataset.mode === 'physics';
    panel.hidden = manual;
    physics.hidden = !manual;
    root.querySelector<HTMLButtonElement>('[data-view="flange"]')!.hidden = manual;
    cube.visible = ring.visible = false;
    pose(home);
    selectView('arm');
    if (manual) void enablePhysics();
  }
  model.addEventListener('modechange', changeMode);
  changeMode();
  panel.querySelector('fieldset')!.disabled = false;
  root.querySelector<HTMLFieldSetElement>('.cameras')!.disabled = false;
}
