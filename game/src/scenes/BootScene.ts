import Phaser from 'phaser';

export default class BootScene extends Phaser.Scene {
  constructor() {
    super('Boot');
  }

  preload() {
    // ── Backgrounds (space_background_pack/Blue Version/layered/) ──────────
    this.load.image('bg-back', 'assets/bg/blue-back.png');
    this.load.image('bg-stars', 'assets/bg/blue-stars.png');
    this.load.image('planet-big', 'assets/bg/prop-planet-big.png');
    this.load.image('planet-small', 'assets/bg/prop-planet-small.png');

    // ── Player ship (spritesheets/red/ship-01.png — 240×48, 5 frames) ──────
    this.load.spritesheet('ship', 'assets/ship/ship-idle.png', { frameWidth: 48, frameHeight: 48 });
    // Thrust (spritesheets/thrust/ship-01.png — 32×10, 2 frames of 16×10)
    this.load.spritesheet('thrust', 'assets/ship/thrust.png', { frameWidth: 16, frameHeight: 10 });

    // ── Enemies ─────────────────────────────────────────────────────────────
    // top-down-shooter-enemies spritesheets (240×48, 4–5 frames of 48×48)
    this.load.spritesheet('enemy-01', 'assets/enemy/enemy-01.png', { frameWidth: 48, frameHeight: 48 });
    this.load.spritesheet('enemy-02', 'assets/enemy/enemy-02.png', { frameWidth: 48, frameHeight: 48 });
    this.load.spritesheet('enemy-03', 'assets/enemy/enemy-03.png', { frameWidth: 48, frameHeight: 48 });
    // alien-flying-enemy/spritesheet.png — 664×64, 8 frames of 83×64
    this.load.spritesheet('alien-flying', 'assets/enemy/alien-flying.png', { frameWidth: 83, frameHeight: 64 });

    // ── Asteroids (asteroid-fighter Pack/PNG/asteroids/) ────────────────────
    for (let i = 1; i <= 5; i++) {
      this.load.image(`asteroid-${i}`, `assets/obstacles/asteroid-${i}.png`);
    }

    // ── FX ──────────────────────────────────────────────────────────────────
    // EnemyDeath/spritesheet.png — 384×48, 8 frames of 48×48
    this.load.spritesheet('enemy-death', 'assets/fx/enemy-death.png', { frameWidth: 48, frameHeight: 48 });
    // top-down-shooter-enemies/spritesheets/enemy-explosion.png — 560×80, 7 frames of 80×80
    this.load.spritesheet('enemy-explosion', 'assets/enemy/enemy-explosion.png', { frameWidth: 80, frameHeight: 80 });
    // Explosions pack/explosion-1-a/spritesheet.png — 256×32, 8 frames of 32×32
    this.load.spritesheet('explosion-a', 'assets/fx/explosion.png', { frameWidth: 32, frameHeight: 32 });
    // Explosions pack/explosion-1-b/spritesheet.png — 512×64, 8 frames of 64×64
    this.load.spritesheet('explosion-b', 'assets/fx/explosion-b.png', { frameWidth: 64, frameHeight: 64 });
    // Explosions pack/explosion-1-c/spritesheet.png — 1280×80, 10 frames of 128×80
    this.load.spritesheet('explosion-c', 'assets/fx/explosion-c.png', { frameWidth: 128, frameHeight: 80 });
    // Warped shooting fx/Bolt/spritesheet.png — 192×32, 4 frames of 48×32
    this.load.spritesheet('bolt', 'assets/fx/bolt.png', { frameWidth: 48, frameHeight: 32 });
  }

  create() {
    // ── Player ──────────────────────────────────────────────────────────────
    this.anims.create({
      key: 'ship-idle',
      frames: this.anims.generateFrameNumbers('ship', { start: 0, end: 4 }),
      frameRate: 8, repeat: -1,
    });
    this.anims.create({
      key: 'thrust-anim',
      frames: this.anims.generateFrameNumbers('thrust', { start: 0, end: 1 }),
      frameRate: 12, repeat: -1,
    });

    // ── Enemies ─────────────────────────────────────────────────────────────
    this.anims.create({
      key: 'enemy-01-idle',
      frames: this.anims.generateFrameNumbers('enemy-01', { start: 0, end: 4 }),
      frameRate: 8, repeat: -1,
    });
    this.anims.create({
      key: 'enemy-02-idle',
      frames: this.anims.generateFrameNumbers('enemy-02', { start: 0, end: 3 }),
      frameRate: 8, repeat: -1,
    });
    this.anims.create({
      key: 'enemy-03-idle',
      frames: this.anims.generateFrameNumbers('enemy-03', { start: 0, end: 3 }),
      frameRate: 8, repeat: -1,
    });
    this.anims.create({
      key: 'alien-idle',
      frames: this.anims.generateFrameNumbers('alien-flying', { start: 0, end: 7 }),
      frameRate: 10, repeat: -1,
    });

    // ── FX ──────────────────────────────────────────────────────────────────
    this.anims.create({
      key: 'enemy-death-anim',
      frames: this.anims.generateFrameNumbers('enemy-death', { start: 0, end: 7 }),
      frameRate: 15, repeat: 0,
    });
    this.anims.create({
      key: 'enemy-explosion-anim',
      frames: this.anims.generateFrameNumbers('enemy-explosion', { start: 0, end: 6 }),
      frameRate: 15, repeat: 0,
    });
    this.anims.create({
      key: 'explosion-a-anim',
      frames: this.anims.generateFrameNumbers('explosion-a', { start: 0, end: 7 }),
      frameRate: 15, repeat: 0,
    });
    this.anims.create({
      key: 'explosion-b-anim',
      frames: this.anims.generateFrameNumbers('explosion-b', { start: 0, end: 7 }),
      frameRate: 15, repeat: 0,
    });
    this.anims.create({
      key: 'explosion-c-anim',
      frames: this.anims.generateFrameNumbers('explosion-c', { start: 0, end: 9 }),
      frameRate: 15, repeat: 0,
    });
    this.anims.create({
      key: 'bolt-anim',
      frames: this.anims.generateFrameNumbers('bolt', { start: 0, end: 3 }),
      frameRate: 12, repeat: -1,
    });

    this.scene.start('Start');
  }
}
