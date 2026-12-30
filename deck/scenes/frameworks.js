// Act 2: frameworks — Notion 06–11 議題分析室（三大預後落差 × 5 Whys 因果漏斗塔 × Persona 小凱與四類家庭利害關係人）
import * as THREE from 'three';
import { stage, E } from '@engine/scene.js';
import { byId } from '../script.js';
import { shell } from './lib/shell.js';
import { rig } from './lib/kit.js';
import { canvasTex, rrect, font, sprite } from './lib/paper-kit.js';
import { cinemaWorld, dampSlateFloor, createPlanarReflector, attachPlanarReflection, createVolumetricMist, createVolumetricShaft } from './lib/pbr-studio.js';
import { PAL, kraftPlinth } from './lib/vespa-setglass-kit.js';
import { playCueFoley } from './lib/live-demo.js';

const S = byId('frameworks');

function makeGlassCardTex(wPx, hPx, accent, badge, title, lines, { bg = 'rgba(10, 16, 32, 0.90)', align = 'left' } = {}) {
  return canvasTex(wPx, hPx, (g, w, h) => {
    g.save();
    g.scale(2, 2);
    const lw = w / 2, lh = h / 2;
    g.clearRect(0, 0, lw, lh);
    g.fillStyle = bg;
    rrect(g, 8, 8, lw - 16, lh - 16, 18);
    g.fill();
    g.strokeStyle = accent;
    g.lineWidth = 3;
    g.stroke();

    // Top accent strip
    g.fillStyle = accent;
    rrect(g, 24, 24, 62, 5, 3);
    g.fill();

    g.textBaseline = 'top';
    g.textAlign = align;
    const tx = align === 'center' ? lw / 2 : 24;
    g.fillStyle = accent;
    g.font = font(700, 15, 'mono');
    g.fillText(badge, tx, 38);

    g.fillStyle = '#ffffff';
    g.font = font(800, 26, 'sans');
    g.fillText(title, tx, 62);

    g.fillStyle = '#d4e0f0';
    g.font = font(500, 16, 'sans');
    let ly = 104;
    for (const ln of lines) {
      g.fillText(ln, tx, ly);
      ly += 25;
    }
    g.restore();
  }, { srgb: true });
}

function makePlaque(w, h, tex, accent = '#5cd8ee') {
  const g = new THREE.Group();
  const face = new THREE.Mesh(
    new THREE.PlaneGeometry(w, h),
    new THREE.MeshBasicMaterial({ map: tex, transparent: true, side: THREE.DoubleSide })
  );
  face.userData.noShadow = true;
  g.add(face);
  const back = new THREE.Mesh(
    new THREE.BoxGeometry(w - 0.04, h - 0.04, 0.03),
    new THREE.MeshStandardMaterial({ color: '#0d1424', metalness: 0.72, roughness: 0.28 })
  );
  back.position.z = -0.025;
  g.add(back);
  const rail = new THREE.Mesh(
    new THREE.BoxGeometry(w * 0.45, 0.022, 0.04),
    new THREE.MeshBasicMaterial({ color: accent })
  );
  rail.position.set(0, -h / 2 - 0.02, 0);
  g.add(rail);
  return { group: g, face };
}

function makeSectionTagTex(label, accent) {
  return canvasTex(920, 110, (g, w, h) => {
    g.save();
    g.scale(2, 2);
    const lw = w / 2, lh = h / 2;
    g.clearRect(0, 0, lw, lh);
    g.fillStyle = 'rgba(10, 16, 30, 0.88)';
    rrect(g, 6, 4, lw - 12, lh - 8, 22);
    g.fill();
    g.strokeStyle = accent;
    g.lineWidth = 2;
    g.stroke();
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillStyle = accent;
    g.font = font(700, 16.5, 'sans');
    g.fillText(label, lw / 2, lh / 2 + 1);
    g.restore();
  }, { srgb: true });
}

