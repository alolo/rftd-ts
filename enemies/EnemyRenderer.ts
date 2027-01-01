import * as Phaser from "phaser";
import type { EnemyStats } from "./EnemyTypes";
import type { GaitKind } from "./EnemyMotion";
import {
  FRAME_SIZE,
  MOBS_ATLAS_KEY,
  getMobFrame,
} from "./mobGenerator/MobTextures";
import { FX_ATLAS_KEY, HP_FONT_KEY } from "../fxAtlas";

export class EnemyRenderer {
  public sprite: Phaser.GameObjects.Sprite;
  public shadowImg: Phaser.GameObjects.Image | null = null;
  public hpBarBg: Phaser.GameObjects.Image;
  public hpBarFill: Phaser.GameObjects.Image;
  public hpText: Phaser.GameObjects.BitmapText;
  public container?: Phaser.GameObjects.Container;
  public readonly scale: number;
  public readonly topY: number;
  public readonly yShift: number;
  private readonly baseSpriteSize: number;
  private readonly baseScale: number;
  private readonly footDist: number;
  private readonly studioMobId: number;
  private readonly shadowScaleX: number;
  private readonly phaseLockedFrames: boolean;

  private scene: Phaser.Scene;
  private particleTime = 0;
  private currentTint: number | null = null;
  private lastFlipX: boolean | null = null;
  private lastPhaseFrame = -1;
  private currentSurgeX = 0;
  private currentSurgeY = 0;
  private rootSqueezeX = 1;
  private rootSqueezeY = 1;

  private baseKey: string;
  private currentDirection: "front" | "side" | "back" | null = null;

  // Ленивые спрайты статусов (создаются только при первом наложении статуса)
  private slowAuraImg: Phaser.GameObjects.Image | null = null;
  private poisonAuraImg: Phaser.GameObjects.Image | null = null;
  private burnAuraImg: Phaser.GameObjects.Image | null = null;
  private stunAuraImg: Phaser.GameObjects.Image | null = null;

  private poisonImgs: Phaser.GameObjects.Image[] | null = null;
  private burnImgs: Phaser.GameObjects.Image[] | null = null;
  private slowImgs: Phaser.GameObjects.Image[] | null = null;

  private stunOrbitImg: Phaser.GameObjects.Image | null = null;
  private stunStarImgs: Phaser.GameObjects.Image[] | null = null;
  private stunVisible = false;

  // Процедурные 3D-путы Мирового древа (чередование слоёв за/перед спрайтом моба)
  private rootActive = false;
  private rootElapsed = 0;
  private rootTotalMs = 0;
  private rootFlipX = false;
  private rootTilt = 0;
  private rootCoilCount = 2;
  private rootBaseScaleX = 1;
  private rootBaseScaleY = 1;
  private rootArcStepDy = 14;
  private rootBaseY = 0;
  private rootGroundImg: Phaser.GameObjects.Image | null = null;
  private rootBackImgs: Phaser.GameObjects.Image[] = [];
  private rootFrontImgs: Phaser.GameObjects.Image[] = [];
  private rootTipImg: Phaser.GameObjects.Image | null = null;
  private rootLeafImgs: Phaser.GameObjects.Image[] = [];
  private readonly ROOT_GROW_MS = 280;
  private readonly ROOT_CINCH_MS = 110;
  private readonly ROOT_FADE_MS = 200;

