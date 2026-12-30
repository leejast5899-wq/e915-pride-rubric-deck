// Act 8: devprocess — 0d67d47 APP 開發實戰過程（1920px 原色直出螢幕 × 零 Bloom × 極速渲染）
import * as THREE from 'three';
import { stage, E } from '@engine/scene.js';
import { byId } from '../script.js';
import { shell } from './lib/shell.js';
import { rig } from './lib/kit.js';
import { canvasTex, rrect, font } from './lib/paper-kit.js';
import { cinemaWorld, dampSlateFloor, createVolumetricMist } from './lib/pbr-studio.js';
import { playCueFoley } from './lib/live-demo.js';

const S = byId('devprocess');

function makeHeaderTex(badge, title, accent) {
  return canvasTex(920, 152, (g, w, h) => {
    g.save();
    g.scale(2, 2);
    const lw = w / 2, lh = h / 2;
    g.clearRect(0, 0, lw, lh);
    g.fillStyle = '#0d1322';
    rrect(g, 5, 5, lw - 10, lh - 10, 16);
    g.fill();
    g.strokeStyle = accent;
    g.lineWidth = 2.8;
    g.stroke();
    g.textBaseline = 'middle';
    g.textAlign = 'left';
    g.fillStyle = accent;
    g.font = font(900, 15, 'mono');
    g.fillText(badge, 20, 23);
    g.fillStyle = '#ffffff';
    g.font = font(900, 24, 'sans');
    g.fillText(title, 20, 50);
    g.restore();
  }, { srgb: true });
}

function makeGalleryFrame(tex, aspect, targetH, badge, title, accent) {
  const g = new THREE.Group();
  const h = targetH;
  const w = targetH * aspect;

  // Clean flat dark aluminum bezel (MeshBasicMaterial = zero PBR cost, razor crisp)
  const bezel = new THREE.Mesh(
    new THREE.BoxGeometry(w + 0.12, h + 0.12, 0.05),
    new THREE.MeshBasicMaterial({ color: '#182032' })
  );
  bezel.position.z = -0.032;
  g.add(bezel);

  const bar = new THREE.Mesh(
    new THREE.BoxGeometry(w + 0.08, 0.032, 0.06),
    new THREE.MeshBasicMaterial({ color: accent })
  );
  bar.position.set(0, -h / 2 - 0.05, -0.01);
  g.add(bar);

  // Unlit 1:1 true-color screenshot plane (zero reflection glare, zero fog washout, aniso=16)
  tex.anisotropy = 16;
  const screenMat = new THREE.MeshBasicMaterial({ map: tex, fog: false });
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(w, h), screenMat);
  screen.position.z = 0.004;
  g.add(screen);

  const labelW = Math.max(w * 0.96, 1.56);
  const labelH = labelW * (152 / 920);
  const header = new THREE.Mesh(
    new THREE.PlaneGeometry(labelW, labelH),
    new THREE.MeshBasicMaterial({ map: makeHeaderTex(badge, title, accent), transparent: true, fog: false })
  );
  header.position.set(0, h / 2 + labelH / 2 + 0.11, 0.01);
  g.add(header);

  const stand = new THREE.Mesh(
    new THREE.BoxGeometry(0.08, 1.05, 0.08),
    new THREE.MeshBasicMaterial({ color: '#1c2436' })
  );
  stand.position.set(0, -h / 2 - 0.58, -0.03);
  g.add(stand);

  return { group: g, screenMat };
}

function makeKpiTex(val, sub, accent) {
  return canvasTex(560, 168, (g, w, h) => {
    g.save();
    g.scale(2, 2);
    const lw = w / 2, lh = h / 2;
    g.clearRect(0, 0, lw, lh);
    g.fillStyle = '#0d1424';
    rrect(g, 5, 5, lw - 10, lh - 10, 18);
    g.fill();
    g.strokeStyle = accent;
    g.lineWidth = 3;
    g.stroke();
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillStyle = accent;
    g.font = font(900, 30, 'mono');
    g.fillText(val, lw / 2, 30);
    g.fillStyle = '#e6eef8';
    g.font = font(700, 16.5, 'sans');
    g.fillText(sub, lw / 2, 60);
    g.restore();
  }, { srgb: true });
}

