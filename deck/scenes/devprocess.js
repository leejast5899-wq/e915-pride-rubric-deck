// Act 8: devprocess — APP 開發實戰過程全紀錄展間（Stitch × AI Studio × Antigravity 三階段真實截圖）
import * as THREE from 'three';
import { stage, E } from '@engine/scene.js';
import { byId } from '../script.js';
import { shell } from './lib/shell.js';
import { rig } from './lib/kit.js';
import { canvasTex, rrect, font } from './lib/paper-kit.js';
import { cinemaWorld, dampSlateFloor, createVolumetricMist } from './lib/pbr-studio.js';
import { playCueFoley } from './lib/live-demo.js';

const S = byId('devprocess');

function makeHeaderTex(badge, title, sub, accent) {
  return canvasTex(760, 148, (g, w, h) => {
    g.save();
    g.scale(2, 2);
    const lw = w / 2, lh = h / 2;
    g.clearRect(0, 0, lw, lh);
    g.fillStyle = 'rgba(10, 14, 26, 0.94)';
    rrect(g, 4, 4, lw - 8, lh - 8, 14);
    g.fill();
    g.strokeStyle = accent;
    g.lineWidth = 2.5;
    g.stroke();
    g.textBaseline = 'middle';
    g.textAlign = 'left';
    g.fillStyle = accent;
    g.font = font(800, 12.5, 'mono');
    g.fillText(badge, 16, 20);
    g.fillStyle = '#ffffff';
    g.font = font(800, 19, 'sans');
    g.fillText(title, 16, 42);
    g.fillStyle = '#c4d2e6';
    g.font = font(500, 12.5, 'sans');
    g.fillText(sub, 16, 61);
    g.restore();
  }, { srgb: true });
}

function makeGalleryFrame(tex, aspect, targetH, badge, title, sub, accent) {
  const g = new THREE.Group();
  const h = targetH;
  const w = targetH * aspect;

  // Metallic bezel
  const frame = new THREE.Mesh(
    new THREE.BoxGeometry(w + 0.14, h + 0.14, 0.08),
    new THREE.MeshStandardMaterial({ color: '#1b2234', metalness: 0.78, roughness: 0.24 })
  );
  frame.position.z = -0.045;
  g.add(frame);

  // Subtle colored edge light bar along bottom
  const glowBar = new THREE.Mesh(
    new THREE.BoxGeometry(w + 0.08, 0.03, 0.09),
    new THREE.MeshBasicMaterial({ color: accent })
  );
  glowBar.position.set(0, -h / 2 - 0.055, -0.01);
  g.add(glowBar);

  // Exact aspect screen plane with calibrated self-illumination so screenshots pop cleanly
  const screenMat = new THREE.MeshStandardMaterial({
    map: tex,
    emissiveMap: tex,
    emissive: new THREE.Color('#ffffff'),
    emissiveIntensity: 0.56,
    roughness: 0.26,
    metalness: 0.04,
  });
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(w, h), screenMat);
  screen.position.z = 0.002;
  screen.userData.noShadow = true;
  g.add(screen);

  // Top label plate
  const labelW = Math.max(w * 0.96, 1.52);
  const labelH = labelW * (148 / 760);
  const header = new THREE.Mesh(
    new THREE.PlaneGeometry(labelW, labelH),
    new THREE.MeshBasicMaterial({ map: makeHeaderTex(badge, title, sub, accent), transparent: true })
  );
  header.position.set(0, h / 2 + labelH / 2 + 0.12, 0.01);
  header.userData.noShadow = true;
  g.add(header);

  // Support stand down to floor when placed around y ~ 1.75
  const standH = 1.05;
  const stand = new THREE.Mesh(
    new THREE.BoxGeometry(0.10, standH, 0.10),
    new THREE.MeshStandardMaterial({ color: '#1e2536', metalness: 0.72, roughness: 0.30 })
  );
  stand.position.set(0, -h / 2 - standH / 2 - 0.06, -0.04);
  g.add(stand);

  return { group: g, screenMat, w, h };
}

function makePillTex(text, sub, accent) {
  return canvasTex(440, 132, (g, w, h) => {
    g.save();
    g.scale(2, 2);
    const lw = w / 2, lh = h / 2;
    g.clearRect(0, 0, lw, lh);
    g.fillStyle = 'rgba(10, 16, 30, 0.94)';
    rrect(g, 4, 3, lw - 8, lh - 6, 14);
    g.fill();
    g.strokeStyle = accent;
    g.lineWidth = 2.4;
    g.stroke();
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillStyle = accent;
    g.font = font(900, 21, 'mono');
    g.fillText(text, lw / 2, 25);
    g.fillStyle = '#dce6f5';
    g.font = font(600, 11.5, 'sans');
    g.fillText(sub, lw / 2, 48);
    g.restore();
  }, { srgb: true });
}

