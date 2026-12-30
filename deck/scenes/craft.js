// Act 7: craft — 兩座工坊的共同邏輯（台北黎明 101 天際線觀景展台：1:1 Blender Vespa × Sony ZV-E1 匯流）
import * as THREE from 'three';
import { stage, E } from '@engine/scene.js';
import { byId } from '../script.js';
import { shell } from './lib/shell.js';
import { rig } from './lib/kit.js';
import { sprite, canvasTex, rrect, font } from './lib/paper-kit.js';
import { cinemaWorld, dampSlateFloor, createLocalEnvProbe, createPlanarReflector, attachPlanarReflection, createVolumetricMist, createVolumetricShaft } from './lib/pbr-studio.js';
import {
  PAL, kraftPlinth, paperVespa, vespaConfiguratorHUD, setGlassPanel,
} from './lib/vespa-setglass-kit.js';
import { miniPrideMapPedestal, makeSafePrideOverviewPanel } from './lib/safepride-kit.js';
import { playCueFoley } from './lib/live-demo.js';

const S = byId('craft');

function makeTowerWindowTex(seed = 1) {
  return canvasTex(128, 256, (g, w, h) => {
    g.fillStyle = '#1b2030';
    g.fillRect(0, 0, w, h);
    for (let y = 12; y < h - 10; y += 16) {
      for (let x = 10; x < w - 10; x += 18) {
        const hash = Math.sin((x * 12.9898 + y * 78.233 + seed * 37.7)) * 43758.5453;
        const f = hash - Math.floor(hash);
        if (f > 0.62) {
          g.fillStyle = f > 0.85 ? 'rgba(255, 214, 152, 0.55)' : 'rgba(130, 206, 238, 0.36)';
          g.fillRect(x, y, 10, 7);
        }
      }
    }
  }, { srgb: true });
}

function buildTaipeiDawnSkyline() {
  const g = new THREE.Group();
  const matA = new THREE.MeshStandardMaterial({ map: makeTowerWindowTex(1), metalness: 0.68, roughness: 0.22, envMapIntensity: 1.75 });
  const matB = new THREE.MeshStandardMaterial({ map: makeTowerWindowTex(2), metalness: 0.68, roughness: 0.22, envMapIntensity: 1.75 });
  const spireM = new THREE.MeshStandardMaterial({ color: '#ffe4be', emissive: '#ffaa5e', emissiveIntensity: 2.3 });
  const t101M = new THREE.MeshStandardMaterial({ color: '#26324a', metalness: 0.80, roughness: 0.16, envMapIntensity: 2.0 });
  const bandM = new THREE.MeshStandardMaterial({ color: '#a8e4ff', emissive: '#62c4e6', emissiveIntensity: 1.65 });

  // Center-distant Taipei 101 silhouette sized so its glowing spire & beacon sit inside the frame
  const t101 = new THREE.Group();
  t101.position.set(0.15, 0, -15.4);
  t101.scale.setScalar(0.62);
  const tBase = new THREE.Mesh(new THREE.BoxGeometry(1.5, 1.3, 1.5), t101M);
  tBase.position.y = 0.65;
  t101.add(tBase);
  for (let i = 0; i < 8; i++) {
    const w = 1.05 - i * 0.015;
    const tier = new THREE.Mesh(new THREE.CylinderGeometry(w * 0.66, w * 0.48, 0.72, 4), t101M);
    tier.rotation.y = Math.PI / 4;
    tier.position.y = 1.65 + i * 0.72;
    t101.add(tier);
    const band = new THREE.Mesh(new THREE.BoxGeometry(w * 0.82, 0.035, w * 0.82), bandM);
    band.position.y = 1.98 + i * 0.72;
    t101.add(band);
    // Signature Taipei 101 golden Ruyi corner medallions
    const ruyi = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.16, 0.06), spireM);
    ruyi.position.set(0, 1.82 + i * 0.72, w * 0.44);
    t101.add(ruyi);
  }
  const spire = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.1, 1.55, 8), spireM);
  spire.position.y = 7.95;
  t101.add(spire);
  const beacon = sprite('#ff9468', 0.55, 0.85);
  beacon.mesh.position.set(0, 8.72, 0);
  t101.add(beacon.mesh);
  g.add(t101);

  // Layered office buildings with subtle dawn window reflections
  const redBeaconM = new THREE.MeshStandardMaterial({ color: '#ff5858', emissive: '#ff2e2e', emissiveIntensity: 2.3 });
  [
    [-11.2, 4.6, 2.1, -12.8, matA],
    [-8.4, 6.2, 1.9, -13.4, matB],
    [-5.6, 4.0, 1.7, -12.6, matA],
    [-3.1, 5.2, 1.8, -14.2, matB],
    [3.8, 4.8, 1.9, -13.8, matA],
    [6.6, 6.6, 2.0, -13.2, matB],
    [9.4, 4.4, 1.8, -12.6, matA],
    [12.0, 5.4, 2.2, -13.5, matB],
  ].forEach(([x, h, w, z, m], idx) => {
    const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, 1.6), m);
    b.position.set(x, h / 2, z);
    const penthouse = new THREE.Mesh(new THREE.BoxGeometry(w * 0.64, 0.48, 1.1), t101M);
    penthouse.position.set(x, h + 0.24, z);
    g.add(b, penthouse);
    if (idx % 2 === 1) {
      const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.03, 0.65, 6), t101M);
      mast.position.set(x, h + 0.78, z);
      const av = new THREE.Mesh(new THREE.SphereGeometry(0.075, 8, 8), redBeaconM);
      av.position.set(x, h + 1.12, z);
      g.add(mast, av);
    }
  });

  return g;
}

