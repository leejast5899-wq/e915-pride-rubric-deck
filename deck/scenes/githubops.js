// Act 9: githubops — 0d67d47 GitHub × 雙旗艦實機（1920px 原色直出 × 零 Bloom × 極速渲染）
import * as THREE from 'three';
import { stage, E } from '@engine/scene.js';
import { byId } from '../script.js';
import { shell } from './lib/shell.js';
import { rig } from './lib/kit.js';
import { canvasTex, rrect, font } from './lib/paper-kit.js';
import { cinemaWorld, dampSlateFloor, createVolumetricMist } from './lib/pbr-studio.js';
import { playCueFoley } from './lib/live-demo.js';

const S = byId('githubops');

function makeScreenHeader(badge, title, sub, accent) {
  return canvasTex(960, 176, (g, w, h) => {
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
    g.font = font(900, 14.5, 'mono');
    g.fillText(badge, 20, 22);
    g.fillStyle = '#ffffff';
    g.font = font(900, 24, 'sans');
    g.fillText(title, 20, 48);
    if (sub) {
      g.fillStyle = '#c8d8ee';
      g.font = font(600, 14.5, 'sans');
      g.fillText(sub, 20, 71);
    }
    g.restore();
  }, { srgb: true });
}

function makeFramedShot(tex, aspect, targetH, badge, title, sub, accent) {
  const g = new THREE.Group();
  const h = targetH;
  const w = targetH * aspect;

  const bezel = new THREE.Mesh(
    new THREE.BoxGeometry(w + 0.12, h + 0.12, 0.05),
    new THREE.MeshBasicMaterial({ color: '#161f30' })
  );
  bezel.position.z = -0.032;
  g.add(bezel);

  const bar = new THREE.Mesh(
    new THREE.BoxGeometry(w + 0.08, 0.032, 0.06),
    new THREE.MeshBasicMaterial({ color: accent })
  );
  bar.position.set(0, -h / 2 - 0.05, -0.01);
  g.add(bar);

  tex.anisotropy = 16;
  const screenMat = new THREE.MeshBasicMaterial({ map: tex, fog: false });
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(w, h), screenMat);
  screen.position.z = 0.004;
  g.add(screen);

  const lw = Math.max(w * 0.94, 2.0);
  const lh = lw * (176 / 960);
  const head = new THREE.Mesh(
    new THREE.PlaneGeometry(lw, lh),
    new THREE.MeshBasicMaterial({ map: makeScreenHeader(badge, title, sub, accent), transparent: true, fog: false })
  );
  head.position.set(0, h / 2 + lh / 2 + 0.10, 0.01);
  g.add(head);

  const stand = new THREE.Mesh(
    new THREE.BoxGeometry(0.09, 1.0, 0.09),
    new THREE.MeshBasicMaterial({ color: '#1c2436' })
  );
  stand.position.set(0, -h / 2 - 0.56, -0.03);
  g.add(stand);

  return { group: g, screenMat };
}

function makeOpsCardTex(check, title, desc, accent) {
  return canvasTex(960, 260, (g, w, h) => {
    g.save();
    g.scale(2, 2);
    const lw = w / 2, lh = h / 2;
    g.clearRect(0, 0, lw, lh);
    g.fillStyle = '#0d1424';
    rrect(g, 6, 6, lw - 12, lh - 12, 20);
    g.fill();
    g.strokeStyle = accent;
    g.lineWidth = 3.2;
    g.stroke();
    g.textBaseline = 'middle';
    g.textAlign = 'left';
    g.fillStyle = accent;
    g.font = font(900, 30, 'mono');
    g.fillText(check, 24, 42);
    g.fillStyle = '#ffffff';
    g.font = font(900, 27, 'sans');
    g.fillText(title, 62, 42);
    g.fillStyle = '#dce6f5';
    g.font = font(600, 21, 'sans');
    g.fillText(desc, 24, 88);
    g.restore();
  }, { srgb: true });
}

