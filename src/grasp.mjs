// MuJoCo owns the free cube and the joints. Only actuator targets are written here.
export const timestep = 0.002;
export const goal = [0.32218531, 0.17102671];
export const initial = { yaw: -28, height: 140, closed: false };

const rad = Math.PI / 180;
const approach = (value, target, speed) =>
  value + Math.max(-speed * timestep, Math.min(speed * timestep, target - value));

export function createGrasp(mj, xml) {
  const model = mj.MjModel.from_xml_string(xml);
  const data = new mj.MjData(model);
  let height;

  function reset() {
    mj.mj_resetDataKeyframe(model, data, 0);
    mj.mj_forward(model, data);
    height = initial.height;
  }

  // The two poses place the pad midpoint 20 and 160 mm above the table.
  // Hold J2 + J3 + J5 at 180 degrees to keep the wrist pointing down.
  function step(command) {
    const u = data.ctrl;
    height = approach(height, command.height, 175);
    const t = height / 140;
    u[0] = approach(u[0], command.yaw * rad, 45 * rad);
    u[1] = (45.43893 + t * (37.37182 - 45.43893)) * rad;
    u[2] = (74.14864 + t * (49.21772 - 74.14864)) * rad;
    u[4] = Math.PI - u[1] - u[2];
    // A setpoint narrower than the block generates normal force at contact.
    u[6] = approach(u[6], command.closed ? 0.37 : 0.74409810605, 1.1);
    mj.mj_step(model, data);
  }

  reset();
  return {
    reset, step,
    get qpos() { return data.qpos; },
    get telemetry() {
      // mj_step integrates after computing contacts. Refresh only the TCP pose
      // for the new qpos and keep the forces applied during the completed step.
      mj.mj_kinematics(model, data);
      const s = data.sensordata;
      return {
        time: data.time,
        tcp: data.site_xpos.slice(0, 3),
        leftContact: s[0] > 0,
        rightContact: s[4] > 0,
        leftForce: Math.hypot(s[1], s[2], s[3]),
        rightForce: Math.hypot(s[5], s[6], s[7]),
      };
    },
    dispose() { data.delete(); model.delete(); }
  };
}