export const devprocess = {
  id: S.id, title: S.title, enterWith: S.enterWith, bed: S.bed, beats: S.beats, notes: S.notes,
  create(ctx) {
    // 1:1 true-color unlit pipeline: crisp white screenshots, zero bloom haze, ultra-fast GPU
    const st = stage(ctx, {
      sky: null, fov: 36, near: 0.05, far: 180,
      look: { tone: 'none', exposure: 1.0, bloom: 0, contrast: 1.0, saturation: 1.0, vignette: 0.10, grain: 0, ca: 0, halation: 0, sharp: 0.88, lift: [0, 0, 0], gain: [1, 1, 1], warm: 0 },
    });
    const { scene, cam } = st;
    scene.add(cam);

    cinemaWorld(ctx, scene, {
      envPreset: 'dawn', envI: 1.15,
      fog: '#0f1522', density: 0.006,
      keyColor: '#ffe4c4', keyIntensity: 1.8, keyPos: [-3.5, 6.2, 6.5],
      rimColor: '#90d6f2', rimIntensity: 1.4, rimPos: [6.0, 4.4, -3.5],
      violetColor: '#b07cff', violetIntensity: 0.8, violetPos: [0, 4.0, -5.0],
      hemiIntensity: 0.65,
      backdropOpts: { top: '#0c1220', mid: '#141b2e', bottom: '#1b1a28', glowL: '#302220', glowR: '#162c44' },
    });

    const floor = dampSlateFloor({ size: 66, color: '#141a28', wetness: 0.30 });
    scene.add(floor.mesh);

    // Overhead 4-stage pipeline rail (0d67d47 minimal labels)
    const railTex = canvasTex(2200, 140, (g, w, h) => {
      g.clearRect(0, 0, w, h);
      g.fillStyle = '#0d1322';
      rrect(g, 14, 12, w - 28, h - 24, 42);
      g.fill();
      g.strokeStyle = 'rgba(255, 208, 122, 0.70)';
      g.lineWidth = 3.5;
      g.stroke();
      const steps = [
        ['① Stitch 設計系統', '#5cd8ee', 285],
        ['② AI Studio 原型', '#c098ff', 825],
        ['③ Antigravity 重構', '#ffd07a', 1365],
        ['④ GitHub 部署', '#42e695', 1905],
      ];
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      steps.forEach(([txt, col, cx], idx) => {
        g.fillStyle = col;
        g.font = font(900, 38, 'sans');
        g.fillText(txt, cx, h / 2 + 1);
        if (idx < 3) {
          g.fillStyle = 'rgba(255,255,255,0.55)';
          g.font = font(800, 40, 'mono');
          g.fillText('→', cx + 270, h / 2 + 1);
        }
      });
    }, { srgb: true });
    const rail = new THREE.Mesh(
      new THREE.PlaneGeometry(11.6, 0.74),
      new THREE.MeshBasicMaterial({ map: railTex, transparent: true, fog: false })
    );
    rail.position.set(-0.05, 4.30, -0.50);
    scene.add(rail);

    // Left Wing (Beat 0): Stitch × AI Studio
    const fStitch = makeGalleryFrame(
      ctx.tex('proc_stitch', { srgb: true }), 1.7091, 1.48,
      '12/02 · GOOGLE STITCH', '設計系統與手機線框', '#5cd8ee'
    );
    fStitch.group.position.set(-5.70, 2.08, -0.22);
    fStitch.group.rotation.y = 0.08;

    const fAiStudio = makeGalleryFrame(
      ctx.tex('proc_aistudio', { srgb: true }), 1.5789, 1.48,
      '12/09 · GOOGLE AI STUDIO', '初代 Vespa 3D 原型', '#c098ff'
    );
    fAiStudio.group.position.set(-2.70, 2.08, -0.10);
    fAiStudio.group.rotation.y = 0.04;

    const pivotTex = canvasTex(1480, 128, (g, w, h) => {
      g.clearRect(0, 0, w, h);
      g.fillStyle = '#241414';
      rrect(g, 8, 8, w - 16, h - 16, 22);
      g.fill();
      g.strokeStyle = '#ff9c6e';
      g.lineWidth = 3.5;
      g.stroke();
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillStyle = '#ffd2bc';
      g.font = font(800, 30, 'sans');
      g.fillText('初版痛點：暗色 AI 味重・單機缺串連・模型偏大  →  導入 Antigravity 重構', w / 2, h / 2 + 1);
    }, { srgb: true });
    const pivotBanner = new THREE.Mesh(
      new THREE.PlaneGeometry(5.65, 0.49),
      new THREE.MeshBasicMaterial({ map: pivotTex, transparent: true, fog: false })
    );
    pivotBanner.position.set(-4.20, 1.06, 0.22);

    // Center/Right Wing (Beat 1 Hero): Antigravity 3-screen evolution
    const fAg1223 = makeGalleryFrame(
      ctx.tex('proc_ag_1223', { srgb: true }), 0.4739, 1.88,
      '12/23 輕量版', '白底行動卡片 UI', '#5cd8ee'
    );
    fAg1223.group.position.set(0.32, 1.66, 0.12);
    fAg1223.group.rotation.y = 0.08;

    const fAgDesk = makeGalleryFrame(
      ctx.tex('proc_ag_desktop', { srgb: true }), 1.6000, 1.78,
      '12/30 桌機定版', '三合一 Chameleon 隨烤漆換色', '#ffd07a'
    );
    fAgDesk.group.position.set(2.75, 1.70, -0.02);

    const fAgMob = makeGalleryFrame(
      ctx.tex('proc_ag_mobile', { srgb: true }), 0.4621, 1.88,
      '12/30 手機實測', '390px 五分頁零溢出', '#42e695'
    );
    fAgMob.group.position.set(5.18, 1.66, 0.12);
    fAgMob.group.rotation.y = -0.08;

    scene.add(fStitch.group, fAiStudio.group, pivotBanner, fAg1223.group, fAgDesk.group, fAgMob.group);

    // 4 High-DPI KPI badges cleanly above all screen headers
    const badgeDefs = [
      ['85%', 'GLB 模型瘦身', '#42e695', 0.35],
      ['168 KB', '首載極速秒開', '#5cd8ee', 1.95],
      ['3 合 1', '跨模組即時聯動', '#ffd07a', 3.55],
      ['0 Error', '雙端自動化 QA', '#c098ff', 5.15],
    ];
    const badges = badgeDefs.map(([val, sub, col, x]) => {
      const m = new THREE.Mesh(
        new THREE.PlaneGeometry(1.48, 0.44),
        new THREE.MeshBasicMaterial({ map: makeKpiTex(val, sub, col), transparent: true, fog: false })
      );
      m.position.set(x, 3.58, 0.14);
      scene.add(m);
      return m;
    });

    scene.traverse((o) => { if (o.isMesh) { o.castShadow = false; } });

    const mist = createVolumetricMist(scene, { layers: 2, width: 22, height: 4.5, zStart: -4.2, zStep: -2.4, yCenter: 2.0, color1: '#d8b48c', color2: '#5a94c8', opacity: 0.08 });

    const cut = rig(cam, [
      { p: [-4.20, 1.98, 5.55], t: [-4.20, 1.88, -0.10], fov: 36 },
      { p: [2.75, 2.04, 6.45], t: [2.75, 2.00, 0.0], fov: 38, ease: 2.5 },
      { p: [-0.15, 2.30, 12.15], t: [-0.15, 2.08, -0.25], fov: 41, ease: 2.6 },
    ], {
      ease: 2.5,
      drift: (s, P) => {
        P.x += Math.sin(s.t * 0.20) * 0.05;
        P.y += Math.cos(s.t * 0.16) * 0.02;
      },
    });

    const sh = shell(ctx, st, 'devprocess', { scrimStrength: 0.34 });

    return {
      update(s) {
        cut(s);
        badges.forEach((b, i) => {
          const bk = s.beat === 0 ? 0.25 : s.k(1, 0.25 + i * 0.22, 0.95 + i * 0.22, E.out3);
          b.material.opacity = s.beat === 2 ? 1.0 : bk;
          b.position.y = 3.56 + Math.sin(s.t * 1.2 + i) * 0.012;
        });
        s.once('dev_shutter', s.at(1) >= 0.75, () => playCueFoley('check', 0.42));
        mist.update(s.t);
        sh.update(s);
      },
      render(rt, s) { st.render(rt, s); },
    };
  },
};