  constructor(
    scene: Phaser.Scene,
    stats: EnemyStats,
    cellSize: number,
    phaseLockedFrames = false,
    shadowScaleX = 1,
  ) {
    this.scene = scene;
    this.studioMobId = stats.studioMobId;
    this.phaseLockedFrames = phaseLockedFrames;
    this.shadowScaleX = shadowScaleX;
    this.baseKey = `mob_${stats.studioMobId}`;
    const sideKey = `${this.baseKey}_side`;
    const sideFrame = `${sideKey}_0`;
    const sideAnim = `${sideKey}_walk`;

    const atlasTex = scene.textures.get(MOBS_ATLAS_KEY);
    const hasFrame = atlasTex && atlasTex.has(sideFrame);

    if (!hasFrame) {
      console.error(`[EnemyRenderer] Missing frame: ${sideFrame}, using fallback`);
      this.baseKey = "__DEFAULT";
      this.scale = stats.radius ? stats.radius / 18 : 1;
      this.yShift = 0;
      this.topY = 0;
      this.baseSpriteSize = cellSize * 0.5;
      this.baseScale = 1;
      this.footDist = 16;
      this.sprite = scene.add.sprite(0, 0, "__DEFAULT");
      this.sprite.setTint(0xff0000);
      this.sprite.setDisplaySize(cellSize * 0.5, cellSize * 0.5);

      this.hpBarBg = scene.add
        .image(0, 0, FX_ATLAS_KEY, "white_px")
        .setOrigin(0, 0)
        .setTint(0x555555)
        .setAlpha(0.8);
      this.hpBarFill = scene.add
        .image(0, 0, FX_ATLAS_KEY, "white_px")
        .setOrigin(0, 0);

      this.hpText = scene.add
        .bitmapText(0, -20, HP_FONT_KEY, "", 11)
        .setOrigin(0.5);
      return;
    }

    const baseRadius = 18;
    const scale = stats.radius ? stats.radius / baseRadius : 1;
    const feetLocalY = 24;
    const yShift = -feetLocalY * (scale - 1);

    this.scale = scale;
    this.yShift = yShift;
    this.topY = yShift - (cellSize * scale) / 2;
    this.baseSpriteSize = cellSize * scale;
    this.baseScale = this.baseSpriteSize / FRAME_SIZE;
    this.footDist = 23 * scale;

    this.shadowImg = scene.add
      .image(0, yShift + this.footDist, FX_ATLAS_KEY, "mob_shadow")
      .setOrigin(0.5, 0.5);
    this.shadowImg.setDisplaySize(
      this.baseSpriteSize * 0.62 * shadowScaleX,
      this.baseSpriteSize * 0.22,
    );

    this.sprite = scene.add.sprite(0, yShift, MOBS_ATLAS_KEY, sideFrame);
    this.sprite.setDisplaySize(this.baseSpriteSize, this.baseSpriteSize);
    this.sprite.setOrigin(0.5, 0.5);

    this.currentDirection = "side";
    if (!phaseLockedFrames && scene.anims.exists(sideAnim)) {
      this.sprite.play(sideAnim);
    }

    this.hpBarBg = scene.add
      .image(0, yShift, FX_ATLAS_KEY, "white_px")
      .setOrigin(0, 0)
      .setTint(0x555555)
      .setAlpha(0.8);
    this.hpBarFill = scene.add
      .image(0, yShift, FX_ATLAS_KEY, "white_px")
      .setOrigin(0, 0);

    this.hpText = scene.add
      .bitmapText(0, this.topY - 20, HP_FONT_KEY, "", 11)
      .setOrigin(0.5);
  }

  public setDirection(
    direction: "front" | "side" | "back",
    flipX: boolean,
  ): void {
    if (this.currentDirection !== direction) {
      this.currentDirection = direction;
      this.lastPhaseFrame = -1;
      if (!this.phaseLockedFrames) {
        const animKey = `${this.baseKey}_${direction}_walk`;
        if (this.scene.anims.exists(animKey)) {
          this.sprite.play(animKey);
        }
      }
    }

    const flip = direction === "side" ? flipX : false;
    if (flip !== this.lastFlipX) {
      this.lastFlipX = flip;
      this.sprite.setFlipX(flip);
    }
  }

