import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import loadMujoco from '@mujoco/mujoco';
import { createGrasp } from '../src/grasp.mjs';

const mj = await loadMujoco();
const xml = await readFile(new URL('../src/rm65-physics.xml', import.meta.url), 'utf8');

function setup(t) {
  const simulation = createGrasp(mj, xml);
  t.after(() => simulation.dispose());
  simulation.reset();
  function move(yaw, height, closed, steps = 600) {
    const command = { yaw, height, closed };
    for (let i = 0; i < steps; i++) simulation.step(command);
  }
  return { simulation, move };
}

test('the free cube accelerates under gravity and settles on the floor', t => {
  const { simulation, move } = setup(t);
  simulation.qpos[14] = 0.1;
  move(-28, 140, false, 25);
  assert.ok(Math.abs(simulation.qpos[14] - 0.087) < 0.002, '50 ms of free fall');
  move(-28, 140, false, 250);
  assert.ok(Math.abs(simulation.qpos[14] - 0.02) < 0.001);
});

test('telemetry tracks the MuJoCo clock and the Link6 TCP in world metres', t => {
  const { simulation, move } = setup(t);
  const hover = simulation.telemetry;
  assert.equal(hover.time, 0);
  const [x, y, z] = hover.tcp;
  assert.ok(Math.hypot(x - 0.32195136, y + 0.17146681, z - 0.16634609) < 1e-6);
  move(-28, 0, false, 600);
  const down = simulation.telemetry;
  assert.ok(Math.abs(down.time - 1.2) < 1e-10);
  assert.ok(Math.abs(down.tcp[2] - 0.02634609) < 1e-4);
  simulation.reset();
  assert.deepEqual(simulation.telemetry, hover);
});

test('a cube offset 5 mm toward either jaw contacts that pad first', t => {
  const { simulation, move } = setup(t);
  for (const sign of [-1, 1]) {
    simulation.reset();
    move(-28, 0, false);
    const yaw = simulation.qpos[0];
    simulation.qpos[12] -= sign * 0.005 * Math.sin(yaw);
    simulation.qpos[13] += sign * 0.005 * Math.cos(yaw);
    let reading = simulation.telemetry;
    for (let i = 0; i < 350 && !reading.leftContact && !reading.rightContact; i++) {
      move(-28, 0, true, 1);
      reading = simulation.telemetry;
    }
    assert.equal(reading.leftContact, sign === 1);
    assert.equal(reading.rightContact, sign === -1);
    assert.equal(reading.leftForce > 0, reading.leftContact);
    assert.equal(reading.rightForce > 0, reading.rightContact);
  }
});

test('the pads grip, lift, carry and release the cube', t => {
  const { simulation, move } = setup(t);
  move(-28, 0, false);
  move(-28, 0, true, 350);
  assert.ok(Math.abs(simulation.qpos[6] - 0.505) < 0.015, '40 mm grip');
  move(-28, 140, true);
  assert.ok(simulation.qpos[14] > 0.14, 'cube lifted');
  const held = simulation.telemetry;
  assert.ok(held.leftContact && held.rightContact);
  assert.ok(held.leftForce > 1 && held.rightForce > 1);
  move(28, 140, true, 800);
  assert.ok(simulation.qpos[14] > 0.14 && simulation.qpos[13] > 0.15, 'cube carried');
  move(28, 0, true);
  move(28, 0, false, 350);
  move(28, 140, false);
  const released = simulation.telemetry;
  assert.ok(!released.leftContact && !released.rightContact);
  assert.equal(released.leftForce + released.rightForce, 0);
  const [x, y, z] = simulation.qpos.slice(12, 15);
  assert.ok(Math.hypot(x - 0.3222, y - 0.171, z - 0.02) < 0.008, 'cube left on target');
});

test('raising the open gripper leaves the cube at the start', t => {
  const { simulation, move } = setup(t);
  move(-28, 0, false);
  move(-28, 140, false);
  const [x, y, z] = simulation.qpos.slice(12, 15);
  assert.ok(Math.hypot(x - 0.322, y + 0.1715, z - 0.02) < 0.001);
});

test('opening in midair drops the cube while the arm stays up', t => {
  const { simulation, move } = setup(t);
  move(-28, 0, false);
  move(-28, 0, true, 350);
  move(-28, 140, true);
  assert.ok(simulation.qpos[14] > 0.14);
  move(-28, 140, false);
  assert.ok(Math.abs(simulation.qpos[14] - 0.02) < 0.001);
  simulation.reset();
  assert.ok(simulation.qpos[6] > 0.74);
});
