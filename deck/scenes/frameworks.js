// Act 2: frameworks — 0d67d47 Apple 極簡編輯風（零 Bloom 銳利字體 × 零反射雙倍重繪）
import * as THREE from 'three';
import { stage, E } from '@engine/scene.js';
import { byId } from '../script.js';
import { shell } from './lib/shell.js';
import { rig } from './lib/kit.js';
import { canvasTex, rrect, font } from './lib/paper-kit.js';
import { cinemaWorld, dampSlateFloor, createVolumetricMist } from './lib/pbr-studio.js';
import { PAL, kraftPlinth } from './lib/vespa-setglass-kit.js';
import { playCueFoley } from './lib/live-demo.js';

const S = byId('frameworks');

function makeMinimalCard(wPx, hPx, accent, badge, title, lines, { bg = '#0f1626' } = {}) {
  return canvasTex(wPx, hPx, (g, w, h) => {
    g.save();
    g.scale(2, 2);
    const lw = w / 2, lh = h / 2;
    g.clearRect(0, 0, lw, lh);
    g.fillStyle = bg;
    rrect(g, 8, 8, lw - 16, lh - 16, 24);
    g.fill();
    g.strokeStyle = accent;
    g.lineWidth = 3.2;
    g.stroke();

    // Accent bar
    g.fillStyle = accent;
    rrect(g, 28, 28, 56, 6, 3);
    g.fill();

    g.textBaseline = 'top';
    g.textAlign = 'left';
    g.fillStyle = accent;
    g.font = font(800, 17, 'mono');
    g.fillText(badge, 28, 46);

    g.fillStyle = '#ffffff';
    g.font = font(900, 32, 'sans');
    g.fillText(title, 28, 76);

    g.fillStyle = '#dce6f5';
    g.font = font(600, 21, 'sans');
    let ly = 132;
    for (const ln of lines) {
      g.fillText(ln, 28, ly);
      ly += 33;
    }
    g.restore();
  }, { srgb: true });
}

function makePlaque(w, h, tex, accent) {
  const g = new THREE.Group();
  const face = new THREE.Mesh(
    new THREE.PlaneGeometry(w, h),
    new THREE.MeshBasicMaterial({ map: tex, transparent: true, side: THREE.DoubleSide })
  );
  face.userData.noShadow = true;
  g.add(face);
  const rail = new THREE.Mesh(
    new THREE.BoxGeometry(w * 0.42, 0.022, 0.03),
    new THREE.MeshBasicMaterial({ color: accent })
  );
  rail.position.set(0, -h / 2 - 0.02, 0);
  rail.userData.noShadow = true;
  g.add(rail);
  return { group: g, face };
}

function makeTagTex(label, accent) {
  return canvasTex(1040, 128, (g, w, h) => {
    g.save();
    g.scale(2, 2);
    const lw = w / 2, lh = h / 2;
    g.clearRect(0, 0, lw, lh);
    g.fillStyle = '#0e1524';
    rrect(g, 6, 6, lw - 12, lh - 12, 26);
    g.fill();
    g.strokeStyle = accent;
    g.lineWidth = 2.6;
    g.stroke();
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillStyle = accent;
    g.font = font(800, 20, 'sans');
    g.fillText(label, lw / 2, lh / 2 + 1);
    g.restore();
  }, { srgb: true });
}