  /** Применяет физику веса (подъём над тенью, squash & stretch с опорой на стопы, крен и синхронизацию кадров). */
  public applyPhysics(
    z: number,
    squash: number,
    tilt: number,
    surgeX: number,
    surgeY: number,
    gaitPhase: number,
    speedRatio: number,
    gait: GaitKind,
  ): void {
    if (this.baseKey === "__DEFAULT") return;

    this.currentSurgeX = surgeX;
    this.currentSurgeY = surgeY;

    const clampedSq = squash < -0.28 ? -0.28 : squash > 0.28 ? 0.28 : squash;
    const ratioY = (1 + clampedSq) * this.rootSqueezeY;
    const ratioX = (1 / (1 + 0.72 * clampedSq)) * this.rootSqueezeX;

    this.sprite.setScale(this.baseScale * ratioX, this.baseScale * ratioY);
    this.sprite.setPosition(
      surgeX,
      surgeY + this.yShift - z + this.footDist * (1 - ratioY),
    );
    this.sprite.setRotation(tilt);

    if (this.shadowImg) {
      const airFactor = 1 / (1 + Math.max(0, z) * 0.048);
      const impactSpread = z < 1 && clampedSq < 0 ? 1 - clampedSq * 0.45 : 1;
      this.shadowImg.setPosition(surgeX, surgeY + this.yShift + this.footDist);
      this.shadowImg.setDisplaySize(
        this.baseSpriteSize * 0.62 * this.shadowScaleX * airFactor * impactSpread,
        this.baseSpriteSize * 0.22 * airFactor * impactSpread,
      );
      this.shadowImg.setAlpha(0.35 + 0.55 * airFactor);
    }

    if (this.phaseLockedFrames && gait === "hopper") {
      const dir = this.currentDirection || "side";
      const frameIdx =
        gaitPhase < 0.28 ? 0 : gaitPhase < 0.42 ? 1 : gaitPhase < 0.76 ? 2 : 3;
      if (frameIdx !== this.lastPhaseFrame) {
        this.lastPhaseFrame = frameIdx;
        const texFrame = getMobFrame(this.studioMobId, dir, frameIdx);
        if (texFrame) {
          this.sprite.setFrame(texFrame, false, false);
        }
      }
    } else if (this.sprite.anims) {
      const targetTs =
        speedRatio <= 0.02
          ? 0.2
          : Math.max(0.35, Math.min(2.0, speedRatio));
      if (Math.abs(this.sprite.anims.timeScale - targetTs) > 0.05) {
        this.sprite.anims.timeScale = targetTs;
      }
    }
  }

  private addAuraSprite(frame: string, y: number): Phaser.GameObjects.Image {
    const img = this.scene.add
      .image(0, y, FX_ATLAS_KEY, frame)
      .setVisible(false);
    if (this.container) {
      this.container.addAt(img, 0);
    }
    return img;
  }

  private addOverlaySprites(
    frame: string,
    count: number,
  ): Phaser.GameObjects.Image[] {
    const arr: Phaser.GameObjects.Image[] = [];
    for (let i = 0; i < count; i++) {
      const img = this.scene.add
        .image(0, 0, FX_ATLAS_KEY, frame)
        .setVisible(false);
      if (this.container) {
        this.container.add(img);
      }
      arr.push(img);
    }
    return arr;
  }