export const githubops = {
  id: S.id, title: S.title, enterWith: S.enterWith, bed: S.bed, beats: S.beats, notes: S.notes,
  create(ctx) {
    // 1:1 true-color sharp UI screenshots + zero bloom passes
    const st = stage(ctx, {
      sky: null, fov: 38, near: 0.05, far: 180,
      look: { tone: 'none', exposure: 1.0, bloom: 0, contrast: 1.0, saturation: 1.0, vignette: 0.10, grain: 0, ca: 0, halation: 0, sharp: 0.88, lift: [0, 0, 0], gain: [1, 1, 1], warm: 0 },
    });
    const { scene, cam } = st;
    scene.add(cam);

    cinemaWorld(ctx, scene, {
      envPreset: 'dawn', envI: 1.15,
      fog: '#0f1624', density: 0.006,
      keyColor: '#a8e0ff', keyIntensity: 1.8, keyPos: [2.0, 6.2, 6.5],
      rimColor: '#ffd4a0', rimIntensity: 1.4, rimPos: [-5.5, 4.2, -3.5],
      violetColor: '#b07cff', violetIntensity: 0.9, violetPos: [6.0, 3.8, -4.0],
      hemiIntensity: 0.65,
      backdropOpts: { top: '#0b1222', mid: '#141c32', bottom: '#1b1a2a', glowL: '#18384c', glowR: '#3a2620' },
    });

    const floor = dampSlateFloor({ size: 68, color: '#111826', wetness: 0.30 });
    scene.add(floor.mesh);

    // --- LEFT WING (Beat 0): GitHub Repo + Commit History ---
    const fRepo = makeFramedShot(
      ctx.tex('proc_gh_repo', { srgb: true }), 1.4884, 1.78,
      'GITHUB PUBLIC REPO', 'leejast5899-wq/coming-out-app', 'js/ · vespa/ · sw.js · 404.html · manifest', '#42e695'
    );
    fRepo.group.position.set(-6.75, 1.84, -0.20);
    fRepo.group.rotation.y = 0.08;

    const fCommits = makeFramedShot(
      ctx.tex('proc_gh_commits', { srgb: true }), 1.8824, 1.56,
      'ITERATION HISTORY', '7 筆真實迭代 Commit', '公開免登入 · 完整版本回溯紀錄', '#5cd8ee'
    );
    fCommits.group.position.set(-3.55, 1.78, -0.08);
    fCommits.group.rotation.y = 0.04;

    // --- CENTER WING (Beat 1 HERO): Flagship Live App Dual Screens (0d67d47 Slides 6–7) ---
    const fComing = makeFramedShot(
      ctx.tex('app_comingout', { srgb: true }), 1.6000, 1.94,
      'LIVE APP 01 · 出櫃模擬對話', '出櫃前與家人練習室', '5 位家人 · 雙軌儀表 · NVC＋長輩大字包', '#ff8da6'
    );
    fComing.group.position.set(0.45, 1.88, 0.0);
    fComing.group.rotation.y = 0.05;

    const fMap = makeFramedShot(
      ctx.tex('app_map', { srgb: true }), 1.6000, 1.94,
      'LIVE APP 02 · 15 據點地圖', '同志友善安全路線地圖', '12 友善(7 深談) · 30–50m 偏移 · 5D＋偽裝', '#ffd07a'
    );
    fMap.group.position.set(4.15, 1.88, 0.0);
    fMap.group.rotation.y = -0.05;

    const bridgeTex = canvasTex(720, 124, (g, w, h) => {
      g.clearRect(0, 0, w, h);
      g.fillStyle = '#121a2e';
      rrect(g, 8, 8, w - 16, h - 16, 52);
      g.fill();
      g.strokeStyle = '#ffd07a';
      g.lineWidth = 4.5;
      g.stroke();
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillStyle = '#ffe5a8';
      g.font = font(900, 32, 'sans');
      g.fillText('騎愛車赴約  ⇄  演練出櫃對話', w / 2, h / 2 + 1);
    }, { srgb: true });
    const bridgePill = new THREE.Mesh(
      new THREE.PlaneGeometry(2.35, 0.41),
      new THREE.MeshBasicMaterial({ map: bridgeTex, transparent: true, fog: false })
    );
    bridgePill.position.set(2.30, 3.80, 0.30);

    const curve = new THREE.QuadraticBezierCurve3(
      new THREE.Vector3(1.15, 3.50, -0.05),
      new THREE.Vector3(2.30, 4.18, 0.02),
      new THREE.Vector3(3.45, 3.50, -0.05)
    );
    const arc = new THREE.Mesh(
      new THREE.TubeGeometry(curve, 24, 0.020, 6, false),
      new THREE.MeshBasicMaterial({ color: '#ffd07a', transparent: true, opacity: 0.78 })
    );

    scene.add(fRepo.group, fCommits.group, fComing.group, fMap.group, bridgePill, arc);

    // --- RIGHT WING (Beat 2): 0d67d47 Slide 10 Minimal Check Cards ---
    const opsDefs = [
      ['✓', '.gitignore 隔離設定', '公開倉庫零外洩 API 金鑰', '#42e695', 2.66],
      ['✓', '404.html 自動重導', '根治手機誤貼全形括號 404', '#5cd8ee', 1.80],
      ['✓', 'GitHub Pages HTTPS', '免費 HTTPS ＋ PWA 離線快取', '#ffd07a', 0.94],
    ];
    const opsCards = opsDefs.map(([chk, title, desc, col, y]) => {
      const m = new THREE.Mesh(
        new THREE.PlaneGeometry(2.58, 0.70),
        new THREE.MeshBasicMaterial({ map: makeOpsCardTex(chk, title, desc, col), transparent: true, fog: false })
      );
      m.position.set(7.65, y, 0.16);
      m.rotation.y = -0.18;
      scene.add(m);
      return { m, baseY: y };
    });

    scene.traverse((o) => { if (o.isMesh) { o.castShadow = false; } });

    const mist = createVolumetricMist(scene, { layers: 2, width: 24, height: 4.5, zStart: -4.2, zStep: -2.4, yCenter: 2.0, color1: '#5a9ee0', color2: '#d8b480', opacity: 0.08 });

    const cut = rig(cam, [
      { p: [-5.15, 1.88, 5.65], t: [-5.15, 1.80, -0.15], fov: 36 },
      { p: [2.30, 2.08, 6.75], t: [2.30, 2.04, 0.0], fov: 40, ease: 2.5 },
      { p: [5.45, 2.00, 6.85], t: [5.45, 1.86, 0.05], fov: 39, ease: 2.6 },
    ], {
      ease: 2.5,
      drift: (s, P) => {
        P.x += Math.sin(s.t * 0.20) * 0.05;
        P.y += Math.cos(s.t * 0.16) * 0.02;
      },
    });

    const sh = shell(ctx, st, 'githubops', { scrimStrength: 0.34 });

    return {
      update(s) {
        cut(s);
        const arcOn = s.beat >= 1 ? 0.4 + 0.6 * s.k(1, 0.2, 1.1, E.out3) : 0.25;
        arc.material.opacity = arcOn;
        bridgePill.material.opacity = arcOn;
        opsCards.forEach((c, i) => {
          const ok = s.beat < 2 ? 0.50 : s.k(2, 0.12 + i * 0.25, 0.85 + i * 0.25, E.out3);
          c.m.material.opacity = s.beat < 2 ? 0.50 : (0.4 + 0.6 * ok);
          c.m.position.y = c.baseY + Math.sin(s.t * 1.1 + i) * 0.012;
        });
        s.once('gh_lock', s.at(1) >= 0.70, () => playCueFoley('check', 0.42));
        mist.update(s.t);
        sh.update(s);
      },
      render(rt, s) { st.render(rt, s); },
    };
  },
};