export const frameworks = {
  id: S.id, title: S.title, enterWith: S.enterWith, bed: S.bed, beats: S.beats, notes: S.notes,
  create(ctx) {
    // Zero-bloom, zero-grain, tone:'none' -> razor-sharp 1:1 text + huge GPU savings
    const st = stage(ctx, {
      sky: null, fov: 36, near: 0.05, far: 180,
      look: { tone: 'none', exposure: 1.0, bloom: 0, contrast: 1.0, saturation: 1.0, vignette: 0.14, grain: 0, ca: 0, halation: 0, sharp: 0.88, lift: [0, 0, 0], gain: [1, 1, 1], warm: 0 },
    });
    const { scene, cam } = st;
    scene.add(cam);

    const W = cinemaWorld(ctx, scene, {
      envPreset: 'dawn', envI: 1.25,
      fog: '#101624', density: 0.008,
      keyColor: '#ffdca8', keyIntensity: 2.2, keyPos: [-4.0, 6.2, 5.2],
      rimColor: '#8cd6f2', rimIntensity: 1.8, rimPos: [6.0, 4.2, -4.0],
      violetColor: '#b07cff', violetIntensity: 1.2, violetPos: [0, 3.6, -5.0],
      hemiIntensity: 0.65,
      backdropOpts: { top: '#0c1222', mid: '#161d32', bottom: '#1e1b2c', glowL: '#3a261e', glowR: '#162d48' },
    });

    const floor = dampSlateFloor({ size: 58, color: '#141a28', wetness: 0.35 });
    scene.add(floor.mesh);

    const plinth = kraftPlinth(W, { r: 1.85, h: 0.20, accent: PAL.amber });
    scene.add(plinth.group);

    // --- LEFT WING (Beat 0): 宣稱框架｜三大預後落差（0d67d47 極簡大字）---
    const leftGroup = new THREE.Group();
    leftGroup.position.set(-4.75, 0, -0.15);
    const leftTag = new THREE.Mesh(
      new THREE.PlaneGeometry(3.6, 0.44),
      new THREE.MeshBasicMaterial({ map: makeTagTex('宣稱框架｜三大預後落差', '#ffd07a'), transparent: true })
    );
    leftTag.position.set(0, 3.08, 0);
    leftGroup.add(leftTag);

    const gapDefs = [
      ['01', '法規 ≠ 日常', ['條文防得了暴力，', '擋不住暗巷與眼神。'], '#5cd8ee', -1.68, 0.20, 0.16],
      ['02', '門把效應退縮', ['沒彩排過，關鍵時刻', '容易吞回真相。'], '#c098ff', 0.0, -0.10, 0.0],
      ['03', '缺低門檻工具', ['長篇衛教難練習，', '也不連動避險動線。'], '#ffaa5e', 1.68, 0.20, -0.16],
    ];
    const gapCards = gapDefs.map(([badge, title, lines, acc, x, z, ry]) => {
      const tex = makeMinimalCard(840, 520, acc, badge, title, lines);
      const p = makePlaque(1.56, 0.97, tex, acc);
      p.group.position.set(x, 1.90, z);
      p.group.rotation.y = ry;
      const pole = new THREE.Mesh(
        new THREE.BoxGeometry(0.045, 1.38, 0.045),
        new THREE.MeshBasicMaterial({ color: '#242e44' })
      );
      pole.position.set(x, 0.69, z);
      leftGroup.add(p.group, pole);
      return p;
    });
    scene.add(leftGroup);

    // --- CENTER (Beat 1 HERO): 5 Whys 因果漏斗（超大字單行清晰版）---
    const funnelGroup = new THREE.Group();
    funnelGroup.position.set(0, plinth.topY, 0);
    const centerTag = new THREE.Mesh(
      new THREE.PlaneGeometry(3.6, 0.44),
      new THREE.MeshBasicMaterial({ map: makeTagTex('5 Whys 因果漏斗｜直達根因', '#5cd8ee'), transparent: true })
    );
    centerTag.position.set(0, 3.18, -0.1);
    funnelGroup.add(centerTag);

    const coreBeam = new THREE.Mesh(
      new THREE.CylinderGeometry(0.02, 0.05, 2.75, 10),
      new THREE.MeshBasicMaterial({ color: '#ffcf70', transparent: true, opacity: 0.22 })
    );
    coreBeam.position.y = 1.40;
    funnelGroup.add(coreBeam);

    const whysDefs = [
      ['L1', '表層', '隱藏認同・夜歸不安', 1.44, 2.54, '#7ec8f2'],
      ['L2', '恐懼', '怕被嘲笑・怕家庭衝突', 1.22, 2.02, '#72b6ff'],
      ['L3', '文化', '異性戀預設・傳統催婚', 1.00, 1.50, '#9a8cff'],
      ['L4', '權力', '學生與子女難叫長輩先變', 0.80, 0.98, '#d882e8'],
      ['★ L5', '根因', '缺低門檻「練溝通＋找退路」工具', 0.62, 0.46, '#ffb454'],
    ];

    const whysLevels = whysDefs.map(([lvl, tag, desc, r, y, col], i) => {
      const grp = new THREE.Group();
      grp.position.y = y;

      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(r, i === 4 ? 0.044 : 0.024, 10, 48),
        new THREE.MeshBasicMaterial({ color: col })
      );
      ring.rotation.x = Math.PI / 2;
      grp.add(ring);

      const tex = canvasTex(1280, 156, (g, w, h) => {
        g.save();
        g.scale(2, 2);
        const lw = w / 2, lh = h / 2;
        g.clearRect(0, 0, lw, lh);
        g.fillStyle = i === 4 ? '#2b1806' : '#0d1526';
        rrect(g, 6, 5, lw - 12, lh - 10, 16);
        g.fill();
        g.strokeStyle = col;
        g.lineWidth = i === 4 ? 3.5 : 2.5;
        g.stroke();
        g.textBaseline = 'middle';
        g.textAlign = 'left';
        g.fillStyle = col;
        g.font = font(900, 23, 'mono');
        g.fillText(lvl, 22, lh / 2 + 1);
        g.fillStyle = '#ffffff';
        g.font = font(900, 24, 'sans');
        g.fillText(tag, 106, lh / 2 + 1);
        g.fillStyle = '#e6eef8';
        g.font = font(700, 22, 'sans');
        g.fillText(desc, 196, lh / 2 + 1);
        g.restore();
      }, { srgb: true });
      const label = new THREE.Mesh(
        new THREE.PlaneGeometry(i === 4 ? 3.35 : 3.05, i === 4 ? 0.41 : 0.37),
        new THREE.MeshBasicMaterial({ map: tex, transparent: true, side: THREE.DoubleSide })
      );
      label.position.set(0, 0.02, r + 0.14);
      grp.add(label);
      funnelGroup.add(grp);
      return { grp, ring, label, baseY: y };
    });
    scene.add(funnelGroup);

    // --- RIGHT WING (Beat 2): Persona 小凱 × 四類利害關係人（0d67d47 極簡大字）---
    const rightGroup = new THREE.Group();
    rightGroup.position.set(4.95, 0, -0.15);

    const rightTag = new THREE.Mesh(
      new THREE.PlaneGeometry(3.6, 0.44),
      new THREE.MeshBasicMaterial({ map: makeTagTex('懂主角的怕，也懂家人的擔心', '#c098ff'), transparent: true })
    );
    rightTag.position.set(0, 3.16, 0);
    rightGroup.add(rightTag);

    const personaTex = canvasTex(840, 640, (g, w, h) => {
      g.save();
      g.scale(2, 2);
      const lw = w / 2, lh = h / 2;
      g.clearRect(0, 0, lw, lh);
      g.fillStyle = '#140f24';
      rrect(g, 8, 8, lw - 16, lh - 16, 26);
      g.fill();
      g.strokeStyle = '#ffd07a';
      g.lineWidth = 3.6;
      g.stroke();
      g.textBaseline = 'top';
      g.textAlign = 'left';
      g.fillStyle = '#ffd07a';
      g.font = font(800, 16, 'mono');
      g.fillText('PRIMARY PERSONA', 30, 30);
      g.fillStyle = '#ffffff';
      g.font = font(900, 42, 'sans');
      g.fillText('小凱', 30, 58);
      g.fillStyle = '#d4e0f0';
      g.font = font(600, 20, 'sans');
      g.fillText('21 歲・文大大三・想坦白', 130, 74);
      g.fillStyle = '#f8f2e4';
      g.font = font(700, 22, 'sans');
      g.fillText('「想做自己、說實話，', 30, 130);
      g.fillText('但怕吵翻、晚上又暗。」', 30, 164);
      g.strokeStyle = 'rgba(255,208,122,0.35)';
      g.lineWidth = 1.5;
      g.beginPath(); g.moveTo(30, 212); g.lineTo(lw - 30, 212); g.stroke();
      g.fillStyle = '#7ce2ff';
      g.font = font(700, 18, 'sans');
      g.fillText('需求：零風險彩排 · 亮燈點 · 安全退路', 30, 232);
      g.fillStyle = '#ffb8c8';
      g.font = font(600, 18, 'sans');
      g.fillText('痛點：自我隱藏耗竭 × 怕沒有退路', 30, 264);
      g.restore();
    }, { srgb: true });
    const personaCard = makePlaque(1.72, 1.31, personaTex, '#ffd07a');
    personaCard.group.position.set(0, 1.80, 0);
    const personaPole = new THREE.Mesh(
      new THREE.BoxGeometry(0.055, 1.18, 0.055),
      new THREE.MeshBasicMaterial({ color: '#2b2040' })
    );
    personaPole.position.set(0, 0.59, 0);
    rightGroup.add(personaCard.group, personaPole);

    const stakeDefs = [
      ['關鍵公眾', '媽媽・傳統關心', ['怕：老了沒人顧・親戚問', '解：穩定生活＋父母專線'], '#ff8da6', -1.68, 2.38, 0.25],
      ['關鍵公眾', '爸爸・重面子', ['怕：眼光・經濟站不穩', '解：務實規劃＋協商節奏'], '#66c2ff', 1.68, 2.38, 0.25],
      ['跨代公眾', '阿嬤・跨代催婚', ['怕：聽不懂名詞・怕孤單', '解：日常畫面「互相照顧」'], '#ffd07a', -1.68, 1.14, 0.25],
      ['核心盟友', '姊姊與摯友', ['角：最強同盟與接應後盾', '解：保密界線・緊急待命'], '#56e6a2', 1.68, 1.14, 0.25],
    ];
    const stakeholders = stakeDefs.map(([badge, title, lines, col, x, y, z]) => {
      const tex = makeMinimalCard(760, 420, col, badge, title, lines, { bg: '#0f1626' });
      const p = makePlaque(1.48, 0.82, tex, col);
      p.group.position.set(x, y, z);
      p.group.rotation.y = x < 0 ? 0.14 : -0.14;
      rightGroup.add(p.group);

      const lineGeo = new THREE.BufferGeometry().setFromPoints([
        new THREE.Vector3(x < 0 ? -0.84 : 0.84, 1.80, 0),
        new THREE.Vector3(x + (x < 0 ? 0.72 : -0.72), y, z),
      ]);
      rightGroup.add(new THREE.Line(lineGeo, new THREE.LineBasicMaterial({ color: col, transparent: true, opacity: 0.7 })));
      return { p, baseY: y, phase: x * 0.7 + y };
    });
    scene.add(rightGroup);

    // Disable shadow casting on all flat-card objects (huge perf win)
    scene.traverse((o) => { if (o.isMesh) { o.castShadow = false; } });

    const mist = createVolumetricMist(scene, { layers: 2, width: 20, height: 4.5, zStart: -3.8, zStep: -2.5, yCenter: 2.0, color1: '#5a82d8', color2: '#c88c54', opacity: 0.10 });

    const cut = rig(cam, [
      { p: [-4.75, 1.94, 5.55], t: [-4.75, 1.86, -0.15], fov: 36 },
      { p: [0.0, 2.04, 6.45], t: [0.0, 1.66, 0.0], fov: 38, ease: 2.5 },
      { p: [4.95, 1.94, 6.05], t: [4.95, 1.80, 0.05], fov: 36, ease: 2.5 },
    ], {
      ease: 2.5,
      drift: (s, P) => {
        P.x += Math.sin(s.t * 0.22) * 0.06;
        P.y += Math.cos(s.t * 0.18) * 0.022;
      },
    });

    const sh = shell(ctx, st, 'frameworks', { scrimStrength: 0.36 });

    return {
      update(s) {
        cut(s);
        gapCards.forEach((p, i) => {
          const gk = s.k(0, 0.15 + i * 0.22, 0.85 + i * 0.22, E.out3);
          p.group.position.y = 1.76 + gk * 0.16 + Math.sin(s.t * 1.1 + i) * 0.014;
          p.face.material.opacity = 0.4 + 0.6 * gk;
        });
        whysLevels.forEach((lv, i) => {
          const on = s.k(1, 0.1 + i * 0.45, 0.8 + i * 0.45, E.out3);
          lv.label.material.opacity = s.beat < 1 ? 0.65 : (0.4 + 0.6 * on);
          lv.ring.scale.setScalar(1 + (i === 4 ? Math.sin(s.t * 2.8) * 0.025 * on : 0));
        });
        stakeholders.forEach((stItem) => {
          stItem.p.group.position.y = stItem.baseY + Math.sin(s.t * 1.0 + stItem.phase) * 0.016;
        });
        s.once('fw_ping', s.at(1) >= 2.0, () => playCueFoley('check', 0.42));
        mist.update(s.t);
        sh.update(s);
      },
      render(rt, s) { st.render(rt, s); },
    };
  },
};