  public updateStatusEffects(
    delta: number,
    cellSize: number,
    status: { slow: boolean; poison: boolean; burn: boolean; stun: boolean },
  ) {
    const tinted = status.slow || status.poison || status.burn;
    const any = tinted || status.stun;

    // 1. Tint спрайта
    if (tinted) {
      let r = 0;
      let g = 0;
      let b = 0;
      let n = 0;
      if (status.slow) {
        r += 0x44;
        g += 0xaa;
        b += 0xff;
        n++;
      }
      if (status.poison) {
        r += 0x44;
        g += 0xff;
        b += 0x44;
        n++;
      }
      if (status.burn) {
        r += 0xff;
        g += 0x77;
        b += 0x22;
        n++;
      }
      const tint = (((r / n) | 0) << 16) | (((g / n) | 0) << 8) | ((b / n) | 0);

      if (tint !== this.currentTint) {
        this.sprite.setTint(tint);
        this.currentTint = tint;
      }
    } else if (this.currentTint !== null) {
      this.sprite.clearTint();
      this.currentTint = null;
    }

    if (!any) {
      if (this.slowAuraImg?.visible) this.slowAuraImg.setVisible(false);
      if (this.poisonAuraImg?.visible) this.poisonAuraImg.setVisible(false);
      if (this.burnAuraImg?.visible) this.burnAuraImg.setVisible(false);
      if (this.stunAuraImg?.visible) this.stunAuraImg.setVisible(false);
      if (this.poisonImgs) {
        for (let i = 0; i < this.poisonImgs.length; i++) {
          if (this.poisonImgs[i].visible) this.poisonImgs[i].setVisible(false);
        }
      }
      if (this.burnImgs) {
        for (let i = 0; i < this.burnImgs.length; i++) {
          if (this.burnImgs[i].visible) this.burnImgs[i].setVisible(false);
        }
      }
      if (this.slowImgs) {
        for (let i = 0; i < this.slowImgs.length; i++) {
          if (this.slowImgs[i].visible) this.slowImgs[i].setVisible(false);
        }
      }
      if (this.stunVisible) {
        this.stunVisible = false;
        this.stunOrbitImg?.setVisible(false);
        if (this.stunStarImgs) {
          for (let i = 0; i < this.stunStarImgs.length; i++) {
            this.stunStarImgs[i].setVisible(false);
          }
        }
      }
      return;
    }

    this.particleTime += delta;
    const t = this.particleTime * 0.001;
    const pulse = 0.6 + Math.sin(this.particleTime * 0.008) * 0.4;
    const spriteBaseY = this.sprite.y;
    const spriteHalfH = (cellSize * this.scale) / 2;
    const feetY = this.currentSurgeY + this.yShift + this.footDist - 2;
    const bodyX = this.sprite.x;
    const bodyY = spriteBaseY;

    // 2. Ауры под мобом (простые спрайты без перерисовки Graphics)
    if (status.slow) {
      if (!this.slowAuraImg) {
        this.slowAuraImg = this.addAuraSprite("aura_slow", feetY);
      }
      this.slowAuraImg
        .setVisible(true)
        .setPosition(this.currentSurgeX, feetY)
        .setAlpha(0.75 + pulse * 0.25)
        .setScale(1.0 + pulse * 0.12);
    } else if (this.slowAuraImg?.visible) {
      this.slowAuraImg.setVisible(false);
    }

    if (status.poison) {
      if (!this.poisonAuraImg) {
        this.poisonAuraImg = this.addAuraSprite("aura_poison", feetY);
      }
      this.poisonAuraImg
        .setVisible(true)
        .setPosition(this.currentSurgeX, feetY)
        .setAlpha(0.72 + pulse * 0.26)
        .setScale(0.98 + pulse * 0.1);
    } else if (this.poisonAuraImg?.visible) {
      this.poisonAuraImg.setVisible(false);
    }

    if (status.burn) {
      if (!this.burnAuraImg) {
        this.burnAuraImg = this.addAuraSprite("aura_burn", feetY);
      }
      this.burnAuraImg
        .setVisible(true)
        .setPosition(this.currentSurgeX, feetY)
        .setAlpha(0.78 + pulse * 0.22)
        .setScale(1.0 + pulse * 0.12);
    } else if (this.burnAuraImg?.visible) {
      this.burnAuraImg.setVisible(false);
    }

    if (status.stun) {
      if (!this.stunAuraImg) {
        this.stunAuraImg = this.addAuraSprite("aura_stun", feetY);
      }
      this.stunAuraImg
        .setVisible(true)
        .setPosition(this.currentSurgeX, feetY)
        .setAlpha(0.8 + pulse * 0.2)
        .setScale(1.02 + pulse * 0.1);
    } else if (this.stunAuraImg?.visible) {
      this.stunAuraImg.setVisible(false);
    }

    // 3. Частицы статусов (4 крупных выраженных спрайта на активный статус)
    const PARTICLE_COUNT = 4;

    if (status.poison) {
      if (!this.poisonImgs) {
        this.poisonImgs = this.addOverlaySprites("fx_bubble", PARTICLE_COUNT);
      }
      for (let i = 0; i < PARTICLE_COUNT; i++) {
        const phase = (t * 0.85 + i / PARTICLE_COUNT) % 1;
        const px = bodyX + (i - 1.5) * 9 + Math.sin(t * 4.5 + i * 1.7) * 4;
        const py = bodyY + 4 - phase * 36;
        const sc = 0.85 + (1 - phase) * 0.45;
        this.poisonImgs[i]
          .setVisible(true)
          .setPosition(px, py)
          .setAlpha(1 - phase * 0.85)
          .setScale(sc);
      }
    } else if (this.poisonImgs) {
      for (let i = 0; i < PARTICLE_COUNT; i++) {
        if (this.poisonImgs[i].visible) this.poisonImgs[i].setVisible(false);
      }
    }

    if (status.burn) {
      if (!this.burnImgs) {
        this.burnImgs = this.addOverlaySprites("fx_flame", PARTICLE_COUNT);
      }
      for (let i = 0; i < PARTICLE_COUNT; i++) {
        const phase = (t * 1.4 + i / PARTICLE_COUNT) % 1;
        const wobble = Math.sin(t * 10 + i * 2.3) * 4;
        const px = bodyX + (i - 1.5) * 9 + wobble;
        const py = bodyY + 2 - phase * 40;
        const sc = 0.95 + Math.sin(t * 12 + i) * 0.2;
        this.burnImgs[i]
          .setVisible(true)
          .setPosition(px, py)
          .setAlpha(1 - phase * 0.85)
          .setScale(sc);
      }
    } else if (this.burnImgs) {
      for (let i = 0; i < PARTICLE_COUNT; i++) {
        if (this.burnImgs[i].visible) this.burnImgs[i].setVisible(false);
      }
    }

    if (status.slow) {
      if (!this.slowImgs) {
        this.slowImgs = this.addOverlaySprites("fx_snowflake", PARTICLE_COUNT);
      }
      for (let i = 0; i < PARTICLE_COUNT; i++) {
        const phase = (t * 0.95 + i / PARTICLE_COUNT) % 1;
        const angle = t * 3.2 + (i / PARTICLE_COUNT) * Math.PI * 2;
        const radius = 17 + Math.sin(phase * Math.PI) * 6;
        const px = bodyX + Math.cos(angle) * radius;
        const py = bodyY + Math.sin(phase * Math.PI * 2) * 9 - 5;
        const alpha = 0.65 + Math.sin(phase * Math.PI) * 0.35;
        const sc = 0.85 + (1 - Math.abs(phase - 0.5) * 2) * 0.28;
        this.slowImgs[i]
          .setVisible(true)
          .setPosition(px, py)
          .setAlpha(alpha)
          .setRotation(t * 2.4 + i)
          .setScale(sc);
      }
    } else if (this.slowImgs) {
      for (let i = 0; i < PARTICLE_COUNT; i++) {
        if (this.slowImgs[i].visible) this.slowImgs[i].setVisible(false);
      }
    }

    // 4. Оглушение: орбита и 3 звёздочки
    const stunY = bodyY - spriteHalfH - 12;
    if (status.stun) {
      if (!this.stunOrbitImg) {
        this.stunOrbitImg = this.scene.add
          .image(0, stunY, FX_ATLAS_KEY, "fx_stun_orbit")
          .setVisible(false);
        this.stunStarImgs = [0, 1, 2].map(() =>
          this.scene.add
            .image(0, stunY, FX_ATLAS_KEY, "fx_star")
            .setVisible(false),
        );
        if (this.container) {
          this.container.add([this.stunOrbitImg, ...this.stunStarImgs]);
        }
      }
      if (!this.stunVisible) {
        this.stunVisible = true;
        this.stunOrbitImg.setVisible(true);
        for (const s of this.stunStarImgs!) s.setVisible(true);
      }
      const glow = 0.7 + Math.sin(t * 6) * 0.3;
      this.stunOrbitImg.setPosition(bodyX, stunY).setAlpha(0.7 + glow * 0.3).setScale(1.08);

      for (let i = 0; i < 3; i++) {
        const a = t * 4.5 + (i / 3) * Math.PI * 2;
        const sx = bodyX + Math.cos(a) * 16;
        const sy = stunY + Math.sin(a) * 5;
        const depthScale = 0.85 + 0.32 * Math.sin(a);
        this.stunStarImgs![i]
          .setPosition(sx, sy)
          .setScale(depthScale)
          .setRotation(t * 4.5 + i * 1.4);
      }
    } else if (this.stunVisible) {
      this.stunVisible = false;
      this.stunOrbitImg?.setVisible(false);
      if (this.stunStarImgs) {
        for (const s of this.stunStarImgs) s.setVisible(false);
      }
    }
  }

