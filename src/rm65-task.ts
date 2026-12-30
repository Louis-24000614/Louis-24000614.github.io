import type { MainModule } from '@mujoco/mujoco';
import { labPath, loadBinary } from './asset';
import { createGrasp, goal, initial, timestep } from './grasp.mjs';
import { gap } from './rm65-model';
import xml from './rm65-physics.xml?raw';

// Both engine files are requested only after the visitor selects MuJoCo.
export async function loadTask(panel: HTMLElement, draw: (q: Float64Array) => void) {
  const [{ default: loadMujoco }, wasmBinary] = await Promise.all([
    import(/* @vite-ignore */ labPath + 'mujoco.js'),
    loadBinary('mujoco')
  ]);
  const mj: MainModule = await loadMujoco({ wasmBinary: new Uint8Array(wasmBinary) });
  const sim = createGrasp(mj, xml);
  const command = { ...initial };
  const lift = panel.querySelector<HTMLInputElement>('#lift')!;
  const swing = panel.querySelector<HTMLInputElement>('#swing')!;
  const grip = panel.querySelector<HTMLButtonElement>('.grasp')!;
  const restart = panel.querySelector<HTMLButtonElement>('.restart')!;
  const guide = panel.querySelector<HTMLElement>('.guide')!;
  const opening = panel.querySelector<HTMLElement>('.opening')!;
  const elevation = panel.querySelector<HTMLElement>('.elevation')!;
  const outputs = panel.querySelectorAll('output');
  const state = panel.querySelector<HTMLElement>('.state')!;
  const leftForce = panel.querySelector<HTMLElement>('.left-force')!;
  const rightForce = panel.querySelector<HTMLElement>('.right-force')!;
  const telemetry = panel.parentElement!.querySelector<HTMLElement>('.telemetry')!;
  const angles = telemetry.querySelectorAll('.angles dd');
  const position = telemetry.querySelectorAll('.position dd');
  const clock = telemetry.querySelector('.clock b')!;
  const lower = panel.querySelector<HTMLButtonElement>('[data-height="0"]')!;
  const raise = panel.querySelector<HTMLButtonElement>('[data-height="140"]')!;
  const target = panel.querySelector<HTMLButtonElement>('[data-yaw="28"]')!;
  let highlighted: HTMLButtonElement | undefined;

  function controls() {
    lift.value = String(command.height);
    swing.value = String(command.yaw);
    outputs[0].value = command.height + ' mm';
    outputs[1].value = command.yaw + '°';
    grip.querySelector('span')!.textContent = command.closed ? 'Open jaws' : 'Close jaws';
    grip.classList.toggle('closed', command.closed);
  }

  function show(node: Element, text: string) {
    if (node.textContent !== text) node.textContent = text;
  }

  function hint(text: string, next?: HTMLButtonElement) {
    show(guide, text);
    if (highlighted === next) return;
    highlighted?.classList.remove('next');
    next?.classList.add('next');
    highlighted = next;
  }

  function report(q: Float64Array) {
    const reading = sim.telemetry;
    const { time, tcp, leftContact, rightContact } = reading;
    show(clock, time.toFixed(1) + ' s');
    angles.forEach((node, i) => {
      const degrees = Math.round(q[i] * 1800 / Math.PI) / 10;
      show(node, degrees.toFixed(1) + '°');
    });
    position.forEach((node, i) => show(node, String(Math.round(tcp[i] * 1000))));
    show(leftForce, reading.leftForce.toFixed(1) + ' N');
    show(rightForce, reading.rightForce.toFixed(1) + ' N');
    const width = Math.max(0, Math.round(gap(q[6]) * 1000));
    const raised = Math.max(0, Math.round(q[14] * 1000) - 20);
    show(opening, width + ' mm');
    show(elevation, raised + ' mm');

    const onTarget = Math.hypot(q[12] - goal[0], q[13] - goal[1]) < 0.022;
    const placed = onTarget && raised < 2 && width > 45 && !command.closed;
    const aligned = Math.abs(q[0] - Math.atan2(q[13], q[12])) < 0.027;
    const holding = command.closed && leftContact && rightContact;
    show(state, placed ? 'Placed' : holding ? 'Grasped' : leftContact || rightContact ? 'Contact' : 'No contact');
    state.classList.toggle('engaged', holding || placed);
    guide.parentElement!.classList.toggle('done', placed);
    if (placed) return hint('Cube placed! Reset to try again.', restart);
    if (Math.abs(q[0] * 180 / Math.PI - command.yaw) > 1) return hint('Rotating the base…');
    if (holding && onTarget) {
      if (raised > 2) return hint('Lower the cube into the ring.', lower);
      return hint('Open the jaws to release the cube.', grip);
    }
    if (holding) {
      if (raised < 45) return hint('Lift the cube clear of the table.', raise);
      return hint('Rotate the base toward the target.', target);
    }
    if (command.closed) {
      if (width < 35 || leftContact || rightContact) return hint('Open the jaws and realign the gripper.', grip);
      return hint('Closing the jaws…');
    }
    if (width < 50) return hint('Opening the jaws…');
    if (Math.abs(Math.hypot(q[12], q[13]) - 0.365) > 0.019) return hint('Cube out of reach. Reset to try again.', restart);
    if (!aligned) return hint('Raise the jaws and rotate back over the cube.');
    if (tcp[2] < 0.031) return hint('Close the jaws around the cube.', grip);
    hint('Lower the open jaws over the cube.', lower);
  }

  let active = false;
  let visible = false;
  let frame = 0;
  let last = 0;
  let remainder = 0;
  let lastReport = -Infinity;
  // Limit catch-up after slow frames. Never integrate across a hidden tab.
  const previous = new Float64Array(sim.qpos.length);
  function refresh(now: number, force = false) {
    const q = sim.qpos;
    if (force || q.some((value: number, i: number) => Math.abs(value - previous[i]) > 0.00002)) {
      draw(q);
      previous.set(q);
    }
    // Sample the instruments at 10 Hz even when no redraw is needed.
    if (force || now - lastReport >= 100) {
      report(q);
      lastReport = now;
    }
  }
  function tick(now: number) {
    remainder += Math.max(0, Math.min((now - last) / 1000, 0.05));
    last = now;
    while (remainder >= timestep) {
      sim.step(command);
      remainder -= timestep;
    }
    refresh(now);
    frame = requestAnimationFrame(tick);
  }
  function schedule() {
    cancelAnimationFrame(frame);
    if (!active || !visible || document.hidden) return;
    last = performance.now();
    frame = requestAnimationFrame(tick);
  }
  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    schedule();
  });
  observer.observe(panel.parentElement!);
  document.addEventListener('visibilitychange', schedule);
  window.addEventListener('pagehide', event => {
    if (event.persisted) return;
    observer.disconnect();
    document.removeEventListener('visibilitychange', schedule);
    cancelAnimationFrame(frame);
    sim.dispose();
  });

  lift.oninput = () => { command.height = lift.valueAsNumber; controls(); };
  swing.oninput = () => { command.yaw = swing.valueAsNumber; controls(); };
  for (const button of panel.querySelectorAll<HTMLButtonElement>('[data-height], [data-yaw]')) {
    button.onclick = () => {
      if (button.dataset.height) command.height = Number(button.dataset.height);
      if (button.dataset.yaw) command.yaw = Number(button.dataset.yaw);
      controls();
    };
  }
  grip.onclick = () => { command.closed = !command.closed; controls(); };
  restart.onclick = () => {
    sim.reset();
    remainder = 0;
    Object.assign(command, initial);
    controls();
    refresh(performance.now(), true);
  };
  controls();
  panel.querySelector('fieldset')!.disabled = restart.disabled = false;
  return {
    goal,
    setActive(enabled: boolean) {
      active = enabled;
      telemetry.hidden = !active;
      if (active) refresh(performance.now(), true);
      schedule();
    }
  };
}
