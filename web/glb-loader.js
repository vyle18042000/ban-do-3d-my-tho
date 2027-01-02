// Nạp mô hình .glb tối ưu xuất từ Meshy/Blender (streaming theo khoảng cách, frustum culling & đồng bộ ánh sáng mặt trời)
import {Group,DirectionalLight,HemisphereLight,AmbientLight,MeshLambertMaterial,MeshBasicMaterial,NoColorSpace,SRGBColorSpace,Frustum,Sphere} from 'three';
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js';
import {MeshoptDecoder} from 'three/examples/jsm/libs/meshopt_decoder.module.js';

// Chỗ nào của công trình nằm giữa máy quay và người lái thì làm mờ dần, cùng cách với nhà thường (hàm cut trong life.js)
const moChan = (mat, u) => {
  mat.onBeforeCompile = s => {
    s.uniforms.uMe = u.uMe; s.uniforms.uCam = u.uCam;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vTG;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvTG=(modelMatrix*vec4(transformed,1.)).xyz;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
varying vec3 vTG;uniform vec4 uMe;uniform vec3 uCam;
float chan(vec3 w){if(uMe.w<=0.||w.z<uMe.z-.7)return 0.;vec3 a=uMe.xyz-uCam,d=w-uCam;float L=length(a),t=dot(d,a)/L;if(t>L-uMe.w)return 0.;float r=length(d-a*(max(t,0.)/L)),k=mix(8.,2.6,clamp(t/L,0.,1.))+uMe.w*.25;return 1.-smoothstep(k*.82,k*1.08,r);}`)
      .replace('void main() {', 'void main() {\nif(chan(vTG)>fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))+.001)discard;');
  };
  mat.customProgramCacheKey = () => 'mo-chan';
  return mat;
};

export function createGlbManager(scene, onSwap, compileObj, uni) {
  const root = new Group();
  root.name = 'glb-landmarks-root';
  const sunL = new DirectionalLight(0xfff5e6, 2.25);
  const hemiL = new HemisphereLight(0x9bc4e6, 0x625747, 1.15);
  const ambL = new AmbientLight(0xffffff, 0.22);
  root.add(sunL, hemiL, ambL);
  scene.add(root);

  const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
  const den = []; // vật liệu dây đèn trang trí, chỉ sáng khi trời tối
  const entries = new Map();
  const tmpSph = new Sphere();
  let ready = false;
  let lastU = null;

  fetch('/models/manifest.json?v=' + __V__)
    .then(r => (r.ok ? r.json() : null))
    .then(data => {
      if (!data?.models) return;
      for (const [id, cfg] of Object.entries(data.models)) {
        if (!cfg?.url) continue;
        entries.set(id, { id, ...cfg, lodDist: cfg.lodDist || 1400, st: 0, obj: null, rad: cfg.rad || Math.max(...(Array.isArray(cfg.scale) ? cfg.scale : [cfg.scale || 20])) * 0.75 + 12 });
      }
      ready = entries.size > 0;
      if (lastU) syncSun(lastU);
    })
    .catch(() => {});

  function update(camX, camY, zoom, frustum) {
    if (!ready || zoom < 13.6) {
      root.visible = false;
      return;
    }
    root.visible = true;
    for (const e of entries.values()) {
      const d = Math.hypot(e.x - camX, e.y - camY);
      if (e.obj) {
        let vis = d < e.lodDist * 1.2;
        if (vis && frustum) {
          tmpSph.center.set(e.x, e.y, (e.z || 0) + 10);
          tmpSph.radius = e.rad;
          vis = frustum.intersectsSphere(tmpSph);
        }
        e.obj.visible = vis;
      }
      if (e.st === 0 && d < e.lodDist) {
        e.st = 1;
        loader.load(
          e.url + '?v=' + __V__,
          gltf => {
            const o = gltf.scene;
            o.position.set(e.x, e.y, e.z || 0);
            // Meshy/glTF (Y-up, front=+Z, right=+X) -> Map (Z-up, front=+X, right=+Y) xoay theo rotZ
            o.rotation.set(Math.PI / 2, 0, (e.rotZ || 0) + Math.PI / 2, 'ZYX');
            if (Array.isArray(e.scale)) o.scale.set(e.scale[0], e.scale[1], e.scale[2]);
            else { const s = e.scale || 1; o.scale.set(s, s, s); }
            o.traverse(n => {
              if (n.isMesh && n.material) {
                n.frustumCulled = false;
                // Đổi từ MeshStandardMaterial (shader 99KB gây khựng 170ms D3D11!) sang MeshLambertMaterial siêu nhẹ (~8KB) giữ nguyên texture & ánh sáng thật
                const conv = m => {
                  if (m.name.startsWith('den_')) { const b = new MeshBasicMaterial({ color: m.color, transparent: true, opacity: 0, depthWrite: false }); b.visible = false; den.push(b); if (lastU) sangDen(lastU); return b; }
                  if (m.map) { m.map.colorSpace = e.srgb ? SRGBColorSpace : NoColorSpace; m.map.anisotropy = 2; m.map.needsUpdate = true; }
                  const lm = new MeshLambertMaterial({ map: m.map || null, color: e.tint ? e.tint : (m.color || 0xffffff), toneMapped: false, side: m.side, vertexColors: !!n.geometry.attributes.color });
                  m.dispose?.();
                  return uni ? moChan(lm, uni) : lm;
                };
                n.material = Array.isArray(n.material) ? n.material.map(conv) : conv(n.material);
              }
            });
            const attach = () => {
              root.add(o);
              e.obj = o;
              e.st = 2;
              onSwap?.(e.id, true);
            };
            if (compileObj) compileObj(o).then(attach, attach);
            else attach();
          },
          undefined,
          () => { e.st = -1; }
        );
      }
    }
  }

  function sangDen(u) { const k = Math.max(0, 1 - 2.2 * u.uDay.value); for (const b of den) { b.opacity = k; b.visible = k > .02; } }
  function syncSun(u) {
    lastU = u; sangDen(u);
    const s = u.uSun.value;
    sunL.position.set(s.x * 500, s.y * 500, Math.max(50, s.z * 500));
    sunL.color.copy(u.uSunC.value).multiplyScalar(1.9);
    sunL.intensity = 0.35 + 2.15 * u.uDay.value;
    hemiL.color.copy(u.uSky.value);
    hemiL.groundColor.setRGB(0.32 + 0.16 * u.uDay.value, 0.29 + 0.15 * u.uDay.value, 0.24 + 0.12 * u.uDay.value);
    hemiL.intensity = 0.42 + 0.78 * u.uDay.value;
    ambL.intensity = 0.16 + 0.14 * u.uDay.value;
  }

  return { root, update, syncSun, hasModels: () => ready, countVisible: () => [...entries.values()].filter(e => e.obj && e.obj.visible).length };
}