export const frameworks = {
  id: S.id, title: S.title, enterWith: S.enterWith, bed: S.bed, beats: S.beats, notes: S.notes,
  create(ctx) {
    const st = stage(ctx, {
      sky: null, fov: 36, near: 0.05, far: 220,
      look: { tone: 'agx', exposure: 1.08, bloom: 0.34, threshold: 1.12, knee: 0.28, radius: 0.70, contrast: 1.07, saturation: 1.06, vignette: 0.24, grain: 0.005, ca: 0, halation: 0.16, lift: [0.008, 0.010, 0.022], gain: [1.04, 1.01, 0.98], warm: 0.08 },
    });
    const { scene, cam } = st;
    scene.add(cam);

    const W = cinemaWorld(ctx, scene, {
      envPreset: 'dawn', envI: 1.56,
      fog: '#141928', density: 0.016,
      keyColor: '#ffdca8', keyIntensity: 3.4, keyPos: [-4.0, 6.2, 5.2],
      rimColor: '#8cd6f2', rimIntensity: 2.8, rimPos: [6.0, 4.2, -4.0],
      violetColor: '#b07cff', violetIntensity: 2.0, violetPos: [0, 3.6, -5.0],
      hemiIntensity: 0.62,
      backdropOpts: { top: '#0e1528', mid: '#1d243c', bottom: '#261e2e', glowL: '#523426', glowR: '#1a3656' },
    });

    const floor = dampSlateFloor({ size: 60, color: '#141926', wetness: 0.56 });
    scene.add(floor.mesh);

    const plinth = kraftPlinth(W, { r: 1.95, h: 0.22, accent: PAL.amber });
    scene.add(plinth.group);

    // Subtle glowing floor rings for Left (Gaps) & Right (Persona)
    const ringMatL = new THREE.MeshBasicMaterial({ color: '#5cd8ee', transparent: true, opacity: 0.34, side: THREE.DoubleSide });
    const ringL = new THREE.Mesh(new THREE.RingGeometry(1.75, 1.79, 64), ringMatL);
    ringL.rotation.x = -Math.PI / 2;
    ringL.position.set(-4.65, 0.012, -0.15);
    const ringMatR = new THREE.MeshBasicMaterial({ color: '#b07cff', transparent: true, opacity: 0.34, side: THREE.DoubleSide });
    const ringR = new THREE.Mesh(new THREE.RingGeometry(1.90, 1.94, 64), ringMatR);
    ringR.rotation.x = -Math.PI / 2;
    ringR.position.set(4.85, 0.012, -0.15);
    ringL.userData.noShadow = ringR.userData.noShadow = true;
    scene.add(ringL, ringR);

    // --- LEFT WING (Beat 0): 宣稱框架｜三大預後落差 ---
    const leftGroup = new THREE.Group();
    leftGroup.position.set(-4.65, 0, -0.15);
    const leftTag = new THREE.Mesh(
      new THREE.PlaneGeometry(3.45, 0.41),
      new THREE.MeshBasicMaterial({ map: makeSectionTagTex('Notion 06–07｜宣稱框架・三大預後落差', '#ffd07a'), transparent: true })
    );
    leftTag.position.set(0, 3.05, 0);
    leftTag.userData.noShadow = true;
    leftGroup.add(leftTag);

    const gapDefs = [
      ['GAP 01', '法規與生活距離', ['法條保障顯性解雇或暴力', '但擋不住微歧視、暗巷', '與日常飯桌上的眼神壓力'], '#5cd8ee', -1.62, 0.24, 0.20],
      ['GAP 02', '門把效應退縮', ['缺乏行前準備與心理練習', '常在關鍵開口的最後一刻', '吞回真相，陷入長期內耗'], '#b07cff', 0.0, -0.16, 0.0],
      ['GAP 03', '缺安全預演工具', ['多數資源只給文字衛教', '難反覆彩排口氣與回應', '也不連動即時避險動線'], '#ffaa5e', 1.62, 0.24, -0.20],
    ];
    const gapCards = gapDefs.map(([badge, title, lines, acc, x, z, ry]) => {
      const tex = makeGlassCardTex(580, 410, acc, badge, title, lines);
      const p = makePlaque(1.50, 1.06, tex, acc);
      p.group.position.set(x, 1.88, z);
      p.group.rotation.y = ry;
      const pole = new THREE.Mesh(
        new THREE.CylinderGeometry(0.018, 0.025, 1.35, 10),
        new THREE.MeshStandardMaterial({ color: '#2b344c', metalness: 0.8, roughness: 0.22 })
      );
      pole.position.set(x, 0.675, z);
      leftGroup.add(p.group, pole);
      return p;
    });
    scene.add(leftGroup);

    // --- CENTER (Beat 1 HERO): 5 Whys 因果漏斗塔 ---
    const funnelGroup = new THREE.Group();
    funnelGroup.position.set(0, plinth.topY, 0);
    const centerTag = new THREE.Mesh(
      new THREE.PlaneGeometry(3.55, 0.42),
      new THREE.MeshBasicMaterial({ map: makeSectionTagTex('Notion 09｜5 Whys 五層因果追問漏斗', '#5cd8ee'), transparent: true })
    );
    centerTag.position.set(0, 3.16, -0.1);
    centerTag.userData.noShadow = true;
    funnelGroup.add(centerTag);

    const beamM = new THREE.MeshBasicMaterial({ color: '#ffcf70', transparent: true, opacity: 0.24 });
    const coreBeam = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.055, 2.75, 12), beamM);
    coreBeam.position.y = 1.42;
    funnelGroup.add(coreBeam);

    const whysDefs = [
      ['L1', '表層行為', '隱藏認同、不敢改車、夜歸不安', 1.48, 2.52, '#7ec8f2'],
      ['L2', '風險感知', '怕被嘲諷、影響人際或引發衝突', 1.24, 2.02, '#72b6ff'],
      ['L3', '互動文化', '異性戀預設話題與傳統催婚期待', 1.02, 1.52, '#9a8cff'],
      ['L4', '權力不對等', '學生與子女較難要求長輩立即改變', 0.82, 1.02, '#d882e8'],
      ['L5 ★', '結構缺口', '缺「改車賦能＋模擬對話＋安全地圖」工具', 0.64, 0.50, '#ffb454'],
    ];

    const whysLevels = whysDefs.map(([lvl, title, desc, r, y, col], i) => {
      const grp = new THREE.Group();
      grp.position.y = y;

      const plateMat = new THREE.MeshStandardMaterial({
        color: i === 4 ? '#38220c' : '#121c34',
        emissive: new THREE.Color(col),
        emissiveIntensity: i === 4 ? 0.85 : 0.28,
        metalness: 0.65,
        roughness: 0.22,
        transparent: true,
        opacity: 0.88,
      });
      const ring = new THREE.Mesh(new THREE.TorusGeometry(r, i === 4 ? 0.048 : 0.028, 12, 64), new THREE.MeshBasicMaterial({ color: col }));
      ring.rotation.x = Math.PI / 2;
      const disk = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.98, r * 0.86, 0.08, 48), plateMat);
      grp.add(disk, ring);

      const tex = canvasTex(980, 118, (g, w, h) => {
        g.save();
        g.scale(2, 2);
        const lw = w / 2, lh = h / 2;
        g.clearRect(0, 0, lw, lh);
        g.fillStyle = i === 4 ? 'rgba(38, 22, 8, 0.95)' : 'rgba(10, 16, 30, 0.92)';
        rrect(g, 4, 4, lw - 8, lh - 8, 12);
        g.fill();
        g.strokeStyle = col;
        g.lineWidth = i === 4 ? 3 : 2;
        g.stroke();
        g.textBaseline = 'middle';
        g.textAlign = 'left';
        g.fillStyle = col;
        g.font = font(800, 17, 'mono');
        g.fillText(lvl, 16, lh / 2);
        g.fillStyle = '#ffffff';
        g.font = font(800, 18.5, 'sans');
        g.fillText(title, 78, lh / 2);
        g.fillStyle = '#d8e4f4';
        g.font = font(500, 13.5, 'sans');
        g.fillText(desc, 192, lh / 2 + 1);
        g.restore();
      }, { srgb: true });
      const label = new THREE.Mesh(
        new THREE.PlaneGeometry(i === 4 ? 3.25 : 2.95, i === 4 ? 0.39 : 0.36),
        new THREE.MeshBasicMaterial({ map: tex, transparent: true, side: THREE.DoubleSide })
      );
      label.position.set(0, 0.02, r + 0.16);
      label.userData.noShadow = true;
      grp.add(label);

      funnelGroup.add(grp);
      return { grp, plateMat, ring, label, baseY: y };
    });

    const coreGlow = sprite('#ffb85c', 2.4, 0.35);
    coreGlow.mesh.position.set(0, 0.65, 0);
    funnelGroup.add(coreGlow.mesh);
    scene.add(funnelGroup);

    // --- RIGHT WING (Beat 2): Persona 小凱 × 四類家庭利害關係人 ---
    const rightGroup = new THREE.Group();
    rightGroup.position.set(4.85, 0, -0.15);

    const rightTag = new THREE.Mesh(
      new THREE.PlaneGeometry(3.55, 0.42),
      new THREE.MeshBasicMaterial({ map: makeSectionTagTex('Notion 08, 10–11｜Persona 與利害關係人', '#c098ff'), transparent: true })
    );
    rightTag.position.set(0, 3.16, 0);
    rightTag.userData.noShadow = true;
    rightGroup.add(rightTag);

    const personaTex = makeGlassCardTex(580, 460, '#ffd07a', 'PRIMARY PERSONA', '小凱｜文大大三 21 歲', [
      '「想改自己喜歡的車色，也想跟家裡',
      '說實話，但怕講錯一句就吵翻。」',
      '────────────────────',
      '痛點：怕隱藏耗竭、怕開口沒退路',
      '需求：可離線彩排的對話與亮燈地圖',
    ], { bg: 'rgba(20, 14, 34, 0.94)', align: 'left' });
    const personaCard = makePlaque(1.66, 1.32, personaTex, '#ffd07a');
    personaCard.group.position.set(0, 1.78, 0);
    const personaPole = new THREE.Mesh(
      new THREE.CylinderGeometry(0.025, 0.036, 1.15, 12),
      new THREE.MeshStandardMaterial({ color: '#382a4c', metalness: 0.78, roughness: 0.24 })
    );
    personaPole.position.set(0, 0.575, 0);
    rightGroup.add(personaCard.group, personaPole);

    const stakeDefs = [
      ['高在乎・關鍵公眾', '媽媽｜關心但傳統', ['怕老了孤單、難對親戚交代', '策略：大字包＋父母專線'], '#ff8da6', -1.58, 2.38, 0.35],
      ['重面子・關鍵公眾', '爸爸｜沉默重穩定', ['在意眼光與學業經濟獨立', '策略：務實規劃＋協商節奏'], '#66c2ff', 1.58, 2.38, 0.35],
      ['跨世代・環境公眾', '阿嬤｜催婚式關懷', ['不懂名詞，只盼孫子平安', '策略：日常畫面溫柔轉譯'], '#ffd07a', -1.58, 1.14, 0.35],
      ['核心盟友・安全退路', '姊姊與摯友', ['最易建立同盟與協助試水溫', '策略：保密界線＋緊急待命'], '#56e6a2', 1.58, 1.14, 0.35],
    ];
    const stakeholders = stakeDefs.map(([badge, title, lines, col, x, y, z]) => {
      const tex = makeGlassCardTex(560, 340, col, badge, title, lines, { bg: 'rgba(10, 16, 30, 0.92)' });
      const p = makePlaque(1.38, 0.84, tex, col);
      p.group.position.set(x, y, z);
      p.group.rotation.y = x < 0 ? 0.16 : -0.16;
      rightGroup.add(p.group);

      const lineGeo = new THREE.BufferGeometry().setFromPoints([
        new THREE.Vector3(x < 0 ? -0.82 : 0.82, 1.78, 0),
        new THREE.Vector3(x + (x < 0 ? 0.62 : -0.62), y, z),
      ]);
      const line = new THREE.Line(lineGeo, new THREE.LineBasicMaterial({ color: col, transparent: true, opacity: 0.68 }));
      rightGroup.add(line);
      return { p, baseY: y, phase: x * 0.7 + y };
    });
    scene.add(rightGroup);

    const mist = createVolumetricMist(scene, { layers: 4, width: 22, height: 5.5, zStart: -3.5, zStep: -2.0, yCenter: 2.2, color1: '#7098ff', color2: '#ffb870', opacity: 0.14 });
    const shaftC = createVolumetricShaft({ width: 3.4, height: 8.5, pos: [0, 3.8, -1.8], rot: [0, 0, 0], color: '#ffe0a8', opacity: 0.12 });
    scene.add(shaftC.mesh);

    const cut = rig(cam, [
      { p: [-4.65, 1.92, 5.45], t: [-4.65, 1.84, -0.15], fov: 36 },
      { p: [0.0, 2.02, 6.45], t: [0.0, 1.66, 0.0], fov: 38, ease: 2.6 },
      { p: [4.85, 1.92, 5.85], t: [4.85, 1.80, 0.05], fov: 36, ease: 2.6 },
    ], {
      ease: 2.6,
      drift: (s, P) => {
        P.x += Math.sin(s.t * 0.24) * 0.08;
        P.y += Math.cos(s.t * 0.20) * 0.03;
      },
    });

    const refl = createPlanarReflector(ctx, scene, cam, { y: plinth.topY, hide: [floor.mesh, plinth.group, ringL, ringR] });
    attachPlanarReflection(plinth.inlayMat, refl, { strength: 0.56, distort: 0.006, fresnelPow: 2.2 });
    st.beforeRender = () => refl.update();

    const sh = shell(ctx, st, 'frameworks', { scrimStrength: 0.44 });

    return {
      update(s) {
        cut(s);
        // Beat 0: subtle hover on 3 gap panels
        gapCards.forEach((p, i) => {
          const gk = s.k(0, 0.2 + i * 0.28, 1.1 + i * 0.28, E.out3);
          p.group.position.y = 1.68 + gk * 0.20 + Math.sin(s.t * 1.1 + i * 1.3) * 0.02;
          p.face.material.opacity = 0.25 + 0.75 * gk;
        });

        // Beat 1: top-to-bottom sequential illumination of 5 Whys funnel
        whysLevels.forEach((lv, i) => {
          const on = s.k(1, 0.15 + i * 0.55, 0.95 + i * 0.55, E.out3);
          const pre = s.beat < 1 ? 0.45 : 0.35 + 0.65 * on;
          lv.plateMat.emissiveIntensity = (i === 4 ? 0.45 : 0.18) + on * (i === 4 ? 0.85 : 0.42);
          lv.label.material.opacity = s.beat < 1 ? 0.55 : pre;
          lv.grp.position.y = lv.baseY + Math.sin(s.t * 1.3 + i * 0.9) * 0.014;
          lv.ring.scale.setScalar(1 + (i === 4 ? Math.sin(s.t * 3.0) * 0.03 * on : 0));
        });
        coreGlow.U.uI.value = 0.20 + 0.32 * s.k(1, 2.2, 3.6, E.io2);

        // Beat 2: gentle breathing on Persona & stakeholders
        stakeholders.forEach((stItem) => {
          stItem.p.group.position.y = stItem.baseY + Math.sin(s.t * 1.1 + stItem.phase) * 0.025;
        });

        s.once('fw_ping', s.at(1) >= 2.2, () => playCueFoley('check', 0.44));
        mist.update(s.t);
        shaftC.update(s.t);
        sh.update(s);
      },
      render(rt, s) { st.render(rt, s); },
    };
  },
};
