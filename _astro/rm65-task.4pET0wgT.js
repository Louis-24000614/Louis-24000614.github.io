import{l as s0,a as l0,g as c0}from"./rm65-viewer.DZOPMe-E.js";import"./RmViewer.astro_astro_type_script_index_0_lang.LZKgm1iv.js";const z=.002,P=[.32218531,.17102671],O={yaw:-28,height:140,closed:!1},S=Math.PI/180,R=(n,g,l)=>n+Math.max(-l*z,Math.min(l*z,g-n));function m0(n,g){const l=n.MjModel.from_xml_string(g),s=new n.MjData(l);let _;function c(){n.mj_resetDataKeyframe(l,s,0),n.mj_forward(l,s),_=O.height}function t(i){const r=s.ctrl;_=R(_,i.height,175);const m=_/140;r[0]=R(r[0],i.yaw*S,45*S),r[1]=(45.43893+m*(37.37182-45.43893))*S,r[2]=(74.14864+m*(49.21772-74.14864))*S,r[4]=Math.PI-r[1]-r[2],r[6]=R(r[6],i.closed?.37:.74409810605,1.1),n.mj_step(l,s)}return c(),{reset:c,step:t,get qpos(){return s.qpos},get telemetry(){n.mj_kinematics(l,s);const i=s.sensordata;return{time:s.time,tcp:s.site_xpos.slice(0,3),leftContact:i[0]>0,rightContact:i[4]>0,leftForce:Math.hypot(i[1],i[2],i[3]),rightForce:Math.hypot(i[5],i[6],i[7])}},dispose(){s.delete(),l.delete()}}}const p0=`<mujoco model="RM65 / EG2-4C2 pick and place">
  <!-- Dynamics from isos-teamhardware rm65-flange-146/scene.xml. Three.js loads the original visual meshes separately. -->
  <compiler angle="radian" />
  <option integrator="implicitfast" timestep="0.002" cone="elliptic" impratio="20" />
  <default>
    <geom solref="0.005 1" solimp="0.98 0.999 0.0002" />
  </default>
  <worldbody>
    <!-- Gravity-compensated arm with primitive collision proxies. The free cube has no compensator or weld. -->
    <geom name="floor" size="0 0 0.1" type="plane" />
    <frame name="rm65_mount" quat="6.1232339957e-17 0 0 1">
      <body name="rm65_base_link">
        <inertial pos="-0.00043327730399 -3.5466442347e-05 0.059942766893" mass="0.84107077814" fullinertia="0.0017261110802 0.0017098740584 0.00090402342292 2.5274626498e-06 -3.6769030361e-05 1.6799636499e-06" />
        <geom name="rm65_base_link_collision" type="cylinder" size=".055 .06925" pos="0 0 .06925" />
        <body name="rm65_Link1" pos="0 0 0.2405" gravcomp="1">
          <inertial pos="1.2226305432e-08 0.021107997484 -0.025185422084" mass="0.59356344369" fullinertia="0.0012661412034 0.001181681783 0.00056135241628 -1.2949809438e-08 -9.8012092307e-09 -0.00021121727444" />
          <joint name="rm65_joint1" range="-3.1 3.1" actuatorfrcrange="-60 60" armature="0.1" damping="1" />
          <geom name="rm65_Link1_collision" type="capsule" fromto="0 0 -.061 0 0 0" size="0.0405" />
          <body name="rm65_Link2" quat="0.4999981634 0.5 -0.5 0.5000018366" gravcomp="1">
            <inertial pos="0.15225646343 4.7538365611e-07 -0.0062026038361" mass="0.86417504687" fullinertia="0.00089150298478 0.0073375434308 0.0069786910392 -2.2326848933e-08 0.0015624646104 6.2811088933e-09" />
            <joint name="rm65_joint2" range="-2.268 2.268" actuatorfrcrange="-60 60" armature="0.1" damping="1" />
            <geom name="rm65_Link2_collision" type="capsule" fromto="0 0 -.023 .256 0 .011" size="0.034" />
            <body name="rm65_Link3" pos="0.256 0 0" quat="0.70710548251 0 0 0.70710807986" gravcomp="1">
              <inertial pos="5.0531267099e-06 -0.059592566369 0.010569069212" mass="0.28963368162" fullinertia="0.0006373710045 0.00015648388095 0.00061417816477 -7.0526129365e-08 -3.8664327224e-08 -0.00014461035995" />
              <joint name="rm65_joint3" range="-2.355 2.355" actuatorfrcrange="-30 30" armature="0.1" damping="1" />
              <geom name="rm65_Link3_collision" type="capsule" fromto="0 0 .008 0 -.096 0" size="0.0325" />
              <body name="rm65_Link4" pos="0 -0.21 0" quat="0.70710548251 0.70710807986 0 0" gravcomp="1">
                <inertial pos="1.1551661741e-06 -0.01804244686 -0.021539474835" mass="0.23941976832" fullinertia="0.00028593891972 0.0002627275403 0.00011988808279 3.0710135916e-09 -2.2199411898e-09 4.423658326e-05" />
                <joint name="rm65_joint4" range="-3.1 3.1" actuatorfrcrange="-10 10" armature="0.02" damping="0.2" />
                <geom name="rm65_Link4_collision" type="capsule" fromto="0 0 -.0525 0 0 0" size="0.029" />
                <body name="rm65_Link5" quat="0.70710548251 -0.70710807986 0 0" gravcomp="1">
                  <inertial pos="3.1979478626e-06 -0.05938083681 0.0073680425099" mass="0.21879976143" fullinertia="0.00035054036391 0.00010492786749 0.00033448241842 -3.4178161998e-08 -1.7705645722e-08 -7.8243122846e-05" />
                  <joint name="rm65_joint5" range="-2.233 2.233" actuatorfrcrange="-10 10" armature="0.02" damping="0.2" />
                  <geom name="rm65_Link5_collision" type="capsule" fromto="0 0 .01 0 -.086 0" size="0.0285" />
                  <body name="rm65_Link6" pos="0 -0.144 0" quat="0.70710548251 0.70710807986 0 0" gravcomp="1">
                    <inertial pos="0.00071423451176 -0.00039671873282 -0.012672366095" mass="0.064901803431" fullinertia="2.027665475e-05 1.8798672523e-05 3.1788545916e-05 -1.3250520028e-06 -2.5845091523e-08 3.3947145213e-09" />
                    <joint name="rm65_joint6" range="-6.28 6.28" actuatorfrcrange="-10 10" armature="0.02" damping="0.2" />
                    <site name="tcp" pos="0.00025 -0.00025 0.146091" size="0.004" />
                    <geom name="rm65_Link6_collision" type="cylinder" size=".029 .0145" pos="0 0 -.0145" />
                    <geom name="inspire_arm_plate_collision" size="0.03 0.0035" pos="0 0 0.0035" type="cylinder" />
                    <geom name="inspire_gripper_plate_collision" size="0.016 0.025 0.009" pos="0.00025 -0.00025 0.016" type="box" />
                    <frame name="inspire_mount" pos="0.00025 -0.00025 0.012" quat="0.707107 0 0 -0.707107">
                      <body name="inspire_gripper_base" gravcomp="1">
                        <inertial pos="1.5645e-05 -4.1838e-06 0.038" mass="0.17792540128" fullinertia="0.00012480964844 0.00014914201817 4.7351727268e-05 -1.7923351418e-12 4.9553962282e-08 -1.116623789e-08" />
                        <geom name="inspire_gripper_base_collision" size="0.045 0.0128 0.0485" pos="0 0 0.0485" type="box" />
                        <body name="inspire_left_outer_link" pos="-0.04 -0.009 0.079" gravcomp="1">
                          <inertial pos="0.0087669 0.009 0.013992" mass="0.0059506888712" fullinertia="1.2508155955e-06 1.4060498923e-06 6.5520778543e-07 -2.124801589e-18 -6.1437212617e-07 -3.3479361437e-18" />
                          <joint name="inspire_gripper_joint" range="0 0.82" armature="0.005" damping="0.1" axis="0 -1 0" limited="true" />
                          <geom name="inspire_left_outer_link_collision" type="capsule" fromto="0 .009 0 .0223 .009 .035591" size="0.00375" />
                          <body name="inspire_left_pad" pos="0.0223 0.003 0.035591" gravcomp="1">
                            <inertial pos="0.011864 0.006 0.011367" mass="0.011040080934" fullinertia="1.2563763001e-06 1.3032870905e-06 4.9213460984e-07 -2.4040126533e-13 -2.3198916852e-07 -1.5217223476e-13" />
                            <joint name="inspire_left_pad_joint" range="0 0.82" armature="0.0005" damping="0.02" axis="0 1 0" limited="true" />
                            <geom name="inspire_left_pad_collision" size="0.00385 0.009 0.009" pos="0.01385 0.006 0.0195" type="box" condim="4" friction="1.2 0.01 0.001" />
                          </body>
                        </body>
                        <body name="inspire_left_inner_link" pos="-0.03 -0.009 0.081" gravcomp="1">
                          <inertial pos="0.0087435 0.009 0.013955" mass="0.009546529557" fullinertia="1.3948549935e-06 1.5262541994e-06 7.56231336e-07 -2.6238197143e-18 -6.5873528089e-07 -4.1264347948e-18" />
                          <joint name="inspire_left_inner_joint" range="0 0.82" armature="0.0005" damping="0.02" axis="0 -1 0" limited="true" />
                          <geom name="inspire_left_inner_link_collision" type="capsule" fromto="0 .009 0 .0223 .009 .035591" size="0.00375" />
                        </body>
                        <body name="inspire_right_inner_link" pos="0.03 -0.009 0.081" gravcomp="1">
                          <inertial pos="-0.0087435 0.009 0.013955" mass="0.009546529557" fullinertia="1.3948549935e-06 1.5262541994e-06 7.56231336e-07 2.612796291e-18 6.5873528089e-07 -4.4299463834e-18" />
                          <joint name="inspire_right_inner_joint" range="0 0.82" armature="0.0005" damping="0.02" axis="0 1 0" limited="true" />
                          <geom name="inspire_right_inner_link_collision" type="capsule" fromto="0 .009 0 -.0223 .009 .035591" size="0.00375" />
                        </body>
                        <body name="inspire_right_outer_link" pos="0.04 -0.009 0.079" gravcomp="1">
                          <inertial pos="-0.0087669 0.009 0.013992" mass="0.0059506888712" fullinertia="1.2508155955e-06 1.4060498923e-06 6.5520778543e-07 -2.334001667e-18 6.1437212617e-07 1.8828741919e-18" />
                          <joint name="inspire_right_outer_joint" range="0 0.82" armature="0.0005" damping="0.02" axis="0 1 0" limited="true" />
                          <geom name="inspire_right_outer_link_collision" type="capsule" fromto="0 .009 0 -.0223 .009 .035591" size="0.00375" />
                          <body name="inspire_right_pad" pos="-0.0223 0.003 0.035591" gravcomp="1">
                            <inertial pos="-0.011864 0.006 0.011367" mass="0.011040080934" fullinertia="1.2563763001e-06 1.3032870905e-06 4.9213460984e-07 -2.4040126533e-13 2.3198916852e-07 1.5216978511e-13" />
                            <joint name="inspire_right_pad_joint" range="0 0.82" armature="0.0005" damping="0.02" axis="0 -1 0" limited="true" />
                            <geom name="inspire_right_pad_collision" size="0.00385 0.009 0.009" pos="-0.01385 0.006 0.0195" type="box" condim="4" friction="1.2 0.01 0.001" />
                          </body>
                        </body>
                      </body>
                    </frame>
                  </body>
                </body>
              </body>
            </body>
          </body>
        </body>
      </body>
    </frame>
    <body name="cube" pos="0.32195130115 -0.17146680255 0.02" quat="0.97029572628 0 0 -0.2419218956">
      <freejoint name="cube" />
      <geom name="cube" type="box" size=".02 .02 .02" mass="0.032" />
    </body>
  </worldbody>
  <contact>
    <exclude body1="rm65_base_link" body2="rm65_Link1" />
    <exclude body1="inspire_gripper_base" body2="inspire_left_outer_link" />
    <exclude body1="inspire_gripper_base" body2="inspire_left_inner_link" />
    <exclude body1="inspire_gripper_base" body2="inspire_right_inner_link" />
    <exclude body1="inspire_gripper_base" body2="inspire_right_outer_link" />
    <exclude body1="inspire_left_outer_link" body2="inspire_left_inner_link" />
    <exclude body1="inspire_right_inner_link" body2="inspire_right_outer_link" />
    <exclude body1="inspire_left_pad" body2="inspire_left_inner_link" />
    <exclude body1="inspire_right_inner_link" body2="inspire_right_pad" />
    <exclude body1="inspire_left_pad" body2="inspire_right_pad" />
    <exclude body1="rm65_Link6" body2="inspire_gripper_base" />
  </contact>
  <!-- Four-bar coupling is stiffer than in the preview to keep the pads parallel under load. -->
  <equality>
    <joint name="inspire_eq_left_inner" joint1="inspire_left_inner_joint" joint2="inspire_gripper_joint" solref="0.005 1" solimp="0.999 0.9999 0.001" />
    <joint name="inspire_eq_right_inner" joint1="inspire_right_inner_joint" joint2="inspire_gripper_joint" solref="0.005 1" solimp="0.999 0.9999 0.001" />
    <joint name="inspire_eq_right_outer" joint1="inspire_right_outer_joint" joint2="inspire_gripper_joint" solref="0.005 1" solimp="0.999 0.9999 0.001" />
    <joint name="inspire_eq_left_pad" joint1="inspire_left_pad_joint" joint2="inspire_gripper_joint" solref="0.005 1" solimp="0.999 0.9999 0.001" />
    <joint name="inspire_eq_right_pad" joint1="inspire_right_pad_joint" joint2="inspire_gripper_joint" solref="0.005 1" solimp="0.999 0.9999 0.001" />
  </equality>
  <actuator>
    <position name="rm65_joint1" joint="rm65_joint1" ctrlrange="-3.1 3.1" forcerange="-60 60" kp="600" kv="36" />
    <position name="rm65_joint2" joint="rm65_joint2" ctrlrange="-2.268 2.268" forcerange="-60 60" kp="600" kv="36" />
    <position name="rm65_joint3" joint="rm65_joint3" ctrlrange="-2.355 2.355" forcerange="-30 30" kp="600" kv="36" />
    <position name="rm65_joint4" joint="rm65_joint4" ctrlrange="-3.1 3.1" forcerange="-10 10" kp="80" kv="2.8" />
    <position name="rm65_joint5" joint="rm65_joint5" ctrlrange="-2.233 2.233" forcerange="-10 10" kp="80" kv="2.8" />
    <position name="rm65_joint6" joint="rm65_joint6" ctrlrange="-6.28 6.28" forcerange="-10 10" kp="80" kv="2.8" />
    <position name="inspire_gripper" joint="inspire_gripper_joint" ctrlrange="0 0.82" forcerange="-1.68 1.68" kp="15" kv="1.5" />
  </actuator>
  <sensor>
    <!-- Each pad reports its contact count and net world-space force on the cube. -->
    <contact name="left_cube" geom1="inspire_left_pad_collision" geom2="cube" data="found force" reduce="netforce" num="1" />
    <contact name="right_cube" geom1="inspire_right_pad_collision" geom2="cube" data="found force" reduce="netforce" num="1" />
  </sensor>
  <keyframe>
    <key name="hover" qpos="-0.48869219056 0.65226130646 0.85901126432 0 1.6303200828 0 0.74409810605 0.74409810605 0.74409810605 0.74409810605 0.74409810605 0.74409810605 0.32195130115 -0.17146680255 0.02 0.97029572628 0 0 -0.2419218956" ctrl="-0.48869219056 0.65226130646 0.85901126432 0 1.6303200828 0 0.74409810605" />
  </keyframe>
</mujoco>
`;async function u0(n,g){const[{default:l},s]=await Promise.all([import(s0+"mujoco.js"),l0("mujoco")]),_=await l({wasmBinary:new Uint8Array(s)}),c=m0(_,p0),t={...O},i=n.querySelector("#lift"),r=n.querySelector("#swing"),m=n.querySelector(".grasp"),h=n.querySelector(".restart"),G=n.querySelector(".guide"),W=n.querySelector(".opening"),X=n.querySelector(".elevation"),T=n.querySelectorAll("output"),B=n.querySelector(".state"),Y=n.querySelector(".left-force"),Z=n.querySelector(".right-force"),y=n.parentElement.querySelector(".telemetry"),$=y.querySelectorAll(".angles dd"),e0=y.querySelectorAll(".position dd"),n0=y.querySelector(".clock b"),D=n.querySelector('[data-height="0"]'),t0=n.querySelector('[data-height="140"]'),i0=n.querySelector('[data-yaw="28"]');let F;function d(){i.value=String(t.height),r.value=String(t.yaw),T[0].value=t.height+" mm",T[1].value=t.yaw+"°",m.querySelector("span").textContent=t.closed?"Open jaws":"Close jaws",m.classList.toggle("closed",t.closed)}function p(e,a){e.textContent!==a&&(e.textContent=a)}function o(e,a){p(G,e),F!==a&&(F?.classList.remove("next"),a?.classList.add("next"),F=a)}function r0(e){const a=c.telemetry,{time:u,tcp:w,leftContact:f,rightContact:E}=a;p(n0,u.toFixed(1)+" s"),$.forEach((I,N)=>{const a0=Math.round(e[N]*1800/Math.PI)/10;p(I,a0.toFixed(1)+"°")}),e0.forEach((I,N)=>p(I,String(Math.round(w[N]*1e3)))),p(Y,a.leftForce.toFixed(1)+" N"),p(Z,a.rightForce.toFixed(1)+" N");const x=Math.max(0,Math.round(c0(e[6])*1e3)),q=Math.max(0,Math.round(e[14]*1e3)-20);p(W,x+" mm"),p(X,q+" mm");const V=Math.hypot(e[12]-P[0],e[13]-P[1])<.022,M=V&&q<2&&x>45&&!t.closed,o0=Math.abs(e[0]-Math.atan2(e[13],e[12]))<.027,L=t.closed&&f&&E;if(p(B,M?"Placed":L?"Grasped":f||E?"Contact":"No contact"),B.classList.toggle("engaged",L||M),G.parentElement.classList.toggle("done",M),M)return o("Cube placed! Reset to try again.",h);if(Math.abs(e[0]*180/Math.PI-t.yaw)>1)return o("Rotating the base…");if(L&&V)return q>2?o("Lower the cube into the ring.",D):o("Open the jaws to release the cube.",m);if(L)return q<45?o("Lift the cube clear of the table.",t0):o("Rotate the base toward the target.",i0);if(t.closed)return x<35||f||E?o("Open the jaws and realign the gripper.",m):o("Closing the jaws…");if(x<50)return o("Opening the jaws…");if(Math.abs(Math.hypot(e[12],e[13])-.365)>.019)return o("Cube out of reach. Reset to try again.",h);if(!o0)return o("Raise the jaws and rotate back over the cube.");if(w[2]<.031)return o("Close the jaws around the cube.",m);o("Lower the open jaws over the cube.",D)}let b=!1,K=!1,j=0,C=0,k=0,U=-1/0;const H=new Float64Array(c.qpos.length);function A(e,a=!1){const u=c.qpos;(a||u.some((w,f)=>Math.abs(w-H[f])>2e-5))&&(g(u),H.set(u)),(a||e-U>=100)&&(r0(u),U=e)}function J(e){for(k+=Math.max(0,Math.min((e-C)/1e3,.05)),C=e;k>=z;)c.step(t),k-=z;A(e),j=requestAnimationFrame(J)}function v(){cancelAnimationFrame(j),!(!b||!K||document.hidden)&&(C=performance.now(),j=requestAnimationFrame(J))}const Q=new IntersectionObserver(([e])=>{K=e.isIntersecting,v()});Q.observe(n.parentElement),document.addEventListener("visibilitychange",v),window.addEventListener("pagehide",e=>{e.persisted||(Q.disconnect(),document.removeEventListener("visibilitychange",v),cancelAnimationFrame(j),c.dispose())}),i.oninput=()=>{t.height=i.valueAsNumber,d()},r.oninput=()=>{t.yaw=r.valueAsNumber,d()};for(const e of n.querySelectorAll("[data-height], [data-yaw]"))e.onclick=()=>{e.dataset.height&&(t.height=Number(e.dataset.height)),e.dataset.yaw&&(t.yaw=Number(e.dataset.yaw)),d()};return m.onclick=()=>{t.closed=!t.closed,d()},h.onclick=()=>{c.reset(),k=0,Object.assign(t,O),d(),A(performance.now(),!0)},d(),n.querySelector("fieldset").disabled=h.disabled=!1,{goal:P,setActive(e){b=e,y.hidden=!b,b&&A(performance.now(),!0),v()}}}export{u0 as loadTask};
