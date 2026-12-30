// Act 9: githubops — GitHub 公開倉庫架構 × 雙核心實機截圖 × 維運防踩雷清單
import * as THREE from 'three';
import { stage, E } from '@engine/scene.js';
import { byId } from '../script.js';
import { shell } from './lib/shell.js';
import { rig } from './lib/kit.js';
import { canvasTex, rrect, font } from './lib/paper-kit.js';
import { cinemaWorld, dampSlateFloor, createVolumetricMist } from './lib/pbr-studio.js';
import { playCueFoley } from './lib/live-demo.js';

const S = byId('githubops');

function makeScreenHeader(badge, title, accent) {
  return canvasTex(720, 118, (g, w, h) => {
    g.save();
    g.scale(2, 2);
    const lw = w / 2, lh = h / 2;
    g.clearRect(0, 0, lw, lh);
    g.fillStyle = 'rgba(10, 15, 28, 0.94)';
    rrect(g, 4, 4, lw - 8, lh - 8, 12);
    g.fill();
    g.strokeStyle = accent;
    g.lineWidth = 2.4;
    g.stroke();
    g.textBaseline = 'middle';
    g.textAlign = 'left';
    g.fillStyle = accent;
    g.font = font(800, 12.5, 'mono');
    g.fillText(badge, 16, 20);
    g.fillStyle = '#ffffff';
    g.font = font(800, 18.5, 'sans');
    g.fillText(title, 16, 41);
    g.restore();
  }, { srgb: true });
}

function makeFramedShot(tex, aspect, targetH, badge, title, accent) {
  const g = new THREE.Group();
  const h = targetH;
  const w = targetH * aspect;

  const bezel = new THREE.Mesh(
    new THREE.BoxGeometry(w + 0.14, h + 0.14, 0.08),
    new THREE.MeshStandardMaterial({ color: '#171f32', metalness: 0.78, roughness: 0.24 })
  );
  bezel.position.z = -0.045;
  g.add(bezel);

  const glowBar = new THREE.Mesh(
    new THREE.BoxGeometry(w + 0.08, 0.032, 0.09),
    new THREE.MeshBasicMaterial({ color: accent })
  );
  glowBar.position.set(0, -h / 2 - 0.055, -0.01);
  g.add(glowBar);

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

  const lh = Math.max(w * 0.92, 1.8) * (118 / 720);
  const lw = Math.max(w * 0.92, 1.8);
  const head = new THREE.Mesh(
    new THREE.PlaneGeometry(lw, lh),
    new THREE.MeshBasicMaterial({ map: makeScreenHeader(badge, title, accent), transparent: true })
  );
  head.position.set(0, h / 2 + lh / 2 + 0.11, 0.01);
  head.userData.noShadow = true;
  g.add(head);

  const stand = new THREE.Mesh(
    new THREE.BoxGeometry(0.11, 1.0, 0.11),
    new THREE.MeshStandardMaterial({ color: '#1c2436', metalness: 0.72, roughness: 0.28 })
  );
  stand.position.set(0, -h / 2 - 0.56, -0.04);
  g.add(stand);

  return { group: g, screenMat };
}

function makeOpsCardTex(num, title, line1, line2, accent) {
  return canvasTex(720, 220, (g, w, h) => {
    g.save();
    g.scale(2, 2);
    const lw = w / 2, lh = h / 2;
    g.clearRect(0, 0, lw, lh);
    g.fillStyle = 'rgba(10, 16, 30, 0.94)';
    rrect(g, 5, 5, lw - 10, lh - 10, 14);
    g.fill();
    g.strokeStyle = accent;
    g.lineWidth = 2.6;
    g.stroke();
    g.textBaseline = 'top';
    g.textAlign = 'left';
    g.fillStyle = accent;
    g.font = font(900, 15, 'mono');
    g.fillText(num, 20, 18);
    g.fillStyle = '#ffffff';
    g.font = font(800, 21, 'sans');
    g.fillText(title, 58, 15);
    g.fillStyle = '#d4e0f0';
    g.font = font(500, 14.5, 'sans');
    g.fillText(line1, 20, 50);
    g.fillText(line2, 20, 74);
    g.restore();
  }, { srgb: true });
}

