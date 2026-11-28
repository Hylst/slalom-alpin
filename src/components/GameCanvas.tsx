/**
 * ALPINE SLALOM – Moteur de Jeu Principal v2
 * Créé par Hylst - Geoffroy avec l'aide d'une IA
 *
 * Corrections majeures :
 * - Détection de porte par SWEEP TEST CONTINU (prevZ → currZ)
 * - Largeur du skieur prise en compte (0.18 unités)
 * - Interpolation exacte de la position X au moment du franchissement
 * - Trajectoire visuelle vers la prochaine porte
 * - Graphismes : ombres dynamiques, reflets neige, skieur animé
 */

import React, { useEffect, useRef } from 'react';
import {
  FloatingText, Gate, Obstacle, Particle,
  RunResult, ShopItem, SkiTrack, TrackDefinition, UserSaveData
} from '../types/game';
import { SHOP_ITEMS } from '../data/shopItems';
import { sound } from '../utils/audio';

interface GameCanvasProps {
  track: TrackDefinition; saveData: UserSaveData; onRunFinished: (r: RunResult) => void; isPaused: boolean;
  onUpdateHUD: (s: {
    timeElapsed: number; speed: number; maxSpeed: number; gatesCleared: number; gatesMissed: number;
    carveCombo: number; trickScore: number; floatingTexts: FloatingText[]; nextGate: Gate | null;
    isAirborne: boolean; progressPercent: number; onIce: boolean; onPowder: boolean;
  }) => void;
  touchSteer: 'left' | 'right' | 'none'; touchAction: 'tuck' | 'brake' | 'none'; doTrickTrigger: number;
}

interface Snowflake { x: number; y: number; r: number; speed: number; wind: number; alpha: number; }

const SKIER_WIDTH = 0.18;      // half-width of skier for gate detection