export const craft = {
  id: S.id, title: S.title, enterWith: S.enterWith, bed: S.bed, beats: S.beats, notes: S.notes,
  create(ctx) {
    const st = stage(ctx, {
      sky: null, fov: 29, near: 0.05, far: 240,
      look: { tone: 'agx', exposure: 1.06, bloom: 0.36, threshold: 1.12, knee: 0.28, radius: 0.72, contrast: 1.07, saturation: 1.05, vignette: 0.24, grain: 0.006, ca: 0, halation: 0.20, lift: [0.012, 0.008, 0.024], gain: [1.07, 1.01, 0.95], warm: 0.16 },
    });
    const { scene, cam } = st; scene.add(cam);

    // Act 7: Taipei pre-dawn overlook (warm peach-amber sunrise breaking into cool indigo-blue sky)
    const W = cinemaWorld(ctx, scene, {
      envPreset: 'dawn', envI: 1.64,
      fog: '#211c2e', density: 0.017,
      keyColor: '#ffd4a0', keyIntensity: 3.6, keyPos: [3.5, 4.8, -6.5],
      rimColor: '#8cd6f2', rimIntensity: 2.9, rimPos: [5.5, 3.4, 3.8],
      violetColor: '#d094b8', violetIntensity: 2.3, violetPos: [-5.2, 2.8, 3.2],
      hemiIntensity: 0.64,
      backdropOpts: { top: '#141d36', mid: '#3b2d4c', bottom: '#724234', glowL: '#8a4c2a', glowR: '#254466' },
    });

    const floor = dampSlateFloor({ size: 58, color: '#0d111c', wetness: 0.72 });
    floor.mat.envMapIntensity = 0.78;
    scene.add(floor.mesh);

    const skyline = buildTaipeiDawnSkyline();
    scene.add(skyline);

    const plinth = kraftPlinth(W, { r: 2.52, h: 0.26, accent: PAL.amber });
    scene.add(plinth.group);

    // 1:1 Blender Vespa Pride 3D angled gracefully toward the center & camera
    const vespa = paperVespa(W, { paint: 'rainbow', variant: 'sprint', showFlag: true, underglow: true, headBeam: true, scale: 1.08 });
    vespa.group.position.set(-0.92, plinth.topY, 0.14);
    vespa.group.rotation.y = 0.48;
    scene.add(vespa.group);

    const hud = vespaConfiguratorHUD({ orbPos: [-1.62, 2.48, -0.55], orbSpread: 0.24, callouts: false });
    hud.pillG.rotation.y = 0.16;
    hud.pillG.scale.setScalar(0.56);
    scene.add(hud.group);

    const prideMini = miniPrideMapPedestal(W, { scale: 1.06 });
    prideMini.group.position.set(0.96, plinth.topY, 0.20);
    prideMini.group.rotation.y = -0.32;
    scene.add(prideMini.group);

    const previsCard = makeSafePrideOverviewPanel(W, { w: 1.54, h: 0.96 });
    previsCard.group.position.set(1.78, 1.76, -0.58);
    previsCard.group.rotation.y = -0.18;
    const specCard = setGlassPanel(W, { kind: 'spec', w: 1.54, h: 0.96 });
    specCard.group.position.set(-1.62, 1.76, -0.55);
    specCard.group.rotation.y = 0.18;
    scene.add(previsCard.group, specCard.group);

    const bridgeGlow = sprite('#e2c8a4', 2.6, 0.22); bridgeGlow.mesh.position.set(0, 1.25, -0.35);
    scene.add(bridgeGlow.mesh);

    // 3 Holographic Honest-Limitation Pillars rising behind the dual turntable at dawn
    const statDefs = [
      ['01 樣本邊界', '尚缺大樣本前後測', '後續邀文大同學實測', '#3df28e', -2.60, -2.15, 0.26],
      ['02 隱私儲存', '敏感草稿暫存本機', '跨裝置同步排入二期', '#ffb868', 0.02, -3.25, 0.0],
      ['03 價格邊界', '零件參考示意價', '不含車價・工資・驗車', '#5cd8ee', 2.60, -2.15, -0.26],
    ];
    const pillars = statDefs.map(([k, big, sub, acc, x, z, ry]) => {
      const tex = canvasTex(720, 320, (g, w, h) => {
        g.save(); g.scale(2, 2); w /= 2; h /= 2;
        g.clearRect(0, 0, w, h);
        g.fillStyle = 'rgba(12, 18, 34, 0.88)';
        rrect(g, 6, 6, w - 12, h - 12, 24); g.fill();
        g.strokeStyle = acc; g.lineWidth = 4; g.stroke();
        g.textAlign = 'center'; g.textBaseline = 'middle';
        g.fillStyle = acc; g.font = font(700, 22, 'mono'); g.fillText(k, w / 2, 42);
        g.fillStyle = '#ffffff'; g.font = font(800, 34, 'sans'); g.fillText(big, w / 2, 86);
        g.fillStyle = '#c8d8ec'; g.font = font(500, 22, 'sans'); g.fillText(sub, w / 2, 128);
        g.restore();
      }, { srgb: true });
      const card = new THREE.Mesh(
        new THREE.PlaneGeometry(1.68, 0.72),
        new THREE.MeshBasicMaterial({ map: tex, transparent: true, side: THREE.DoubleSide })
      );
      card.position.set(x, 3.42, z);
      card.rotation.y = ry;
      card.userData.noShadow = true;
      scene.add(card);
      return card;
    });

    // Team Roles & Real Taiwan Helpline Board (revealed cleanly above on Beat 2 crane-up)
    const teamTex = canvasTex(1420, 310, (g, w, h) => {
      g.save(); g.scale(2, 2); const lw = w / 2, lh = h / 2;
      g.clearRect(0, 0, lw, lh);
      g.fillStyle = 'rgba(10, 16, 30, 0.94)';
      rrect(g, 6, 5, lw - 12, lh - 10, 16); g.fill();
      g.strokeStyle = 'rgba(255, 208, 122, 0.78)'; g.lineWidth = 2.4; g.stroke();
      g.textAlign = 'center'; g.textBaseline = 'middle';
      g.fillStyle = '#ffd07a'; g.font = font(800, 14, 'mono');
      g.fillText('GROUP 11 · 第 11 組分工與真實求助資源', lw / 2, 24);
      g.fillStyle = '#ffffff'; g.font = font(700, 14, 'sans');
      g.fillText('李丞凱 B3233362 整合/主講　·　徐子薇 B3233508 Vespa 3D 設計', lw / 2, 57);
      g.fillText('孔祥暐 B3232056 議題/資料　·　潘培哲 B3233249 測試/動線', lw / 2, 82);
      g.strokeStyle = 'rgba(255,255,255,0.16)'; g.lineWidth = 1;
      g.beginPath(); g.moveTo(40, 105); g.lineTo(lw - 40, 105); g.stroke();
      g.fillStyle = '#7ce2ff'; g.font = font(700, 12, 'sans');
      g.fillText('一鍵撥號專線：110 報案 · 113 保護 · 1925 安心 · 熱線 02-2392-1969 · 父母專線 02-2392-1970', lw / 2, 129);
      g.restore();
    }, { srgb: true });
    const teamBoard = new THREE.Mesh(
      new THREE.PlaneGeometry(4.65, 1.02),
      new THREE.MeshBasicMaterial({ map: teamTex, transparent: true, side: THREE.DoubleSide })
    );
    teamBoard.position.set(0.02, 3.88, -3.20);
    teamBoard.userData.noShadow = true;
    scene.add(teamBoard);

    const mist = createVolumetricMist(scene, { layers: 5, width: 22, height: 6.0, zStart: -4.2, zStep: -2.2, yCenter: 2.3, color1: '#ffb87c', color2: '#5c78b8', opacity: 0.24 });
    const sunL = createVolumetricShaft({ width: 3.4, height: 9.2, pos: [-2.6, 4.2, -10.5], rot: [0, 0, -0.38], color: '#ffd4a0', opacity: 0.16 });
    const sunR = createVolumetricShaft({ width: 3.2, height: 9.2, pos: [2.8, 4.2, -10.8], rot: [0, 0, 0.34], color: '#ffbe8a', opacity: 0.14 });
    scene.add(sunL.mesh, sunR.mesh);

    const cut = rig(cam, [
      { p: [-2.65, 1.48, 5.75], t: [-0.18, 1.42, -0.15], fov: 30 },
      { p: [0.0, 1.58, 6.45], t: [0, 1.44, -0.35], fov: 37, ease: 2.8 },
      { p: [0.0, 2.58, 8.65], t: [0, 1.65, -2.0], fov: 42, ease: 3.4 },
    ], {
      ease: 2.8,
      drift: (s, P) => {
        const crane = s.k(2, 0, 3.0, E.io2);
        P.x += Math.sin(s.t * 0.2) * 0.08 * (1 - crane);
        P.y += crane * Math.min(0.28, Math.max(0, s.t - 16) * 0.03);
      },
    });

    const refl = createPlanarReflector(ctx, scene, cam, { y: plinth.topY, hide: [floor.mesh, plinth.group] });
    attachPlanarReflection(plinth.inlayMat, refl, { strength: 0.64, distort: 0.008, fresnelPow: 2.2 });
    st.beforeRender = () => refl.update();
    const probe = createLocalEnvProbe(ctx, scene, { pos: [0, 1.18, 0.2] });
    let probeBaked = false;
    const sh = shell(ctx, st, 'craft', { scrimStrength: 0.42 });

    return {
      update(s) {
        cut(s);
        if (!probeBaked && s.t > 0.25) { probeBaked = true; probe.requestBake([vespa.group, prideMini.group]); }
        probe.step();
        pillars.forEach((pl, i) => {
          const pk = s.k(1, 0.25 + i * 0.35, 1.45 + i * 0.35, E.out3);
          if (pk > 0.02) {
            const baseY = i === 1 ? 2.66 : 2.74;
            pl.scale.setScalar(1);
            pl.position.y = baseY + pk * 0.54 + Math.sin(s.t * 1.2 + i) * 0.025;
            pl.material.opacity = pk;
          } else {
            pl.scale.setScalar(0.0001);
            pl.position.y = -2.5;
            pl.material.opacity = 0;
          }
        });
        const k = s.k(1, 0.4, 3.0, E.io3);
        const tk = s.k(2, 0.15, 1.15, E.out3);
        teamBoard.material.opacity = tk;
        teamBoard.position.y = 3.72 + tk * 0.22;
        teamBoard.scale.setScalar(0.88 + 0.12 * tk);
        vespa.group.position.x = -0.92 + k * 0.1;
        vespa.flutterFlag(s.t, 0.9);
        hud.setActive('chameleon', s.t);
        prideMini.group.position.x = 0.96 - k * 0.1;
        prideMini.update(s.t);
        previsCard.group.position.y = 1.76 + Math.sin(s.t * 1.1) * 0.025;
        specCard.group.position.y = 1.80 + Math.cos(s.t * 1.1) * 0.025;
        bridgeGlow.U.uI.value = 0.16 + 0.22 * k;
        mist.update(s.t);
        sunL.update(s.t);
        sunR.update(s.t);
        s.once('craft_merge', s.at(1) >= 0.8, () => playCueFoley('check', 0.45));
        sh.update(s);
      },
      render(rt, s) { st.render(rt, s); },
    };
  },
};