  /** Запускает или продлевает процедурные 3D-путы вокруг тела моба. */
  public startRootEntangle(durationMs: number) {
    if (!this.container) return;

    if (!this.rootGroundImg) {
      let backIdx = this.container.getIndex(this.sprite);
      if (backIdx < 0) backIdx = 0;

      this.rootGroundImg = this.scene.add
        .image(0, 0, FX_ATLAS_KEY, "root_ground")
        .setVisible(false);
      this.container.addAt(this.rootGroundImg, backIdx++);

      for (let i = 0; i < 3; i++) {
        const back = this.scene.add
          .image(0, 0, FX_ATLAS_KEY, `root_arc_back_${i % 2}`)
          .setVisible(false);
        this.container.addAt(back, backIdx++);
        this.rootBackImgs.push(back);
      }

      let frontIdx = this.container.getIndex(this.sprite) + 1;
      for (let i = 0; i < 3; i++) {
        const front = this.scene.add
          .image(0, 0, FX_ATLAS_KEY, `root_arc_front_${i % 2}`)
          .setVisible(false);
        this.container.addAt(front, frontIdx++);
        this.rootFrontImgs.push(front);
      }

      this.rootTipImg = this.scene.add
        .image(0, 0, FX_ATLAS_KEY, "root_tip")
        .setVisible(false);
      this.container.addAt(this.rootTipImg, frontIdx++);

      for (let i = 0; i < 3; i++) {
        const leaf = this.scene.add
          .image(0, 0, FX_ATLAS_KEY, `root_leaf_${i % 2}`)
          .setVisible(false);
        this.container.addAt(leaf, frontIdx++);
        this.rootLeafImgs.push(leaf);
      }
    }

    const dur = Math.max(550, durationMs);
    if (this.rootActive) {
      this.rootTotalMs = Math.max(this.rootTotalMs, this.rootElapsed + dur);
      if (this.rootElapsed > this.ROOT_GROW_MS + this.ROOT_CINCH_MS) {
        this.rootElapsed = this.ROOT_GROW_MS;
      }
      return;
    }

    this.rootActive = true;
    this.rootElapsed = 0;
    this.rootTotalMs = dur;
    this.rootFlipX = Math.random() < 0.5;
    this.rootTilt = (Math.random() - 0.5) * 0.14;
    this.rootCoilCount = this.scale >= 1.25 ? 3 : 2;
    this.rootBaseScaleX = Math.max(0.56, this.scale * 0.54);
    this.rootBaseScaleY = Math.max(0.58, this.scale * 0.58);
    this.rootArcStepDy = 14 * this.rootBaseScaleY;
    this.rootBaseY = this.yShift + this.baseSpriteSize * 0.24;

    const tints = [0xffffff, 0xf2dfc8, 0xe4f0d8];
    const tint = tints[(Math.random() * tints.length) | 0];
    this.rootGroundImg.setTint(tint).setFlipX(this.rootFlipX);
    for (let i = 0; i < 3; i++) {
      this.rootBackImgs[i].setTint(tint).setFlipX(this.rootFlipX).setVisible(false);
      this.rootFrontImgs[i].setTint(tint).setFlipX(this.rootFlipX).setVisible(false);
      this.rootLeafImgs[i].setVisible(false);
    }
    this.rootTipImg?.setVisible(false);
  }