export const GameCanvas: React.FC<GameCanvasProps> = ({
  track, saveData, onRunFinished, isPaused, onUpdateHUD,
  touchSteer, touchAction, doTrickTrigger
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const suit: ShopItem  = SHOP_ITEMS.find(i => i.id === saveData.equippedSuit)  || SHOP_ITEMS[0];
  const skis: ShopItem  = SHOP_ITEMS.find(i => i.id === saveData.equippedSkis)  || SHOP_ITEMS[4];
  const spray: ShopItem = SHOP_ITEMS.find(i => i.id === saveData.equippedSpray) || SHOP_ITEMS[8];

  const BASE_SPEED_MAX = 36 * (suit.statsBonus?.topSpeed  || 1) * (skis.statsBonus?.topSpeed  || 1) * track.slopeAngle;
  const BASE_TURN      = 0.055 * (suit.statsBonus?.turnHandling || 1) * (skis.statsBonus?.turnHandling || 1);
  const GRAVITY_ACC    = 9.0 * track.slopeAngle;
  const DRAG_COEFF     = 0.016;
  const FRICTION_SNOW  = 0.0035;
  const FRICTION_ICE   = 0.0006;
  const FRICTION_POWDER= 0.016;

  const S = useRef({
    skierX: 0.0, skierZ: 0.0, prevX: 0.0, prevZ: 0.0,
    skierVX: 0.0, skierVZ: 0.0, speed: 0.0, maxSpeed: BASE_SPEED_MAX,
    timeElapsed: 0.0, penaltyTime: 0.0,
    gatesCleared: 0, gatesMissed: 0, carveCombo: 0, maxCarveCombo: 0,
    trickScore: 0, topSpeedReached: 0.0,
    isAirborne: false, airborneTimer: 0.0, airH: 0.0,
    trickActive: 'none', trickRot: 0.0,
    onIce: false, onPowder: false,
    boostTimer: 0.0, wipeoutTimer: 0.0,
    missFlash: 0.0, iceFlash: 0.0, hitFlash: 0.0,
    camLean: 0.0, camShake: 0.0, camShakeDir: 0.0,
    countdown: 3.5, lastCountNum: 4, isFinished: false,
    keys: { left: false, right: false, up: false, down: false, space: false },
    gates: [] as Gate[], obstacles: [] as Obstacle[],
    particles: [] as Particle[], skiTracks: [] as SkiTrack[],
    floatingTexts: [] as FloatingText[], snowflakes: [] as Snowflake[],
    nextTextId: 1, frameCount: 0,
  });

  const addText = (text: string, color: string, sx: number, sy: number) => {
    S.current.floatingTexts.push({ id: S.current.nextTextId++, x: sx, y: sy, text, color, life: 1.0 });
  };

  // ── Init ───────────────────────────────────────────────────────────────────
  useEffect(() => {
    sound.startCarvingSound(); sound.startWindAmbiance();
    const s = S.current;
    Object.assign(s, {
      skierX: 0, skierZ: 0, prevX: 0, prevZ: 0, skierVX: 0, skierVZ: 0, speed: 0,
      maxSpeed: BASE_SPEED_MAX, timeElapsed: 0, penaltyTime: 0,
      gatesCleared: 0, gatesMissed: 0, carveCombo: 0, maxCarveCombo: 0,
      trickScore: 0, topSpeedReached: 0, isAirborne: false, airborneTimer: 0,
      airH: 0, trickActive: 'none', trickRot: 0, onIce: false, onPowder: false,
      boostTimer: 0, wipeoutTimer: 0, missFlash: 0, iceFlash: 0, hitFlash: 0,
      camLean: 0, camShake: 0, camShakeDir: 0, countdown: 3.5, lastCountNum: 4,
      isFinished: false, particles: [], skiTracks: [], floatingTexts: [],
    });

    const gates: Gate[] = [];
    let col: 'blue' | 'red' = 'blue';
    for (let i = 0; i < track.gateCount; i++) {
      const z = (i + 1) * track.gateSpacing;
      const amp = Math.min(0.45 + i * 0.015, 0.95);
      const xOff = Math.sin(i * 1.4 + 0.3) * amp + Math.sin(i * 0.7) * 0.15;
      gates.push({
        id: i + 1, z, x: xOff, width: track.gateWidth,
        color: col, passed: false, cleared: false, missed: false,
        poleHit: 'none', scored: false
      });
      col = col === 'blue' ? 'red' : 'blue';
    }

    const obstacles: Obstacle[] = [];
    const trackLen = track.gateCount * track.gateSpacing + 80;
    const obsN  = track.obstacleDensity === 'high' ? 75 : track.obstacleDensity === 'medium' ? 40 : track.obstacleDensity === 'low' ? 18 : 0;
    const iceN  = track.iceDensity === 'high' ? 18 : track.iceDensity === 'medium' ? 10 : track.iceDensity === 'low' ? 4 : 0;
    const boostN= track.boostDensity === 'high' ? 8 : track.boostDensity === 'medium' ? 5 : track.boostDensity === 'low' ? 2 : 1;

    for (let i = 0; i < obsN; i++) {
      const z = 35 + Math.random() * (trackLen - 90);
      const side = Math.random() > 0.5 ? 1 : -1;
      const x = side * (0.5 + Math.random() * 1.6);
      const r = Math.random();
      const t: Obstacle['type'] = r < 0.42 ? 'tree' : r < 0.68 ? 'rock' : 'powder';
      obstacles.push({ id: i, z, x, type: t, radius: t === 'tree' ? 0.26 : 0.17 });
    }
    for (let i = 0; i < iceN; i++) {
      obstacles.push({ id: obstacles.length, z: 35 + Math.random() * (trackLen - 85), x: (Math.random() * 2 - 1) * 1.1, type: 'ice', radius: 0.55 });
    }
    for (let i = 0; i < boostN; i++) {
      const z = 55 + (i + 0.5) * (trackLen / (boostN + 1));
      const gate = gates[Math.min(Math.round((i + 0.5) * gates.length / boostN), gates.length - 1)];
      obstacles.push({ id: obstacles.length, z, x: gate ? gate.x * 0.7 : 0, type: 'boost', radius: 0.30 });
    }

    s.gates = gates; s.obstacles = obstacles;

    const sf: Snowflake[] = [];
    for (let i = 0; i < 90; i++) {
      sf.push({ x: Math.random(), y: Math.random(), r: 0.6 + Math.random() * 2.5, speed: 0.2 + Math.random() * 0.6, wind: (Math.random() - 0.5) * 0.1, alpha: 0.2 + Math.random() * 0.5 });
    }
    s.snowflakes = sf;

    return () => { sound.stopCarvingSound(); sound.stopWindAmbiance(); };
  }, [track]);

  useEffect(() => { if (doTrickTrigger > 0 && S.current.isAirborne) performTrick(); }, [doTrickTrigger]);

  const performTrick = () => {
    const s = S.current;
    if (s.isAirborne && s.trickActive === 'none') {
      const tricks = ['360° Carve', 'Backflip', 'Daffy Alpin', 'Croix de Fer', 'Spread Eagle'];
      const pick = tricks[Math.floor(Math.random() * tricks.length)];
      s.trickActive = pick; s.trickScore += 350;
      sound.playCoin();
      const c = canvasRef.current;
      if (c) addText(`★ ${pick}! +350`, '#c084fc', c.clientWidth / 2, c.clientHeight * 0.42);
    }
  };

  useEffect(() => {
    const kd = (e: KeyboardEvent) => {
      const k = S.current.keys;
      if (['ArrowLeft','a','A'].includes(e.key)) k.left = true;
      if (['ArrowRight','d','D'].includes(e.key)) k.right = true;
      if (['ArrowUp','w','W'].includes(e.key)) k.up = true;
      if (['ArrowDown','s','S'].includes(e.key)) k.down = true;
      if (e.key === ' ') { e.preventDefault(); k.space = true; performTrick(); }
    };
    const ku = (e: KeyboardEvent) => {
      const k = S.current.keys;
      if (['ArrowLeft','a','A'].includes(e.key)) k.left = false;
      if (['ArrowRight','d','D'].includes(e.key)) k.right = false;
      if (['ArrowUp','w','W'].includes(e.key)) k.up = false;
      if (['ArrowDown','s','S'].includes(e.key)) k.down = false;
      if (e.key === ' ') k.space = false;
    };
    window.addEventListener('keydown', kd); window.addEventListener('keyup', ku);
    return () => { window.removeEventListener('keydown', kd); window.removeEventListener('keyup', ku); };
  }, []);

  // ═══════════════════════════════════════════════════════════════════════════
  // MAIN LOOP
  // ═══════════════════════════════════════════════════════════════════════════
  useEffect(() => {
    let raf: number; let last = performance.now();

    const loop = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05); last = now;
      const canvas = canvasRef.current; const s = S.current;
      if (!canvas || isPaused || s.isFinished) { raf = requestAnimationFrame(loop); return; }

      const ctx = canvas.getContext('2d', { alpha: false });
      if (!ctx) { raf = requestAnimationFrame(loop); return; }

      const dpr = window.devicePixelRatio || 1;
      const cssW = canvas.clientWidth, cssH = canvas.clientHeight;
      if (canvas.width !== Math.round(cssW * dpr) || canvas.height !== Math.round(cssH * dpr)) {
        canvas.width = Math.round(cssW * dpr); canvas.height = Math.round(cssH * dpr);
        ctx.scale(dpr, dpr);
      }
      const W = cssW, H = cssH;
      s.frameCount++;

      // ── COUNTDOWN ──────────────────────────────────────────────────────
      if (s.countdown > 0) {
        s.countdown -= dt;
        const cNum = Math.ceil(s.countdown);
        if (cNum !== s.lastCountNum && cNum > 0) { sound.playCountdown(); s.lastCountNum = cNum; }
        if (s.countdown <= 0) { s.skierVZ = 5; sound.playCountdownGo(); s.lastCountNum = 0; }
        drawCountdown(ctx, W, H, s.countdown, track.name, track.mountain, track.theme);
        raf = requestAnimationFrame(loop); return;
      }

      // ── STORE PREVIOUS POSITION (for sweep test) ───────────────────────
      s.prevX = s.skierX; s.prevZ = s.skierZ;

      // ── PHYSICS ────────────────────────────────────────────────────────
      if (s.wipeoutTimer > 0) {
        s.wipeoutTimer -= dt;
        s.skierVZ *= 0.88; s.skierVX *= 0.82;
        s.speed = Math.abs(s.skierVZ);
        if (s.wipeoutTimer <= 0) { s.skierVZ = BASE_SPEED_MAX * 0.25; s.skierVX = 0; }
      } else {
        const kL = s.keys.left  || touchSteer === 'left';
        const kR = s.keys.right || touchSteer === 'right';
        const kT = s.keys.up    || touchAction === 'tuck';
        const kB = s.keys.down  || touchAction === 'brake';

        const friction = s.onIce ? FRICTION_ICE : s.onPowder ? FRICTION_POWDER : FRICTION_SNOW;
        if (s.boostTimer > 0) { s.boostTimer -= dt; s.maxSpeed = BASE_SPEED_MAX * 1.45; }
        else s.maxSpeed = BASE_SPEED_MAX;

        let gravEff = GRAVITY_ACC;
        if (kT) gravEff *= 1.22;
        if (kB) gravEff *= 0.22;

        const progressRatio = Math.min(s.skierZ / (track.gateCount * track.gateSpacing), 1.0);
        const slopeMult = 1.0 + progressRatio * 0.35;
        const drag = DRAG_COEFF * s.skierVZ * s.skierVZ * (kT ? 0.65 : 1.0);
        s.skierVZ += (gravEff * slopeMult - drag - friction * s.skierVZ * 55) * dt;
        s.skierVZ = Math.max(0, Math.min(s.skierVZ, s.maxSpeed));

        if (s.onIce) s.iceFlash = Math.min(s.iceFlash + dt * 2.5, 0.45);
        else s.iceFlash = Math.max(0, s.iceFlash - dt * 3);
        s.onPowder = false; s.onIce = false;

        const turnFactor = BASE_TURN * (kB ? 1.5 : kT ? 0.55 : 1.0) * (s.onIce ? 0.4 : 1.0);
        const rawTurn = kL ? -s.skierVZ * turnFactor : kR ? s.skierVZ * turnFactor : 0;
        const inertia = kB ? 14 : s.onIce ? 3.5 : 10;
        s.skierVX += (rawTurn - s.skierVX) * dt * inertia;
        s.skierVX *= (1 - friction * 35 * dt);

        s.skierX += s.skierVX * dt;
        s.skierZ += s.skierVZ * dt;

        if (Math.abs(s.skierX) > 3.8) {
          s.skierX = Math.sign(s.skierX) * 3.8;
          s.skierVX *= -0.35;
        }

        s.speed = s.skierVZ;
        if (s.speed > s.topSpeedReached) s.topSpeedReached = s.speed;
        s.timeElapsed += dt;

        if (s.isAirborne) {
          s.airborneTimer -= dt;
          s.airH = Math.sin(Math.max(0, s.airborneTimer / 1.5) * Math.PI) * 70;
          s.trickRot += dt * 520;
          if (s.airborneTimer <= 0) {
            s.isAirborne = false; s.airH = 0; s.trickActive = 'none'; s.trickRot = 0;
            sound.playLand(); s.boostTimer = 1.3;
            const c = canvasRef.current;
            if (c) addText('ATTERRISSAGE PARFAIT ! ⚡', '#22c55e', c.clientWidth / 2, c.clientHeight * 0.75);
          }
        }

        const targetLean = s.skierVX * 0.07;
        s.camLean += (targetLean - s.camLean) * dt * 7;
        if (s.camShake > 0) { s.camShake -= dt * 4; s.camShakeDir += dt * 70; }

        sound.updateCarvingSound(kL || kR, kB, s.speed / BASE_SPEED_MAX);
        sound.updateWindAmbiance(s.speed / BASE_SPEED_MAX);

        if (!s.isAirborne && s.speed > 6) {
          s.skiTracks.push({ x1: s.skierX - 0.1, z1: s.skierZ, x2: s.skierX + 0.1, z2: s.skierZ, alpha: kB ? 0.9 : 0.45 });
          if (s.skiTracks.length > 350) s.skiTracks.shift();

          if (kL || kR || kB || Math.random() < 0.3) {
            const cols = spray.previewColor.startsWith('linear')
              ? ['#38bdf8', '#facc15', '#f472b6', '#4ade80']
              : [spray.previewColor, '#ffffff', '#dbeafe'];
            const n = kB ? 6 : (kL || kR ? 4 : 1);
            for (let i = 0; i < n; i++) {
              const side = kL ? -1 : kR ? 1 : (Math.random() > 0.5 ? 1 : -1);
              s.particles.push({
                x: s.skierX + side * 0.08 + (Math.random() * 0.1 - 0.05),
                y: 0, z: s.skierZ - 0.08,
                vx: side * (1.5 + Math.random() * 3) * (kB ? 3 : 1),
                vy: Math.random() * (kB ? 10 : 5) + 1.5,
                vz: -s.speed * 0.07,
                size: Math.random() * (kB ? 8 : 5) + 1.5,
                color: cols[Math.floor(Math.random() * cols.length)],
                alpha: 1, life: 0, maxLife: 0.35 + Math.random() * 0.4
              });
            }
          }
        }
      }

      // ── UPDATE PARTICLES & TEXTS ───────────────────────────────────────
      for (const p of s.particles) {
        p.x += p.vx * dt * 0.12; p.y += p.vy * dt * 12; p.z += p.vz * dt;
        p.alpha = 1 - p.life / p.maxLife; p.life += dt;
      }
      s.particles = s.particles.filter(p => p.life < p.maxLife);
      for (const f of s.floatingTexts) f.life -= dt * 0.9;
      s.floatingTexts = s.floatingTexts.filter(f => f.life > 0);

      const speedFactor = 1 + s.speed / BASE_SPEED_MAX * 3;
      for (const sf of s.snowflakes) {
        sf.y += sf.speed * dt * 0.06 * speedFactor;
        sf.x += sf.wind * dt * speedFactor;
        if (sf.y > 1.05) { sf.y = -0.04; sf.x = Math.random(); }
        if (sf.x > 1.05) sf.x = -0.04; if (sf.x < -0.05) sf.x = 1.04;
      }

      s.missFlash = Math.max(0, s.missFlash - dt * 3);
      s.hitFlash  = Math.max(0, s.hitFlash  - dt * 6);

      // ═══════════════════════════════════════════════════════════════════
      // GATE DETECTION – SWEEP TEST (the critical fix)
      // ═══════════════════════════════════════════════════════════════════
      const finishZ = track.gateCount * track.gateSpacing + 22;
      let nextGate: Gate | null = null;

      for (const g of s.gates) {
        if (g.passed) continue;
        if (!nextGate) nextGate = g;

        // SWEEP TEST: did skier cross the gate plane Z between prevZ and currZ?
        const gateZ = g.z;
        const crossed = (s.prevZ < gateZ && s.skierZ >= gateZ) || (s.prevZ <= gateZ && s.skierZ > gateZ);

        if (crossed) {
          // Interpolate the exact X position at the moment of crossing
          const t = (gateZ - s.prevZ) / (s.skierZ - s.prevZ); // 0..1 interpolation factor
          const crossX = s.prevX + (s.skierX - s.prevX) * t;

          const gateLeft  = g.x - g.width / 2;
          const gateRight = g.x + g.width / 2;

          // Check if ANY part of the skier was between the poles at crossing
          // Skier has width SKIER_WIDTH on each side
          const skierLeft  = crossX - SKIER_WIDTH;
          const skierRight = crossX + SKIER_WIDTH;

          const cleared = skierRight >= gateLeft && skierLeft <= gateRight;

          g.passed = true;
          if (cleared) {
            g.cleared = true; s.gatesCleared++; s.carveCombo++;
            if (s.carveCombo > s.maxCarveCombo) s.maxCarveCombo = s.carveCombo;
            sound.playGateClear();
            const pts = s.carveCombo * 50;
            const c = canvasRef.current;
            if (c) addText(`PASSÉE ! +${pts}`, '#22c55e', c.clientWidth / 2, H * 0.72);
          } else {
            g.missed = true; s.gatesMissed++; s.carveCombo = 0;
            s.penaltyTime += 3.0; s.missFlash = 0.7; s.camShake = 0.5; s.camShakeDir = 0;
            sound.playGateMiss();
            const c = canvasRef.current;
            if (c) addText('PORTE MANQUÉE ! +3.0s', '#ef4444', c.clientWidth / 2, H * 0.62);
          }
          break; // only one gate per frame
        }

        // Pole collision (only when very near the gate plane)
        if (!g.passed && Math.abs(s.skierZ - g.z) < 0.9 && s.wipeoutTimer <= 0) {
          const gL = g.x - g.width / 2, gR = g.x + g.width / 2;
          if (Math.abs(s.skierX - gL) < 0.13 && g.poleHit === 'none') {
            g.poleHit = 'left'; sound.playPoleHit();
            s.skierVZ *= 0.78; s.skierVX += 1.0; s.hitFlash = 0.18; s.camShake = 0.25;
            const c = canvasRef.current; if (c) addText('PIQUET !', '#fbbf24', c.clientWidth / 2, H * 0.72);
          }
          if (Math.abs(s.skierX - gR) < 0.13 && g.poleHit !== 'right' && g.poleHit !== 'left') {
            g.poleHit = 'right'; sound.playPoleHit();
            s.skierVZ *= 0.78; s.skierVX -= 1.0; s.hitFlash = 0.18; s.camShake = 0.25;
            const c = canvasRef.current; if (c) addText('PIQUET !', '#fbbf24', c.clientWidth / 2, H * 0.72);
          }
        }
      }

      // ── OBSTACLE COLLISIONS ────────────────────────────────────────────
      for (const o of s.obstacles) {
        const dz = s.skierZ - o.z, dx = s.skierX - o.x;
        const dist = Math.sqrt(dz * dz + dx * dx);
        const r = o.radius + 0.14;
        if (dist < r) {
          if ((o.type === 'tree' || o.type === 'rock') && s.wipeoutTimer <= 0) {
            s.wipeoutTimer = 2.2; s.carveCombo = 0; s.camShake = 0.9;
            sound.playCrash();
            const c = canvasRef.current; if (c) addText('CHUTE !', '#ef4444', c.clientWidth / 2, H * 0.62);
            for (let m = 0; m < 40; m++) {
              const a = (m / 40) * Math.PI * 2;
              s.particles.push({
                x: s.skierX + Math.cos(a) * 0.15, y: Math.random() * 10, z: s.skierZ,
                vx: Math.cos(a) * (3 + Math.random() * 6), vy: Math.random() * 16 + 4,
                vz: Math.sin(a) * 3 - 1, size: 2 + Math.random() * 9,
                color: '#e2e8f0', alpha: 1, life: 0, maxLife: 1.0
              });
            }
          } else if (o.type === 'boost' && !s.isAirborne) {
            s.isAirborne = true; s.airborneTimer = 1.6; sound.playBoost();
            const c = canvasRef.current; if (c) addText('ENVOL ! ↑', '#38bdf8', c.clientWidth / 2, H * 0.58);
          } else if (o.type === 'ice') { s.onIce = true; }
          else if (o.type === 'powder') { s.onPowder = true; }
        }
      }

      // ── FINISH CHECK ───────────────────────────────────────────────────
      if (s.skierZ >= finishZ && !s.isFinished) {
        s.isFinished = true; sound.stopCarvingSound(); sound.stopWindAmbiance();
        const ft = s.timeElapsed + s.penaltyTime;
        let medal: RunResult['medalAwarded'] = 'none';
        if (ft <= track.timeLimitGold) medal = 'gold';
        else if (ft <= track.timeLimitSilver) medal = 'silver';
        else if (ft <= track.timeLimitBronze) medal = 'bronze';
        const prevB = saveData.bestTimes[track.id];
        const coins = (medal === 'gold' ? 200 : medal === 'silver' ? 120 : medal === 'bronze' ? 70 : 30) + Math.round(s.trickScore / 10);
        onRunFinished({
          trackId: track.id, trackName: track.name, rawTime: s.timeElapsed,
          penaltyTime: s.penaltyTime, finalTime: ft, gatesCleared: s.gatesCleared,
          gatesMissed: s.gatesMissed, totalGates: track.gateCount,
          topSpeedReached: s.topSpeedReached, maxCarveCombo: s.maxCarveCombo,
          trickScore: s.trickScore, coinsEarned: coins, medalAwarded: medal,
          isNewBest: !prevB || ft < prevB, isCompleted: true
        });
        raf = requestAnimationFrame(loop); return;
      }

      // ═══════════════════════════════════════════════════════════════════
      // RENDER
      // ═══════════════════════════════════════════════════════════════════
      const cx = W / 2, hY = H * 0.24, skierScreenY = H * 0.78;
      const visibleDepth = 110 + s.speed * 0.9;
      const trackHalfWidthPx = W * 0.38;

      const shakeX = s.camShake > 0 ? Math.sin(s.camShakeDir) * s.camShake * 10 : 0;
      const shakeY = s.camShake > 0 ? Math.cos(s.camShakeDir * 1.4) * s.camShake * 6 : 0;

      ctx.save();
      ctx.translate(shakeX, shakeY);
      ctx.rotate(s.camLean * 0.035);

      // ── SKY ────────────────────────────────────────────────────────────
      const skyG = ctx.createLinearGradient(0, 0, 0, hY);
      if (track.theme === 'day') {
        skyG.addColorStop(0, '#0c4a6e'); skyG.addColorStop(0.5, '#0ea5e9');
        skyG.addColorStop(0.85, '#7dd3fc'); skyG.addColorStop(1, '#e0f2fe');
      } else if (track.theme === 'sunset') {
        skyG.addColorStop(0, '#2e1065'); skyG.addColorStop(0.3, '#be123c');
        skyG.addColorStop(0.65, '#ea580c'); skyG.addColorStop(1, '#fcd34d');
      } else {
        skyG.addColorStop(0, '#020617'); skyG.addColorStop(0.5, '#0f172a');
        skyG.addColorStop(1, '#1e1b4b');
      }
      ctx.fillStyle = skyG; ctx.fillRect(0, 0, W, hY);

      // Sun / Moon / Stars
      if (track.theme === 'day') {
        const sx = W * 0.78, sy = hY * 0.35;
        const sunG = ctx.createRadialGradient(sx, sy, 5, sx, sy, 90);
        sunG.addColorStop(0, 'rgba(255,250,200,1)'); sunG.addColorStop(0.35, 'rgba(255,240,150,0.35)');
        sunG.addColorStop(1, 'rgba(255,240,150,0)');
        ctx.fillStyle = sunG; ctx.fillRect(W * 0.55, 0, W * 0.45, hY);
        ctx.fillStyle = '#fef9c3'; ctx.beginPath(); ctx.arc(sx, sy, 26, 0, Math.PI * 2); ctx.fill();
        // Sun rays
        ctx.strokeStyle = 'rgba(255,250,200,0.08)'; ctx.lineWidth = 2;
        for (let i = 0; i < 8; i++) {
          const a = (i / 8) * Math.PI * 2 + s.frameCount * 0.002;
          ctx.beginPath(); ctx.moveTo(sx + Math.cos(a) * 35, sy + Math.sin(a) * 35);
          ctx.lineTo(sx + Math.cos(a) * 80, sy + Math.sin(a) * 80); ctx.stroke();
        }
      } else if (track.theme === 'sunset') {
        const sx = W * 0.5, sy = hY * 0.88;
        ctx.fillStyle = '#f97316'; ctx.beginPath(); ctx.arc(sx, sy, 40, 0, Math.PI * 2); ctx.fill();
        const sg = ctx.createRadialGradient(sx, sy, 15, sx, sy, 140);
        sg.addColorStop(0, 'rgba(249,115,22,0.5)'); sg.addColorStop(1, 'rgba(249,115,22,0)');
        ctx.fillStyle = sg; ctx.fillRect(0, 0, W, hY);
      } else {
        ctx.fillStyle = '#f8fafc'; ctx.beginPath(); ctx.arc(W * 0.18, hY * 0.3, 20, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#0f172a'; ctx.beginPath(); ctx.arc(W * 0.18 + 7, hY * 0.3 - 4, 16, 0, Math.PI * 2); ctx.fill();
        for (let i = 0; i < 100; i++) {
          const stX = (Math.sin(i * 127.3 + 2.3) * 0.5 + 0.5) * W;
          const stY = (Math.cos(i * 93.7 + 1.1) * 0.5 + 0.5) * hY;
          const stR = 0.3 + (i % 5) * 0.4;
          ctx.globalAlpha = 0.3 + Math.abs(Math.sin(s.frameCount * 0.035 + i * 0.9)) * 0.6;
          ctx.fillStyle = '#ffffff';
          ctx.beginPath(); ctx.arc(stX, stY, stR, 0, Math.PI * 2); ctx.fill();
        }
        ctx.globalAlpha = 1;
        const fl = (fx: number) => {
          const flG = ctx.createRadialGradient(fx, hY, 0, fx, hY, H * 0.55);
          flG.addColorStop(0, 'rgba(255,250,220,0.14)'); flG.addColorStop(1, 'rgba(255,250,220,0)');
          ctx.fillStyle = flG; ctx.fillRect(0, hY, W, H - hY);
        };
        fl(W * 0.22); fl(W * 0.78);
      }

      // ── PARALLAX MOUNTAINS ─────────────────────────────────────────────
      const mCols = track.theme === 'night'
        ? ['#0a1628','#152238','#243552']
        : track.theme === 'sunset'
        ? ['#3a1008','#6b2810','#8c3a18']
        : ['#7a9cc0','#a8c5e0','#d6e8f5'];
      for (let l = 0; l < 3; l++) {
        ctx.fillStyle = mCols[l];
        const px = s.skierX * (l + 1) * 2.2;
        ctx.beginPath(); ctx.moveTo(-40, hY);
        for (let x = -40; x <= W + 40; x += 15) {
          const mh = (Math.sin((x + px + l * 280) * 0.006) * 0.5 + 0.5) * (40 + l * 30) + 8
                     + Math.sin((x + px + l * 130) * 0.015) * 15;
          ctx.lineTo(x, hY - mh * (0.65 + l * 0.18));
        }
        ctx.lineTo(W + 40, hY); ctx.fill();
      }

      // ── SNOW SLOPE ─────────────────────────────────────────────────────
      const slG = ctx.createLinearGradient(0, hY, 0, H);
      if (track.theme === 'night') {
        slG.addColorStop(0, '#162a3d'); slG.addColorStop(0.5, '#0d1f2e'); slG.addColorStop(1, '#050e16');
      } else if (track.theme === 'sunset') {
        slG.addColorStop(0, '#fff5d6'); slG.addColorStop(0.5, '#ffe4a0'); slG.addColorStop(1, '#fbbf24');
      } else {
        slG.addColorStop(0, '#e0ecf5'); slG.addColorStop(0.45, '#f5faff'); slG.addColorStop(1, '#dbeafe');
      }
      ctx.fillStyle = slG; ctx.fillRect(0, hY, W, H - hY);

      // Slope texture – groomed lines
      ctx.strokeStyle = track.theme === 'night' ? 'rgba(40,65,95,0.12)' : 'rgba(130,170,210,0.1)';
      ctx.lineWidth = 0.7;
      for (let i = 0; i < 30; i++) {
        const ly = hY + (H - hY) * (i / 30);
        ctx.beginPath(); ctx.moveTo(0, ly); ctx.lineTo(W, ly); ctx.stroke();
      }

      // ── PERSPECTIVE GRID ───────────────────────────────────────────────
      const vanX = cx + s.skierX * -trackHalfWidthPx * 0.12;
      const gridAlpha = track.theme === 'night' ? 0.1 : 0.06;
      ctx.strokeStyle = `rgba(120,160,200,${gridAlpha})`; ctx.lineWidth = 0.6;
      const gridCols = 14;
      for (let i = 0; i <= gridCols; i++) {
        const bx = (i / gridCols) * W;
        ctx.beginPath(); ctx.moveTo(vanX, hY); ctx.lineTo(bx, H + 30); ctx.stroke();
      }
      for (let d = 4; d <= visibleDepth; d += d < 25 ? 4 : d < 55 ? 8 : 16) {
        const relZ = d;
        const sc = 35 / (35 + relZ);
        const ly = hY + (1 - relZ / visibleDepth) * (H - hY);
        if (ly < hY) continue;
        const lw = trackHalfWidthPx * sc * 3.2;
        ctx.beginPath(); ctx.moveTo(cx - lw, ly); ctx.lineTo(cx + lw, ly); ctx.stroke();
      }

      // ── Projection helper ──────────────────────────────────────────────
      const proj = (wx: number, wz: number): { sx: number; sy: number; sc: number } | null => {
        const rz = wz - s.skierZ;
        if (rz < -4 || rz > visibleDepth) return null;
        const sc = 35 / (35 + rz);
        return { sx: cx + (wx - s.skierX) * sc * trackHalfWidthPx, sy: hY + (1 - rz / visibleDepth) * (H - hY), sc };
      };

      // ── SKI TRACKS ─────────────────────────────────────────────────────
      for (const st of s.skiTracks) {
        const p = proj(st.x1, st.z1);
        if (!p || p.sy < hY) continue;
        ctx.fillStyle = track.theme === 'night' ? `rgba(30,60,90,${st.alpha * p.sc * 2.2})` : `rgba(140,180,215,${st.alpha * p.sc * 2.8})`;
        ctx.beginPath();
        ctx.ellipse(p.sx, p.sy, Math.max(1, p.sc * 7), Math.max(0.5, p.sc * 2), 0, 0, Math.PI * 2);
        ctx.fill();
      }

      // ── SORT & RENDER SCENE ────────────────────────────────────────────
      type Rend = { type: 'gate'|'obs'|'part'|'fin'|'guide'; z: number; d: unknown; };
      const rr: Rend[] = [];
      for (const g of s.gates) rr.push({ type: 'gate', z: g.z, d: g });
      for (const o of s.obstacles) rr.push({ type: 'obs', z: o.z, d: o });
      for (const p of s.particles) rr.push({ type: 'part', z: p.z, d: p });
      rr.push({ type: 'fin', z: finishZ, d: null });
      // Guide line to next gate (rendered behind gates)
      if (nextGate && !nextGate.passed) rr.push({ type: 'guide', z: nextGate.z + 0.1, d: nextGate });
      rr.sort((a, b) => b.z - a.z);

      for (const it of rr) {
        if (it.type === 'fin') {
          const pL = proj(-2.3, it.z), pR = proj(2.3, it.z);
          if (!pL || !pR) continue;
          const bh = 55 * pL.sc, bw = pR.sx - pL.sx;
          ctx.fillStyle = '#1e293b';
          ctx.fillRect(pL.sx - 5, pL.sy - bh, 10, bh);
          ctx.fillRect(pR.sx - 5, pR.sy - bh, 10, bh);
          const sqW = Math.max(3, bw / 14), sqH = bh * 0.38;
          for (let ci = 0; ci < 14; ci++) {
            for (let cj = 0; cj < 2; cj++) {
              ctx.fillStyle = (ci + cj) % 2 === 0 ? '#fff' : '#111';
              ctx.fillRect(pL.sx + ci * sqW, pL.sy - bh + cj * sqH / 2, sqW, sqH / 2);
            }
          }
          ctx.fillStyle = '#22c55e';
          ctx.font = `bold ${Math.max(9, 17 * pL.sc)}px 'Outfit',sans-serif`;
          ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
          ctx.fillText('ARRIVÉE', (pL.sx + pR.sx) / 2, pL.sy - bh + sqH + (bh - sqH) * 0.5);

        } else if (it.type === 'guide') {
          // Guide arrow from skier to next gate
          const g = it.d as Gate;
          const pg = proj(g.x, g.z);
          if (!pg) continue;
          const distZ = g.z - s.skierZ;
          if (distZ < 2 || distZ > 50) continue;
          const alpha = Math.max(0, 1 - distZ / 50) * 0.25;
          ctx.save();
          ctx.globalAlpha = alpha;
          ctx.strokeStyle = g.color === 'blue' ? '#38bdf8' : '#f87171';
          ctx.lineWidth = 2.5; ctx.setLineDash([8, 10]);
          ctx.beginPath(); ctx.moveTo(cx, skierScreenY - 25); ctx.lineTo(pg.sx, pg.sy + 15); ctx.stroke();
          ctx.setLineDash([]);
          // Arrow head
          ctx.fillStyle = g.color === 'blue' ? '#38bdf8' : '#f87171';
          ctx.beginPath();
          ctx.moveTo(pg.sx, pg.sy + 8);
          ctx.lineTo(pg.sx - 6, pg.sy + 18);
          ctx.lineTo(pg.sx + 6, pg.sy + 18);
          ctx.closePath(); ctx.fill();
          ctx.restore();

        } else if (it.type === 'obs') {
          renderObstacle(ctx, it.d as Obstacle, proj, track.theme, s.frameCount);
        } else if (it.type === 'gate') {
          renderGate(ctx, it.d as Gate, proj, nextGate, s.skierX, s.skierZ, skierScreenY, W, s.frameCount);
        } else if (it.type === 'part') {
          const pa = it.d as Particle; const p = proj(pa.x, pa.z);
          if (!p) continue;
          ctx.fillStyle = pa.color; ctx.globalAlpha = Math.max(0, pa.alpha);
          const r = Math.max(0.5, pa.size * p.sc);
          ctx.beginPath(); ctx.arc(p.sx, p.sy - pa.y * p.sc * 14, r, 0, Math.PI * 2); ctx.fill();
          ctx.globalAlpha = 1;
        }
      }

      // ── SKIER ──────────────────────────────────────────────────────────
      renderSkier(ctx, s, cx, skierScreenY, suit, skis);

      // ── SNOWFALL ───────────────────────────────────────────────────────
      for (const sf of s.snowflakes) {
        ctx.globalAlpha = sf.alpha * Math.min(1, speedFactor * 0.6);
        ctx.fillStyle = '#ffffff';
        const stretch = 1 + speedFactor * 0.5;
        ctx.beginPath();
        ctx.ellipse(sf.x * W, sf.y * H, sf.r, sf.r * stretch, Math.PI * 0.15, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      // ── SPEED LINES ────────────────────────────────────────────────────
      if (s.speed > BASE_SPEED_MAX * 0.72 && !s.isAirborne) {
        const intensity = (s.speed / BASE_SPEED_MAX - 0.72) / 0.28;
        ctx.globalAlpha = intensity * 0.15;
        ctx.strokeStyle = track.theme === 'night' ? '#60a5fa' : '#cbd5e1';
        ctx.lineWidth = 1.2;
        for (let i = 0; i < 22; i++) {
          const lx = Math.sin(i * 0.85 + s.frameCount * 0.035) * W * 0.48 + cx;
          const len = 25 + Math.random() * 70;
          ctx.beginPath(); ctx.moveTo(lx, hY + 15); ctx.lineTo(lx + (lx - cx) * 0.04, hY + 15 + len); ctx.stroke();
        }
        ctx.globalAlpha = 1;
      }

      // ── BOTTOM FOG ─────────────────────────────────────────────────────
      const fogG = ctx.createLinearGradient(0, H * 0.9, 0, H);
      const fogCol = track.theme === 'night' ? '8,16,28' : track.theme === 'sunset' ? '251,191,36' : '220,235,255';
      fogG.addColorStop(0, `rgba(${fogCol},0)`); fogG.addColorStop(1, `rgba(${fogCol},0.2)`);
      ctx.fillStyle = fogG; ctx.fillRect(0, H * 0.9, W, H * 0.1);

      ctx.restore();

      // ── SCREEN FLASHES ─────────────────────────────────────────────────
      if (s.missFlash > 0) { ctx.fillStyle = `rgba(220,38,38,${s.missFlash * 0.3})`; ctx.fillRect(0, 0, W, H); }
      if (s.hitFlash > 0)  { ctx.fillStyle = `rgba(255,255,255,${s.hitFlash * 0.45})`; ctx.fillRect(0, 0, W, H); }
      if (s.iceFlash > 0)  { ctx.fillStyle = `rgba(56,189,248,${s.iceFlash * 0.2})`; ctx.fillRect(0, 0, W, H); }
      if (s.onPowder)      { ctx.fillStyle = 'rgba(226,232,240,0.07)'; ctx.fillRect(0, 0, W, H); }

      // ── FLOATING TEXTS ─────────────────────────────────────────────────
      for (const ft of s.floatingTexts) {
        ctx.save();
        ctx.globalAlpha = Math.max(0, ft.life);
        ctx.font = `900 ${Math.min(W * 0.045, 30)}px 'Outfit',sans-serif`;
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.shadowColor = 'rgba(0,0,0,0.85)'; ctx.shadowBlur = 12;
        ctx.fillStyle = ft.color;
        ctx.fillText(ft.text, ft.x, ft.y - (1 - ft.life) * 55);
        ctx.shadowBlur = 0; ctx.restore();
      }

      // ── HUD UPDATE ─────────────────────────────────────────────────────
      const progressPercent = Math.min(100, (s.skierZ / finishZ) * 100);
      onUpdateHUD({
        timeElapsed: s.timeElapsed,
        speed: s.speed * (saveData.speedUnit === 'KMH' ? 1.609 : 1),
        maxSpeed: BASE_SPEED_MAX * (saveData.speedUnit === 'KMH' ? 1.609 : 1),
        gatesCleared: s.gatesCleared, gatesMissed: s.gatesMissed,
        carveCombo: s.carveCombo, trickScore: s.trickScore,
        floatingTexts: [], nextGate, isAirborne: s.isAirborne,
        progressPercent, onIce: s.onIce, onPowder: s.onPowder,
      });

      raf = requestAnimationFrame(loop);
    };

    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [track, isPaused, touchSteer, touchAction, saveData]);

  return (
    <div className="absolute inset-0 w-full h-full bg-slate-950 overflow-hidden" style={{ cursor: 'none' }}>
      <canvas ref={canvasRef} className="w-full h-full block" style={{ touchAction: 'none' }} aria-label="Slalom Alpin, piste de ski" />
    </div>
  );
};

// ═══════════════════════════════════════════════════════════════════════════════
// RENDER HELPERS
// ═══════════════════════════════════════════════════════════════════════════════

function drawCountdown(
  ctx: CanvasRenderingContext2D, W: number, H: number,
  countdown: number, name: string, mountain: string, theme: string
) {
  const bg = ctx.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, theme === 'night' ? '#020617' : theme === 'sunset' ? '#1c0533' : '#0c1f35');
  bg.addColorStop(1, theme === 'night' ? '#0f172a' : theme === 'sunset' ? '#7c1d1d' : '#1e3a5f');
  ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);

  ctx.fillStyle = theme === 'night' ? '#0d1b2a' : theme === 'sunset' ? '#431407' : '#1e3a5f';
  ctx.beginPath(); ctx.moveTo(0, H);
  ctx.lineTo(0, H * 0.52); ctx.lineTo(W * 0.12, H * 0.28);
  ctx.lineTo(W * 0.28, H * 0.48); ctx.lineTo(W * 0.50, H * 0.16);
  ctx.lineTo(W * 0.72, H * 0.42); ctx.lineTo(W * 0.88, H * 0.28); ctx.lineTo(W, H * 0.45);
  ctx.lineTo(W, H); ctx.fill();

  ctx.fillStyle = theme === 'night' ? '#1a2a3a' : '#e8f4ff';
  ctx.fillRect(0, H * 0.68, W, H * 0.32);

  // Decorative gates
  const gateX = [W * 0.32, W * 0.5, W * 0.68];
  gateX.forEach((gx, i) => {
    ctx.fillStyle = i % 2 === 0 ? '#0284c7' : '#ef4444';
    ctx.fillRect(gx - 2, H * 0.7, 4, H * 0.08);
    ctx.beginPath(); ctx.moveTo(gx, H * 0.7); ctx.lineTo(gx + (i % 2 === 0 ? 1 : -1) * 16, H * 0.7 + 10); ctx.lineTo(gx, H * 0.7 + 18); ctx.fill();
  });

  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  const cNum = Math.ceil(countdown);

  if (countdown <= 0) {
    ctx.font = `900 ${Math.min(W * 0.16, 130)}px 'Outfit',sans-serif`;
    ctx.fillStyle = '#22c55e';
    ctx.shadowColor = '#22c55e'; ctx.shadowBlur = 50;
    ctx.fillText('PARTEZ !', W / 2, H * 0.44);
  } else {
    const frac = 1 - (countdown - Math.floor(countdown));
    const scale = 1 + frac * 0.15;
    ctx.save(); ctx.translate(W / 2, H * 0.42); ctx.scale(scale, scale);
    ctx.font = `900 ${Math.min(W * 0.22, 170)}px 'Outfit',sans-serif`;
    const col = cNum === 1 ? '#f97316' : cNum === 2 ? '#facc15' : '#38bdf8';
    ctx.fillStyle = col; ctx.shadowColor = col; ctx.shadowBlur = 60;
    ctx.fillText(String(cNum), 0, 0); ctx.restore();
    ctx.shadowBlur = 0;
    ctx.font = `600 ${Math.min(W * 0.032, 20)}px 'Outfit',sans-serif`;
    ctx.fillStyle = 'rgba(148,163,184,0.8)';
    ctx.fillText('Préparez-vous…', W / 2, H * 0.58);
  }
  ctx.shadowBlur = 0;

  ctx.font = `800 ${Math.min(W * 0.05, 32)}px 'Outfit',sans-serif`;
  ctx.fillStyle = '#38bdf8'; ctx.fillText(name, W / 2, H * 0.74);
  ctx.font = `500 ${Math.min(W * 0.024, 15)}px 'Outfit',sans-serif`;
  ctx.fillStyle = 'rgba(100,116,139,0.85)'; ctx.fillText(mountain, W / 2, H * 0.80);
  ctx.font = `500 ${Math.min(W * 0.02, 12)}px 'Outfit',sans-serif`;
  ctx.fillStyle = 'rgba(100,116,139,0.5)';
  ctx.fillText('← A/D → · W Tuck · S Frein · Espace Figure', W / 2, H * 0.91);
}

function renderObstacle(
  ctx: CanvasRenderingContext2D, o: Obstacle,
  proj: (wx: number, wz: number) => { sx: number; sy: number; sc: number } | null,
  theme: string, frameCount: number
) {
  const p = proj(o.x, o.z);
  if (!p) return;

  if (o.type === 'tree') {
    const tw = 50 * p.sc, th = 105 * p.sc;
    // Trunk with gradient
    const trunkG = ctx.createLinearGradient(p.sx, p.sy - th * 0.22, p.sx, p.sy);
    trunkG.addColorStop(0, '#5c3a1e'); trunkG.addColorStop(1, '#2d1a0a');
    ctx.fillStyle = trunkG;
    ctx.fillRect(p.sx - tw * 0.08, p.sy - th * 0.22, tw * 0.16, th * 0.22);

    // 3 foliage tiers
    const tiers = [
      { yTop: 1.00, w: 0.48, c: '#064e3b' },
      { yTop: 0.68, w: 0.62, c: '#065f46' },
      { yTop: 0.36, w: 0.42, c: '#059669' },
    ];
    for (const t of tiers) {
      ctx.fillStyle = t.c;
      ctx.beginPath();
      ctx.moveTo(p.sx, p.sy - th * t.yTop);
      ctx.lineTo(p.sx - tw * t.w, p.sy - th * (t.yTop - 0.32));
      ctx.lineTo(p.sx + tw * t.w, p.sy - th * (t.yTop - 0.32));
      ctx.closePath(); ctx.fill();
    }
    // Snow cap
    ctx.fillStyle = theme === 'night' ? '#c8dce8' : '#eef6ff';
    ctx.beginPath();
    ctx.moveTo(p.sx, p.sy - th); ctx.lineTo(p.sx - tw * 0.18, p.sy - th * 0.74);
    ctx.lineTo(p.sx + tw * 0.18, p.sy - th * 0.74); ctx.closePath(); ctx.fill();
    // Shadow
    ctx.fillStyle = 'rgba(8,18,32,0.2)';
    ctx.beginPath();
    ctx.ellipse(p.sx + tw * 0.3, p.sy + 2, tw * 0.5, th * 0.05, 0.15, 0, Math.PI * 2);
    ctx.fill();

  } else if (o.type === 'rock') {
    const rw = 44 * p.sc, rh = 28 * p.sc;
    // Rock body
    ctx.fillStyle = '#475569';
    ctx.beginPath();
    ctx.moveTo(p.sx - rw * 0.6, p.sy); ctx.lineTo(p.sx - rw * 0.7, p.sy - rh * 0.55);
    ctx.lineTo(p.sx - rw * 0.25, p.sy - rh); ctx.lineTo(p.sx + rw * 0.3, p.sy - rh * 0.95);
    ctx.lineTo(p.sx + rw * 0.65, p.sy - rh * 0.48); ctx.lineTo(p.sx + rw * 0.55, p.sy);
    ctx.closePath(); ctx.fill();
    // Lit face
    ctx.fillStyle = '#64748b';
    ctx.beginPath();
    ctx.moveTo(p.sx - rw * 0.25, p.sy - rh); ctx.lineTo(p.sx + rw * 0.3, p.sy - rh * 0.95);
    ctx.lineTo(p.sx + rw * 0.2, p.sy - rh * 0.55); ctx.lineTo(p.sx - rw * 0.15, p.sy - rh * 0.6);
    ctx.closePath(); ctx.fill();
    // Snow cap
    ctx.fillStyle = 'rgba(225,240,255,0.75)';
    ctx.beginPath();
    ctx.ellipse(p.sx - rw * 0.05, p.sy - rh * 0.9, rw * 0.22, rh * 0.12, -0.15, 0, Math.PI * 2);
    ctx.fill();
    // Shadow
    ctx.fillStyle = 'rgba(8,18,32,0.18)';
    ctx.beginPath();
    ctx.ellipse(p.sx + rw * 0.15, p.sy + 2, rw * 0.48, rh * 0.1, 0, 0, Math.PI * 2);
    ctx.fill();

  } else if (o.type === 'boost') {
    const bw = 64 * p.sc, bh = 20 * p.sc;
    const rg = ctx.createLinearGradient(p.sx - bw * 0.5, p.sy, p.sx + bw * 0.5, p.sy - bh);
    rg.addColorStop(0, '#fbbf24'); rg.addColorStop(0.5, '#f59e0b'); rg.addColorStop(1, '#f97316');
    ctx.fillStyle = rg;
    ctx.beginPath();
    ctx.moveTo(p.sx - bw * 0.5, p.sy); ctx.lineTo(p.sx + bw * 0.5, p.sy);
    ctx.lineTo(p.sx + bw * 0.5, p.sy - bh); ctx.lineTo(p.sx - bw * 0.5, p.sy - bh * 0.25);
    ctx.closePath(); ctx.fill();
    // Animated glow
    const glowAlpha = 0.5 + Math.sin(frameCount * 0.08) * 0.3;
    ctx.shadowColor = '#f97316'; ctx.shadowBlur = 18 * p.sc;
    ctx.strokeStyle = `rgba(251,191,36,${glowAlpha})`; ctx.lineWidth = 2.5;
    ctx.stroke(); ctx.shadowBlur = 0;
    // Chevrons
    ctx.fillStyle = 'rgba(255,255,255,0.9)';
    for (let i = 0; i < 3; i++) {
      const ox = p.sx - bw * 0.22 + i * bw * 0.22;
      ctx.beginPath();
      ctx.moveTo(ox, p.sy - bh * 0.88);
      ctx.lineTo(ox - bw * 0.06, p.sy - bh * 0.15);
      ctx.lineTo(ox + bw * 0.06, p.sy - bh * 0.15);
      ctx.closePath(); ctx.fill();
    }
    ctx.fillStyle = '#fff';
    ctx.font = `900 ${Math.max(7, 11 * p.sc)}px 'Outfit',sans-serif`;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('BOOST', p.sx, p.sy - bh * 0.52);

  } else if (o.type === 'ice') {
    const iw = 95 * p.sc, ih = 34 * p.sc;
    const ig = ctx.createRadialGradient(p.sx, p.sy, 0, p.sx, p.sy, iw);
    ig.addColorStop(0, 'rgba(147,210,250,0.5)'); ig.addColorStop(0.6, 'rgba(56,189,248,0.22)');
    ig.addColorStop(1, 'rgba(56,189,248,0)');
    ctx.fillStyle = ig;
    ctx.beginPath(); ctx.ellipse(p.sx, p.sy, iw, ih, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.65)'; ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.ellipse(p.sx, p.sy, iw * 0.82, ih * 0.82, 0, 0, Math.PI * 2); ctx.stroke();
    // Sparkles
    for (let i = 0; i < 4; i++) {
      const sx2 = p.sx + Math.sin(frameCount * 0.05 + i * 1.5) * iw * 0.4;
      const sy2 = p.sy - ih * 0.25 + Math.cos(frameCount * 0.04 + i) * ih * 0.3;
      ctx.fillStyle = `rgba(255,255,255,${0.5 + Math.sin(frameCount * 0.06 + i) * 0.4})`;
      ctx.beginPath(); ctx.arc(sx2, sy2, 2.5 * p.sc, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = 'rgba(56,189,248,0.85)';
    ctx.font = `800 ${Math.max(7, 10 * p.sc)}px 'Outfit',sans-serif`;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('VERGLAS', p.sx, p.sy);

  } else if (o.type === 'powder') {
    const pw = 72 * p.sc, pph = 26 * p.sc;
    const pg = ctx.createRadialGradient(p.sx, p.sy, 0, p.sx, p.sy, pw);
    pg.addColorStop(0, 'rgba(210,230,245,0.6)'); pg.addColorStop(1, 'rgba(210,230,245,0)');
    ctx.fillStyle = pg;
    ctx.beginPath(); ctx.ellipse(p.sx, p.sy, pw, pph, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(160,190,220,0.55)';
    ctx.font = `800 ${Math.max(7, 10 * p.sc)}px 'Outfit',sans-serif`;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('POUDREUSE', p.sx, p.sy);
  }
}

function renderGate(
  ctx: CanvasRenderingContext2D, g: Gate,
  proj: (wx: number, wz: number) => { sx: number; sy: number; sc: number } | null,
  nextGate: Gate | null, _skierX: number, _skierZ: number, _skierScreenY: number, _W: number,
  frameCount: number
) {
  const pL = proj(g.x - g.width / 2, g.z);
  const pR = proj(g.x + g.width / 2, g.z);
  if (!pL || !pR) return;

  const ph = 68 * pL.sc;
  const fc = g.color === 'blue' ? '#0ea5e9' : '#ef4444';
  const fcDk = g.color === 'blue' ? '#0369a1' : '#b91c1c';
  const isNext = nextGate?.id === g.id;

  // Glow pulse for next gate
  if (isNext && !g.passed) {
    const pulse = 0.6 + Math.sin(frameCount * 0.06) * 0.4;
    ctx.shadowColor = fc; ctx.shadowBlur = 16 * pL.sc * pulse;
  }

  // Left pole
  if (g.poleHit !== 'left') {
    const pg = ctx.createLinearGradient(pL.sx, pL.sy - ph, pL.sx, pL.sy);
    pg.addColorStop(0, fc); pg.addColorStop(1, fcDk);
    ctx.fillStyle = pg;
    ctx.fillRect(pL.sx - Math.max(2.5, 4.5 * pL.sc), pL.sy - ph, Math.max(5, 9 * pL.sc), ph);
    ctx.fillStyle = g.cleared ? '#22c55e' : g.missed ? '#94a3b8' : fc;
    const dir = 1;
    ctx.beginPath();
    ctx.moveTo(pL.sx, pL.sy - ph);
    ctx.lineTo(pL.sx + dir * 28 * pL.sc, pL.sy - ph + 14 * pL.sc);
    ctx.lineTo(pL.sx, pL.sy - ph + 26 * pL.sc);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#0f172a';
    ctx.beginPath(); ctx.ellipse(pL.sx, pL.sy, 6 * pL.sc, 2.5 * pL.sc, 0, 0, Math.PI * 2); ctx.fill();
  } else {
    ctx.fillStyle = '#94a3b8'; ctx.fillRect(pL.sx - 14, pL.sy - 3, 28, 5);
  }

  // Right pole
  if (g.poleHit !== 'right') {
    const pg = ctx.createLinearGradient(pR.sx, pR.sy - ph, pR.sx, pR.sy);
    pg.addColorStop(0, fc); pg.addColorStop(1, fcDk);
    ctx.fillStyle = pg;
    ctx.fillRect(pR.sx - Math.max(2.5, 4.5 * pR.sc), pR.sy - ph, Math.max(5, 9 * pR.sc), ph);
    ctx.fillStyle = g.cleared ? '#22c55e' : g.missed ? '#94a3b8' : fc;
    ctx.beginPath();
    ctx.moveTo(pR.sx, pR.sy - ph);
    ctx.lineTo(pR.sx - 28 * pR.sc, pR.sy - ph + 14 * pR.sc);
    ctx.lineTo(pR.sx, pR.sy - ph + 26 * pR.sc);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#0f172a';
    ctx.beginPath(); ctx.ellipse(pR.sx, pR.sy, 6 * pR.sc, 2.5 * pR.sc, 0, 0, Math.PI * 2); ctx.fill();
  } else {
    ctx.fillStyle = '#94a3b8'; ctx.fillRect(pR.sx - 14, pR.sy - 3, 28, 5);
  }

  ctx.shadowBlur = 0;

  // Gate line
  ctx.lineWidth = Math.max(1.5, 5 * pL.sc);
  if (g.cleared) { ctx.strokeStyle = 'rgba(34,197,94,0.6)'; ctx.setLineDash([]); }
  else if (g.missed) { ctx.strokeStyle = 'rgba(239,68,68,0.45)'; ctx.setLineDash([]); }
  else if (isNext) { ctx.strokeStyle = `rgba(${g.color === 'blue' ? '14,165,233' : '239,68,68'},0.65)`; ctx.setLineDash([5, 5]); }
  else { ctx.strokeStyle = `rgba(${g.color === 'blue' ? '14,165,233' : '239,68,68'},0.22)`; ctx.setLineDash([3, 7]); }
  ctx.beginPath(); ctx.moveTo(pL.sx, pL.sy); ctx.lineTo(pR.sx, pR.sy); ctx.stroke();
  ctx.setLineDash([]);

  // Gate number for next/close gates
  if (isNext && !g.passed && ph > 12) {
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    ctx.font = `900 ${Math.max(7, 11 * pL.sc)}px 'Outfit',sans-serif`;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(String(g.id), (pL.sx + pR.sx) / 2, pL.sy - 4);
  }
}

function renderSkier(
  ctx: CanvasRenderingContext2D,
  s: { skierVX: number; isAirborne: boolean; airH: number; trickRot: number; wipeoutTimer: number; speed: number },
  cx: number, skierScreenY: number, suit: ShopItem, skis: ShopItem
) {
  const svX = cx;
  const svY = skierScreenY - s.airH;

  if (s.isAirborne && s.airH > 5) {
    const ss = Math.max(0.08, 1 - s.airH / 140);
    ctx.fillStyle = 'rgba(8,18,35,0.25)';
    ctx.beginPath();
    ctx.ellipse(svX, skierScreenY + 5, 28 * ss, 11 * ss, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.save(); ctx.translate(svX, svY);
  if (s.isAirborne) ctx.rotate((s.trickRot * Math.PI) / 180);
  else ctx.rotate(Math.min(Math.max(-0.7, s.skierVX * 0.2), 0.7));

  if (s.wipeoutTimer > 0) {
    const spin = (s.wipeoutTimer * 10) % (Math.PI * 2);
    ctx.rotate(spin);
    ctx.fillStyle = '#ef4444';
    ctx.beginPath(); ctx.roundRect(-22, -18, 44, 38, 10); ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.font = '900 20px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('✕', 0, 1);
    ctx.fillStyle = 'rgba(255,255,255,0.25)';
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 + s.wipeoutTimer * 5;
      ctx.beginPath(); ctx.arc(Math.cos(a) * 32, Math.sin(a) * 22, 7, 0, Math.PI * 2); ctx.fill();
    }
  } else {
    // Skis
    ctx.strokeStyle = '#0f172a'; ctx.lineWidth = 1.5;
    for (const sx2 of [-15, 9]) {
      const skiG = ctx.createLinearGradient(sx2, -34, sx2 + 7, 42);
      skiG.addColorStop(0, '#f8fafc'); skiG.addColorStop(0.25, skis.previewColor);
      skiG.addColorStop(0.8, skis.previewColor); skiG.addColorStop(1, '#1e293b');
      ctx.fillStyle = skiG;
      ctx.beginPath(); ctx.roundRect(sx2, -34, 7, 76, 3); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#94a3b8';
      ctx.beginPath(); ctx.ellipse(sx2 + 3.5, -34, 3.5, 5.5, 0, 0, Math.PI * 2); ctx.fill();
    }

    // Body
    const bodyG = ctx.createLinearGradient(-18, -24, 18, 24);
    bodyG.addColorStop(0, suit.previewColor); bodyG.addColorStop(0.55, suit.previewColor);
    bodyG.addColorStop(1, '#0f172a');
    ctx.fillStyle = bodyG;
    ctx.beginPath(); ctx.roundRect(-18, -24, 36, 48, 14); ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.45)'; ctx.lineWidth = 1.5; ctx.stroke();

    // Racing stripe
    ctx.fillStyle = 'rgba(255,255,255,0.15)';
    ctx.fillRect(-3, -24, 6, 48);

    // Arms
    ctx.strokeStyle = suit.previewColor; ctx.lineWidth = 5; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-18, -10); ctx.lineTo(-30, 10); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(18, -10); ctx.lineTo(30, 10); ctx.stroke();

    // Poles
    ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(-30, 10); ctx.lineTo(-32, 40); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(30, 10); ctx.lineTo(32, 40); ctx.stroke();
    ctx.fillStyle = '#64748b';
    ctx.beginPath(); ctx.arc(-32, 40, 4.5, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(32, 40, 4.5, 0, Math.PI * 2); ctx.fill();

    // Helmet
    const helmG = ctx.createRadialGradient(-4, -28, 1, 0, -24, 16);
    helmG.addColorStop(0, '#475569'); helmG.addColorStop(1, '#0f172a');
    ctx.fillStyle = helmG;
    ctx.beginPath(); ctx.arc(0, -24, 15.5, 0, Math.PI * 2); ctx.fill();

    // Goggles
    const gogG = ctx.createLinearGradient(-11, -30, 11, -18);
    gogG.addColorStop(0, '#38bdf8'); gogG.addColorStop(0.5, '#818cf8'); gogG.addColorStop(1, '#c084fc');
    ctx.fillStyle = gogG;
    ctx.beginPath(); ctx.roundRect(-11, -30, 22, 12, 6); ctx.fill();
    ctx.strokeStyle = '#e2e8f0'; ctx.lineWidth = 1.2; ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.4)';
    ctx.beginPath(); ctx.ellipse(-4, -26, 5, 2.5, -0.3, 0, Math.PI * 2); ctx.fill();

    // Bib number
    ctx.fillStyle = 'rgba(255,255,255,0.9)';
    ctx.fillRect(-8, -6, 16, 14);
    ctx.fillStyle = '#0f172a'; ctx.font = '900 10px sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('01', 0, 1);
  }
  ctx.restore();
}