export const devprocess = {
  id: S.id, title: S.title, enterWith: S.enterWith, bed: S.bed, beats: S.beats, notes: S.notes,
  create(ctx) {
    const st = stage(ctx, {
      sky: null, fov: 36, near: 0.05, far: 220,
      look: { tone: 'agx', exposure: 1.06, bloom: 0.28, threshold: 1.18, knee: 0.26, radius: 0.65, contrast: 1.06, saturation: 1.04, vignette: 0.22, grain: 0.004, ca: 0, halation: 0.14, lift: [0.006, 0.008, 0.016], gain: [1.03, 1.01, 0.99], warm: 0.04 },
    });
    const { scene, cam } = st;
    scene.add(cam);

    cinemaWorld(ctx, scene, {
      envPreset: 'dawn', envI: 1.50,
      fog: '#121826', density: 0.013,
      keyColor: '#ffe4c4', keyIntensity: 3.1, keyPos: [-3.5, 6.2, 6.5],
      rimColor: '#90d6f2', rimIntensity: 2.6, rimPos: [6.0, 4.4, -3.5],
      violetColor: '#b07cff', violetIntensity: 1.6, violetPos: [0, 4.0, -5.0],
      hemiIntensity: 0.66,
      backdropOpts: { top: '#0e1322', mid: '#1a2034', bottom: '#231e2c', glowL: '#4a3228', glowR: '#1a3656' },
    });

    const floor = dampSlateFloor({ size: 70, color: '#141926', wetness: 0.48 });
    scene.add(floor.mesh);

    // Overhead 4-stage pipeline rail spanning both wings
    const railTex = canvasTex(1920, 128, (g, w, h) => {
      g.clearRect(0, 0, w, h);
      g.fillStyle = 'rgba(10, 14, 26, 0.88)';
      rrect(g, 16, 12, w - 32, h - 24, 34);
      g.fill();
      g.strokeStyle = 'rgba(255, 208, 122, 0.45)';
      g.lineWidth = 3;
      g.stroke();
      const steps = [
        ['① Stitch 介面系統', '#5cd8ee', 250],
        ['② AI Studio 原型實作', '#b07cff', 720],
        ['③ Antigravity 重構整合', '#ffd07a', 1190],
        ['④ GitHub 公開部署', '#42e695', 1660],
      ];
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      steps.forEach(([txt, col, cx], idx) => {
        g.fillStyle = col;
        g.font = font(800, 32, 'sans');
        g.fillText(txt, cx, h / 2);
        if (idx < 3) {
          g.fillStyle = 'rgba(255,255,255,0.45)';
          g.font = font(700, 34, 'mono');
          g.fillText('→', cx + 235, h / 2);
        }
      });
    }, { srgb: true });
    const rail = new THREE.Mesh(
      new THREE.PlaneGeometry(11.4, 0.76),
      new THREE.MeshBasicMaterial({ map: railTex, transparent: true })
    );
    rail.position.set(-0.05, 4.28, -0.55);
    rail.userData.noShadow = true;
    scene.add(rail);

    // Load 5 real screenshots from PPTX extraction (exact aspects measured in Step 1)
    const fStitch = makeGalleryFrame(
      ctx.tex('proc_stitch', { srgb: true }), 1.7094, 1.44,
      'STEP 01 · 12/02 STITCH', '設計系統與手機線框', '華岡食光練習 → 元件思維遷移', '#5cd8ee'
    );
    fStitch.group.position.set(-5.65, 2.08, -0.25);
    fStitch.group.rotation.y = 0.12;

    const fAiStudio = makeGalleryFrame(
      ctx.tex('proc_aistudio', { srgb: true }), 1.5789, 1.44,
      'STEP 02 · 12/09 AI STUDIO', '初代 Vespa Pride 3D 原型', '分享實機原型給李珉愷老師審閱', '#b07cff'
    );
    fAiStudio.group.position.set(-2.72, 2.08, -0.10);
    fAiStudio.group.rotation.y = 0.06;

    // Pain-point transition banner neatly beneath left wing (above bottom headline)
    const pivotTex = canvasTex(1380, 120, (g, w, h) => {
      g.clearRect(0, 0, w, h);
      g.fillStyle = 'rgba(34, 18, 16, 0.92)';
      rrect(g, 8, 6, w - 16, h - 12, 18);
      g.fill();
      g.strokeStyle = '#ff9c6e';
      g.lineWidth = 3;
      g.stroke();
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillStyle = '#ffb896';
      g.font = font(700, 23, 'sans');
      g.fillText('初版實測轉折：暗色霓虹 AI 味重 · 單機功能孤島 · GLB 12.88 MB 偏大  →  導入 Antigravity 重構', w / 2, h / 2);
    }, { srgb: true });
    const pivotBanner = new THREE.Mesh(
      new THREE.PlaneGeometry(5.55, 0.48),
      new THREE.MeshBasicMaterial({ map: pivotTex, transparent: true })
    );
    pivotBanner.position.set(-4.18, 1.06, 0.25);
    pivotBanner.rotation.y = 0.08;
    pivotBanner.userData.noShadow = true;

    // Right/Center wing (Beat 1 Hero): Antigravity 3-screen evolution
    const fAg1223 = makeGalleryFrame(
      ctx.tex('proc_ag_1223', { srgb: true }), 0.4742, 1.84,
      '12/23 單機輕量', '白底獨立版', '清爽 WebGL 模組', '#5cd8ee'
    );
    fAg1223.group.position.set(0.35, 1.62, 0.14);
    fAg1223.group.rotation.y = 0.12;

    const fAgDesk = makeGalleryFrame(
      ctx.tex('proc_ag_desktop', { srgb: true }), 1.6000, 1.72,
      '12/30 桌機定版', '三合一 Chameleon 暖紙編輯風', '改車 × 15 據點地圖 × 出櫃模擬對話', '#ffd07a'
    );
    fAgDesk.group.position.set(2.75, 1.66, -0.05);

    const fAgMob = makeGalleryFrame(
      ctx.tex('proc_ag_mobile', { srgb: true }), 0.4625, 1.84,
      '12/30 手機實測', '390px 零溢出', '5 分頁即開即用', '#42e695'
    );
    fAgMob.group.position.set(5.15, 1.62, 0.14);
    fAgMob.group.rotation.y = -0.12;

    scene.add(fStitch.group, fAiStudio.group, pivotBanner, fAg1223.group, fAgDesk.group, fAgMob.group);

    // 4 floating metric badges cleanly above all 3 screen headers
    const badgeDefs = [
      ['85%', 'GLB 模型瘦身 12.88→1.85MB', '#42e695', 0.38],
      ['168.3 KB', 'gzip 首屏離線秒開', '#5cd8ee', 1.96],
      ['3 合 1', '車色・據點・對話聯動', '#ffd07a', 3.54],
      ['0 Error', '桌機＋390px 雙端 QA', '#c098ff', 5.12],
    ];
    const badges = badgeDefs.map(([val, sub, col, x]) => {
      const m = new THREE.Mesh(
        new THREE.PlaneGeometry(1.48, 0.45),
        new THREE.MeshBasicMaterial({ map: makePillTex(val, sub, col), transparent: true })
      );
      m.position.set(x, 3.54, 0.15);
      m.userData.noShadow = true;
      scene.add(m);
      return m;
    });

    const mist = createVolumetricMist(scene, { layers: 3, width: 24, height: 5.0, zStart: -4.2, zStep: -2.0, yCenter: 2.0, color1: '#ffd6aa', color2: '#6eb4e8', opacity: 0.12 });

    const cut = rig(cam, [
      { p: [-4.18, 1.98, 5.55], t: [-4.18, 1.88, -0.10], fov: 36 },
      { p: [2.75, 2.02, 6.45], t: [2.75, 1.98, 0.0], fov: 38, ease: 2.6 },
      { p: [-0.15, 2.28, 12.15], t: [-0.15, 2.06, -0.25], fov: 41, ease: 2.8 },
    ], {
      ease: 2.6,
      drift: (s, P) => {
        P.x += Math.sin(s.t * 0.22) * 0.06;
        P.y += Math.cos(s.t * 0.18) * 0.025;
      },
    });

    const sh = shell(ctx, st, 'devprocess', { scrimStrength: 0.42 });

    return {
      update(s) {
        cut(s);
        const evo = [fAg1223, fAgDesk, fAgMob];
        evo.forEach((f, i) => {
          const k = s.beat < 1 ? 0.55 : 0.45 + 0.55 * s.k(1, 0.15 + i * 0.45, 1.0 + i * 0.45, E.out3);
          f.screenMat.emissiveIntensity = 0.24 + 0.36 * k;
        });
        badges.forEach((b, i) => {
          const bk = s.beat === 0 ? 0.22 : s.k(1, 0.4 + i * 0.28, 1.2 + i * 0.28, E.out3);
          b.material.opacity = s.beat === 2 ? 1.0 : bk;
          b.position.y = 3.50 + (s.beat === 1 ? bk * 0.08 : 0.05) + Math.sin(s.t * 1.4 + i) * 0.016;
        });
        s.once('dev_shutter', s.at(1) >= 0.85, () => playCueFoley('check', 0.45));
        mist.update(s.t);
        sh.update(s);
      },
      render(rt, s) { st.render(rt, s); },
    };
  },
};