export const githubops = {
  id: S.id, title: S.title, enterWith: S.enterWith, bed: S.bed, beats: S.beats, notes: S.notes,
  create(ctx) {
    const st = stage(ctx, {
      sky: null, fov: 37, near: 0.05, far: 220,
      look: { tone: 'agx', exposure: 1.06, bloom: 0.28, threshold: 1.18, knee: 0.26, radius: 0.65, contrast: 1.06, saturation: 1.04, vignette: 0.22, grain: 0.004, ca: 0, halation: 0.14, lift: [0.006, 0.009, 0.018], gain: [1.03, 1.01, 0.99], warm: 0.05 },
    });
    const { scene, cam } = st;
    scene.add(cam);

    cinemaWorld(ctx, scene, {
      envPreset: 'dawn', envI: 1.52,
      fog: '#101728', density: 0.013,
      keyColor: '#a8e0ff', keyIntensity: 3.1, keyPos: [2.0, 6.2, 6.5],
      rimColor: '#ffd4a0', rimIntensity: 2.5, rimPos: [-5.5, 4.2, -3.5],
      violetColor: '#b07cff', violetIntensity: 1.8, violetPos: [6.0, 3.8, -4.0],
      hemiIntensity: 0.64,
      backdropOpts: { top: '#0b1224', mid: '#172038', bottom: '#1e1d2e', glowL: '#1d445c', glowR: '#4d3228' },
    });

    const floor = dampSlateFloor({ size: 74, color: '#111624', wetness: 0.50 });
    scene.add(floor.mesh);

    // Subtle floor glow ring around center live dual screens
    const centerRing = new THREE.Mesh(
      new THREE.RingGeometry(3.2, 3.25, 72),
      new THREE.MeshBasicMaterial({ color: '#5cd8ee', transparent: true, opacity: 0.28, side: THREE.DoubleSide })
    );
    centerRing.rotation.x = -Math.PI / 2;
    centerRing.position.set(2.25, 0.012, 0.0);
    centerRing.userData.noShadow = true;
    scene.add(centerRing);

    // --- LEFT WING (Beat 0): GitHub Repo + Commit History ---
    const fRepo = makeFramedShot(
      ctx.tex('proc_gh_repo', { srgb: true }), 1.4888, 1.76,
      'GITHUB REPO · PUBLIC', 'leejast5899-wq/coming-out-app', '#42e695'
    );
    fRepo.group.position.set(-6.75, 1.86, -0.22);
    fRepo.group.rotation.y = 0.14;

    const fCommits = makeFramedShot(
      ctx.tex('proc_gh_commits', { srgb: true }), 1.8809, 1.56,
      'ITERATION HISTORY', '7 筆真實迭代 Commit 時間軸', '#5cd8ee'
    );
    fCommits.group.position.set(-3.58, 1.80, -0.10);
    fCommits.group.rotation.y = 0.06;

    // --- CENTER WING (Beat 1 HERO): Flagship Live App Dual Screens ---
    const fComing = makeFramedShot(
      ctx.tex('app_comingout', { srgb: true }), 1.6000, 1.92,
      'LIVE APP 01 · 出櫃工作室', '出櫃前與家人模擬對話', '#ff8da6'
    );
    fComing.group.position.set(0.45, 1.90, 0.0);
    fComing.group.rotation.y = 0.07;

    const fMap = makeFramedShot(
      ctx.tex('app_map', { srgb: true }), 1.6000, 1.92,
      'LIVE APP 02 · 15 據點地圖', '同志友善安全路線與 5D 守護', '#ffd07a'
    );
    fMap.group.position.set(4.10, 1.90, 0.0);
    fMap.group.rotation.y = -0.07;

    // Bidirectional glowing link pill between Live App 01 & 02
    const bridgeTex = canvasTex(560, 116, (g, w, h) => {
      g.clearRect(0, 0, w, h);
      g.fillStyle = 'rgba(18, 26, 46, 0.96)';
      rrect(g, 8, 8, w - 16, h - 16, 48);
      g.fill();
      g.strokeStyle = '#ffd07a';
      g.lineWidth = 4;
      g.stroke();
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillStyle = '#ffe2a4';
      g.font = font(800, 28, 'sans');
      g.fillText('騎愛車到現場  ⇄  演練出櫃對話', w / 2, h / 2 + 1);
    }, { srgb: true });
    const bridgePill = new THREE.Mesh(
      new THREE.PlaneGeometry(2.1, 0.44),
      new THREE.MeshBasicMaterial({ map: bridgeTex, transparent: true })
    );
    bridgePill.position.set(2.275, 3.68, 0.36);
    bridgePill.userData.noShadow = true;

    // Glowing arc connecting both screens overhead
    const curve = new THREE.QuadraticBezierCurve3(
      new THREE.Vector3(1.15, 2.95, 0.1),
      new THREE.Vector3(2.275, 3.85, 0.32),
      new THREE.Vector3(3.40, 2.95, 0.1)
    );
    const arc = new THREE.Mesh(
      new THREE.TubeGeometry(curve, 32, 0.022, 8, false),
      new THREE.MeshBasicMaterial({ color: '#ffd07a', transparent: true, opacity: 0.78 })
    );

    scene.add(fRepo.group, fCommits.group, fComing.group, fMap.group, bridgePill, arc);

    // --- RIGHT WING (Beat 2): 3 Stacked Ops & Compliance Cards ---
    const opsDefs = [
      ['01', '版本控管與資安', '.gitignore 排除暫存與本機設定，', '公開倉庫零外洩 API 金鑰與私密憑證。', '#42e695', 2.66],
      ['02', '實戰排錯：404 重導', '修正手機分享全形括號緊貼網址問題，', '補上 404.html 自動導回主應用。', '#5cd8ee', 1.84],
      ['03', '教室穩跑與合規', '免費 HTTPS ＋ safepride-vespa-v5 PWA，', 'PPT 零嵌入影片、免帳號登入即開。', '#ffd07a', 1.02],
    ];
    const opsCards = opsDefs.map(([num, title, l1, l2, col, y]) => {
      const m = new THREE.Mesh(
        new THREE.PlaneGeometry(2.38, 0.73),
        new THREE.MeshBasicMaterial({ map: makeOpsCardTex(num, title, l1, l2, col), transparent: true })
      );
      m.position.set(7.45, y, 0.18);
      m.rotation.y = -0.22;
      m.userData.noShadow = true;
      scene.add(m);
      return { m, baseY: y };
    });

    const mist = createVolumetricMist(scene, { layers: 3, width: 26, height: 5.0, zStart: -4.2, zStep: -2.0, yCenter: 2.0, color1: '#70b8ff', color2: '#ffd088', opacity: 0.12 });

    const cut = rig(cam, [
      { p: [-5.15, 1.86, 5.55], t: [-5.15, 1.78, -0.15], fov: 36 },
      { p: [2.275, 2.04, 6.45], t: [2.275, 1.98, 0.0], fov: 40, ease: 2.6 },
      { p: [5.25, 1.98, 6.85], t: [5.25, 1.84, 0.05], fov: 39, ease: 2.8 },
    ], {
      ease: 2.6,
      drift: (s, P) => {
        P.x += Math.sin(s.t * 0.22) * 0.06;
        P.y += Math.cos(s.t * 0.18) * 0.025;
      },
    });

    const sh = shell(ctx, st, 'githubops', { scrimStrength: 0.42 });

    return {
      update(s) {
        cut(s);
        const arcOn = s.beat >= 1 ? 0.35 + 0.65 * s.k(1, 0.2, 1.3, E.out3) : 0.25;
        arc.material.opacity = arcOn * (0.8 + 0.2 * Math.sin(s.t * 2.5));
        bridgePill.material.opacity = arcOn;
        opsCards.forEach((c, i) => {
          const ok = s.beat < 2 ? 0.45 : s.k(2, 0.15 + i * 0.30, 1.0 + i * 0.30, E.out3);
          c.m.material.opacity = s.beat < 2 ? 0.45 : 0.35 + 0.65 * ok;
          c.m.position.y = c.baseY + Math.sin(s.t * 1.2 + i) * 0.015;
        });
        s.once('gh_lock', s.at(1) >= 0.75, () => playCueFoley('check', 0.44));
        mist.update(s.t);
        sh.update(s);
      },
      render(rt, s) { st.render(rt, s); },
    };
  },
};
