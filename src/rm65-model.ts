import * as THREE from 'three';
import { OBJLoader } from 'three/addons/loaders/OBJLoader.js';
import { STLLoader } from 'three/addons/loaders/STLLoader.js';
import joints from './rm65.json';
import { loadBinary } from './asset';

// rm65-flange-146/scene.xml and the observation pose in its preview.py.
export const home = [0.33, -7.99, 71.95, -0.01, 98.43, 0.08, 0.65];
export const maxGrip = 0.82;
export const toolOffset = new THREE.Vector3(0.00025, -0.00025, 0.146091);
const padX = 0.0223;
const padZ = 0.035591;

// Parallel four-bar geometry from the Inspire EG2-4C2 model. Lengths in metres.
export function gap(q: number) {
  return 2 * (padX * (1 - Math.cos(q)) + padZ * Math.sin(q));
}

export function gripAngle(width: number) {
  return Math.atan2(padX, padZ) - Math.asin((padX - width / 2) / Math.hypot(padX, padZ));
}

export async function loadArm() {
  const stl = new STLLoader();
  const obj = new OBJLoader();
  const loadSTL = async (name: string) => stl.parse(await loadBinary(name));
  const loadOBJ = async (name: string) => obj.parse(new TextDecoder().decode(await loadBinary('inspire/' + name)));
  const [arm, armPlate, handPlate, palm, outer, inner, pad] = await Promise.all([
    Promise.all(['base_link', ...joints.map((_,i) => 'link' + (i+1))].map(name => loadSTL(name + '.STL'))),
    loadSTL('inspire/arm_plate.stl'),
    loadSTL('inspire/gripper_plate.stl'),
    loadOBJ('baselink.obj'),
    loadOBJ('outer_link.obj'),
    loadOBJ('inner_link.obj'),
    loadOBJ('pad.obj'),
  ]);

  function mesh(geometry: THREE.BufferGeometry, color: number) {
    const part = new THREE.Mesh(geometry, new THREE.MeshStandardMaterial({
      color, metalness:0.15, roughness:0.48
    }));
    part.castShadow = true;
    part.receiveShadow = true;
    return part;
  }
  const links = arm.map(geometry => mesh(geometry, 0xe3ebf6));
  const base = links[0];
  base.rotation.z = Math.PI;
  const pivots = joints.map(({xyz,rpy},i) => {
    const origin = new THREE.Group();
    origin.position.fromArray(xyz);
    origin.rotation.set(rpy[0], rpy[1], rpy[2], 'ZYX');
    links[i].add(origin);
    origin.add(links[i+1]);
    return links[i+1];
  });
  const wrist = pivots[5];
  // Both plate files are in the Link6 frame in mm; the hand meshes use metres.
  const blue = mesh(armPlate, 0x236bbb);
  const orange = mesh(handPlate, 0xf39729);
  blue.scale.setScalar(0.001);
  orange.scale.setScalar(0.001);
  const mount = new THREE.Group();
  mount.rotation.z = -Math.PI / 2;
  wrist.add(blue, orange, mount);

  function separate(distance: number) {
    blue.position.z = distance;
    orange.position.z = distance * 2;
    mount.position.set(toolOffset.x, toolOffset.y, 0.012 + distance * 3);
  }
  separate(0);

  function part(source: THREE.Group, color = 0x303643) {
    return mesh((source.children[0] as THREE.Mesh).geometry, color);
  }
  mount.add(part(palm));
  const fingers = [-1, 1].map(side => {
    const outerLink = part(outer);
    const innerLink = part(inner, 0x424b5d);
    const tip = part(pad, 0xbac6d7);
    // Mirror the visual mesh only, leaving the joint frames right-handed.
    const hinge = new THREE.Group();
    hinge.position.set(side * 0.04, -0.009, 0.079);
    innerLink.position.set(side * 0.03, -0.009, 0.081);
    tip.position.set(-side * padX, 0.003, padZ);
    outerLink.scale.x = innerLink.scale.x = tip.scale.x = -side;
    hinge.add(outerLink, tip);
    mount.add(hinge, innerLink);
    return { side, hinge, innerLink, tip };
  });

  function pose(values: number[]) {
    pivots.forEach((pivot,i) => {
      const [min,max] = joints[i].limits;
      pivot.rotation.z = THREE.MathUtils.clamp(THREE.MathUtils.degToRad(values[i]), min, max);
    });
    const q = THREE.MathUtils.clamp(values[6], 0, maxGrip);
    for (const {side, hinge, innerLink, tip} of fingers) {
      hinge.rotation.y = innerLink.rotation.y = side * q;
      tip.rotation.y = -side * q;
    }
    base.updateMatrixWorld(true);
  }

  // The pad centres extend slightly beyond the nominal TCP as the fingers open.
  function graspCenter() {
    // Mirror the offset along with the right mesh via its negative X scale.
    const centers = fingers.map(({ tip }) => tip.localToWorld(new THREE.Vector3(0.01385, 0.006, 0.0195)));
    return centers[0].lerp(centers[1], 0.5);
  }
  return { base, pivots, wrist, pose, separate, graspCenter };
}