  public updateRootEntangle(
    delta: number,
    stunRemaining: number,
    isStunned: boolean,
  ) {
    if (!this.rootActive) return;

    this.rootElapsed += delta;
    if (!isStunned || stunRemaining <= 0) {
      this.rootActive = false;
      this.rootGroundImg?.setVisible(false);
      this.rootTipImg?.setVisible(false);
      for (let i = 0; i < 3; i++) {
        this.rootBackImgs[i]?.setCrop().setVisible(false);
        this.rootFrontImgs[i]?.setCrop().setVisible(false);
        this.rootLeafImgs[i]?.setVisible(false);
      }
      this.rootSqueezeX = 1;
      this.rootSqueezeY = 1;
      return;
    }

    const e = this.rootElapsed;
    const growEnd = this.ROOT_GROW_MS;
    const cinchEnd = growEnd + this.ROOT_CINCH_MS;

    // Фаза исчезновения жёстко привязана к фактическому остатку оглушения (scaledDelta)
    let fadeAlpha = 1;
    let fadeDrop = 0;
    const isFading = stunRemaining < this.ROOT_FADE_MS;
    if (isFading) {
      const fp = Math.min(1, 1 - stunRemaining / this.ROOT_FADE_MS);
      fadeAlpha = 1 - fp;
      fadeDrop = fp * 8;
    }

    // 1. Земляные корни у ног моба
    const gProg = Math.min(1, e / 85);
    const gEase = 1 + 2.2 * Math.pow(gProg - 1, 3) + 1.2 * Math.pow(gProg - 1, 2);
    const feetY = this.yShift + this.baseSpriteSize * 0.42;
    this.rootGroundImg
      ?.setVisible(true)
      .setPosition(0, feetY + fadeDrop * 0.5)
      .setScale(
        this.rootBaseScaleX * (0.35 + 0.65 * gEase),
        this.rootBaseScaleY * (0.3 + 0.65 * gEase),
      )
      .setAlpha(fadeAlpha * 0.95);

    // 2. Ширина обхвата (свободнее при оплетении, затем упругий зажим) + микро-сквош моба
    let coilWidthMult = 1.16;
    let squeezeX = 1;
    let squeezeY = 1;
    if (e >= growEnd && e < cinchEnd) {
      const cp = (e - growEnd) / this.ROOT_CINCH_MS;
      const cinchEase = 1 - Math.pow(1 - cp, 2);
      coilWidthMult = 1.16 - 0.24 * cinchEase;
      const impulse = Math.sin(cp * Math.PI);
      squeezeX = 0.95 - 0.06 * impulse;
      squeezeY = 1.02 + 0.04 * impulse;
    } else if (e >= cinchEnd) {
      const breath = Math.sin((e - cinchEnd) * 0.004) * 0.015;
      coilWidthMult = 0.94 + breath;
      if (isFading) {
        const restore = 1 - fadeAlpha;
        squeezeX = 0.95 + 0.05 * restore;
        squeezeY = 1.02 - 0.02 * restore;
      } else {
        squeezeX = 0.95;
        squeezeY = 1.02;
      }
    }
    this.rootSqueezeX = squeezeX;
    this.rootSqueezeY = squeezeY;

    const sx = this.rootBaseScaleX * coilWidthMult;
    const sy = this.rootBaseScaleY * (isFading ? 1 - (1 - fadeAlpha) * 0.45 : 1);
    const totalSegs = this.rootCoilCount * 2;
    const flipSign = this.rootFlipX ? -1 : 1;

    let activeTipSeg = -1;
    let activeTipU = 0;

    // 3. Чередующиеся передние и задние полудуги, раскрываемые по UV-кропу
    for (let c = 0; c < this.rootCoilCount; c++) {
      const frontY = this.rootBaseY - c * 2 * this.rootArcStepDy + fadeDrop * 0.35;
      const backY = frontY - this.rootArcStepDy;

      // Передний виток
      const fSeg = c * 2;
      const fu = Math.max(0, Math.min(1, (e / growEnd) * totalSegs - fSeg));
      const fImg = this.rootFrontImgs[c];
      if (fu > 0) {
        fImg.setVisible(true).setPosition(0, frontY).setScale(sx, sy).setRotation(this.rootTilt).setAlpha(fadeAlpha);
        if (fu < 1) {
          const revealW = Math.max(2, Math.round(16 + 96 * ((1 - Math.cos(Math.PI * fu)) * 0.5) + 16 * fu));
          fImg.setCrop(0, 0, Math.min(128, revealW), 64);
          activeTipSeg = fSeg;
          activeTipU = fu;
        } else {
          fImg.setCrop();
        }
      } else {
        fImg.setVisible(false);
      }

      // Задний виток (за спиной моба)
      const bSeg = c * 2 + 1;
      const bu = Math.max(0, Math.min(1, (e / growEnd) * totalSegs - bSeg));
      const bImg = this.rootBackImgs[c];
      if (bu > 0) {
        bImg.setVisible(true).setPosition(0, backY).setScale(sx, sy).setRotation(this.rootTilt).setAlpha(fadeAlpha);
        if (bu < 1) {
          const revealW = Math.max(2, Math.round(16 + 96 * ((1 - Math.cos(Math.PI * bu)) * 0.5) + 16 * bu));
          const w = Math.min(128, revealW);
          bImg.setCrop(128 - w, 0, w, 64);
          activeTipSeg = bSeg;
          activeTipU = bu;
        } else {
          bImg.setCrop();
        }
      } else {
        bImg.setVisible(false);
      }
    }

    // 4. Живой бегущий кончик лозы на активном витке
    if (this.rootTipImg) {
      if (activeTipSeg >= 0 && e < growEnd) {
        const isFront = activeTipSeg % 2 === 0;
        const coilIdx = Math.floor(activeTipSeg / 2);
        const arcCenterY =
          this.rootBaseY - coilIdx * 2 * this.rootArcStepDy - (isFront ? 0 : this.rootArcStepDy);
        const a = 48 * sx;
        const b = (isFront ? 13 : 11) * sy;
        const dy = 14 * sy;
        const t = activeTipU;
        const lx = (isFront ? -a * Math.cos(Math.PI * t) : a * Math.cos(Math.PI * t)) * flipSign;
        const ly = (isFront ? b * Math.sin(Math.PI * t) : -b * Math.sin(Math.PI * t)) + dy * (0.5 - t);
        const cosT = Math.cos(this.rootTilt);
        const sinT = Math.sin(this.rootTilt);
        const rx = lx * cosT - ly * sinT;
        const ry = arcCenterY + lx * sinT + ly * cosT;

        const dxdt = (isFront ? a * Math.PI * Math.sin(Math.PI * t) : -a * Math.PI * Math.sin(Math.PI * t)) * flipSign;
        const dydt = (isFront ? b * Math.PI * Math.cos(Math.PI * t) : -b * Math.PI * Math.cos(Math.PI * t)) - dy;
        this.rootTipImg
          .setVisible(true)
          .setPosition(rx, ry)
          .setRotation(Math.atan2(dydt, dxdt) + this.rootTilt)
          .setScale(Math.max(0.75, sx * 1.05))
          .setAlpha(fadeAlpha);
      } else {
        this.rootTipImg.setVisible(false);
      }
    }

    // 5. Светящиеся листья на передних дугах после замыкания
    const leafTriggerMs = growEnd * 0.6;
    if (e >= leafTriggerMs) {
      const lp = Math.min(1, (e - leafTriggerMs) / 140);
      const lEase = 1 + 2.4 * Math.pow(lp - 1, 3) + 1.4 * Math.pow(lp - 1, 2);
      const leafSpecs = [
        { coil: 0, u: 0.3, rot: -0.35 },
        { coil: 0, u: 0.72, rot: 0.4 },
        { coil: Math.min(1, this.rootCoilCount - 1), u: 0.5, rot: -0.15 },
      ];
      for (let i = 0; i < this.rootLeafImgs.length; i++) {
        const sp = leafSpecs[i];
        const a = 48 * sx;
        const b = 13 * sy;
        const dy = 14 * sy;
        const arcCenterY = this.rootBaseY - sp.coil * 2 * this.rootArcStepDy;
        const lx = -a * Math.cos(Math.PI * sp.u) * flipSign;
        const ly = b * Math.sin(Math.PI * sp.u) + dy * (0.5 - sp.u) + fadeDrop * 1.25;
        const sway = Math.sin(e * 0.005 + i * 2.1) * 0.09;
        this.rootLeafImgs[i]
          .setVisible(true)
          .setPosition(lx, arcCenterY + ly)
          .setRotation(sp.rot * flipSign + sway)
          .setScale(Math.max(0.75, sx * 1.15) * lEase)
          .setAlpha(fadeAlpha);
      }
    }
  }
}
