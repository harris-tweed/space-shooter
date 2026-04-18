import Phaser from 'phaser';

const GAME_W = 272;
const GAME_H = 480;
const PLAYER_SPEED_BASE = 150;
const BULLET_SPEED = 450;
const FIRE_RATE_MS = 250;

type EnemyType = 'e1' | 'e2' | 'e3' | 'alien';
interface WaveEntry { type: EnemyType; x: number; yStart: number; vx?: number; }

// ── Wave formations ─────────────────────────────────────────────────────────
function buildWave(num: number): WaveEntry[] {
  const p = (num - 1) % 6;
  const xs5 = [45, 90, 136, 182, 227];
  const xs3 = [68, 136, 204];
  switch (p) {
    case 0: // straight row — enemy-01 (straight down)
      return xs5.map(x => ({ type: 'e1', x, yStart: -40 }));
    case 1: // V-shape — enemy-02 (sine-wave horizontal)
      return [
        { type: 'e2', x: 136, yStart: -30 },
        { type: 'e2', x: 100, yStart: -10 },
        { type: 'e2', x: 172, yStart: -10 },
        { type: 'e2', x:  60, yStart:  10 },
        { type: 'e2', x: 212, yStart:  10 },
      ];
    case 2: // left side-sweep — enemy-03 (fast diagonal)
      return [0, 1, 2, 3].map(i => ({ type: 'e3', x: -48, yStart: 60 + i * 65, vx: 88 }));
    case 3: // right side-sweep — enemy-03
      return [0, 1, 2, 3].map(i => ({ type: 'e3', x: GAME_W + 48, yStart: 60 + i * 65, vx: -88 }));
    case 4: // 3×2 grid — enemy-01
      return [
        ...xs3.map(x => ({ type: 'e1' as EnemyType, x, yStart: -70 })),
        ...xs3.map(x => ({ type: 'e1' as EnemyType, x, yStart: -20 })),
      ];
    case 5: // elite — 2 aliens + 3 enemy-02
      return [
        { type: 'alien', x:  80, yStart: -60 },
        { type: 'alien', x: 192, yStart: -60 },
        { type: 'e2',    x: 136, yStart: -40 },
        { type: 'e2',    x:  45, yStart: -15 },
        { type: 'e2',    x: 227, yStart: -15 },
      ];
    default: return [];
  }
}

// ── One-shot FX helper ──────────────────────────────────────────────────────
function playFx(
  scene: Phaser.Scene, x: number, y: number,
  texKey: string, animKey: string, scale = 1, depth = 8,
) {
  const fx = scene.add.sprite(x, y, texKey).setScale(scale).setDepth(depth);
  fx.anims.play(animKey);
  fx.once(Phaser.Animations.Events.ANIMATION_COMPLETE, () => fx.destroy());
}

// ──────────────────────────────────────────────────────────────────────────
export default class GameScene extends Phaser.Scene {
  private player!: Phaser.Physics.Arcade.Sprite;
  private thrust!: Phaser.GameObjects.Sprite;
  private bullets!: Phaser.Physics.Arcade.Group;
  private enemies!: Phaser.Physics.Arcade.Group;
  private powerUps!: Phaser.Physics.Arcade.Group;
  private asteroids!: Phaser.Physics.Arcade.Group;
  private bgBack!: Phaser.GameObjects.TileSprite;
  private bgStars!: Phaser.GameObjects.TileSprite;

  private cursors!: Phaser.Types.Input.Keyboard.CursorKeys;
  private wasd!: Record<string, Phaser.Input.Keyboard.Key>;
  private fireKey!: Phaser.Input.Keyboard.Key;

  private scoreText!: Phaser.GameObjects.Text;
  private livesText!: Phaser.GameObjects.Text;
  private powerUpText!: Phaser.GameObjects.Text;

  private score = 0;
  private lives = 3;
  private lastFired = 0;
  private waveCount = 0;
  private playerInvincible = false;
  private gameOver = false;

  private hasShield = false;
  private hasDoubleShot = false;
  private speedBoost = false;
  private doubleShotTimer?: Phaser.Time.TimerEvent;
  private speedTimer?: Phaser.Time.TimerEvent;

  constructor() { super('Game'); }

  // ──────────────────────────────────────────────────────────────────────
  create() {
    // Reset all state on (re)start
    this.score = 0; this.lives = 3; this.lastFired = 0; this.waveCount = 0;
    this.playerInvincible = false; this.gameOver = false;
    this.hasShield = false; this.hasDoubleShot = false; this.speedBoost = false;
    this.doubleShotTimer = undefined; this.speedTimer = undefined;

    this.createBackground();
    this.createTextures();
    this.createPlayer();
    this.createGroups();
    this.createInput();
    this.createHud();
    this.setupCollisions();

    this.spawnWave();
    this.time.addEvent({ delay: 4500, callback: this.spawnWave,    callbackScope: this, loop: true });
    this.time.addEvent({ delay: 5500, callback: this.spawnAsteroid, callbackScope: this, loop: true });
  }

  // ──────────────────────────────────────────────────────────────────────
  update(time: number) {
    if (this.gameOver) return;
    this.bgBack.tilePositionY  -= 0.25;
    this.bgStars.tilePositionY -= 0.65;
    this.updatePlayerMovement();
    this.updateEnemyBehaviors(time);
    this.handleFiring(time);
    this.cleanupOffscreen();
  }

  // ── Scene construction ─────────────────────────────────────────────────
  private createBackground() {
    // space_background_pack/Blue Version/layered/
    this.bgBack  = this.add.tileSprite(0, 0, GAME_W, GAME_H, 'bg-back').setOrigin(0, 0).setDepth(0);
    this.bgStars = this.add.tileSprite(0, 0, GAME_W, GAME_H, 'bg-stars').setOrigin(0, 0).setDepth(1);
    this.add.image(GAME_W * 0.78, GAME_H * 0.18, 'planet-big').setAlpha(0.8).setDepth(2);
    this.add.image(GAME_W * 0.16, GAME_H * 0.62, 'planet-small').setAlpha(0.65).setDepth(2);
  }

  private createTextures() {
    // Slim fallback bullet rect (used as physics body for bolt)
    const g = this.add.graphics();
    g.fillStyle(0xffee22);
    g.fillRect(0, 0, 4, 12);
    g.generateTexture('bullet-rect', 4, 12);
    g.destroy();

    // Power-up gems (procedural diamond shapes — 16×16)
    // The gems spritesheet (Legacy Collection/Assets/Misc/gems/spritesheets/gems-spritesheet.png)
    // will be used in a future pass once its frame layout is confirmed.
    const gemColors: [string, number][] = [
      ['gem-shield', 0x44aaff],  // blue   → absorb one hit
      ['gem-double', 0x44ff88],  // green  → 2× shot for 12s
      ['gem-speed',  0xff8844],  // orange → speed boost for 8s
    ];
    for (const [key, color] of gemColors) {
      const gg = this.add.graphics();
      gg.fillStyle(color, 1);
      gg.fillPoints([{ x: 8, y: 0 }, { x: 16, y: 8 }, { x: 8, y: 16 }, { x: 0, y: 8 }], true);
      gg.fillStyle(0xffffff, 0.35);
      gg.fillPoints([{ x: 8, y: 0 }, { x: 13, y: 5 }, { x: 8, y: 3 }], true);
      gg.generateTexture(key, 16, 16);
      gg.destroy();
    }
  }

  private createPlayer() {
    // top-down-shooter-ship, red variant — spritesheets/red/ship-01.png (5 frames, 48×48)
    this.player = this.physics.add.sprite(GAME_W / 2, GAME_H - 60, 'ship');
    this.player.setCollideWorldBounds(true).setDepth(6);
    this.player.anims.play('ship-idle');

    // thrust flame — spritesheets/thrust/ship-01.png (2 frames, 16×10)
    this.thrust = this.add.sprite(this.player.x, this.player.y + 28, 'thrust');
    this.thrust.setDepth(5).setVisible(false);
    this.thrust.anims.play('thrust-anim');
  }

  private createGroups() {
    this.bullets  = this.physics.add.group();
    this.enemies  = this.physics.add.group();
    this.powerUps = this.physics.add.group();
    this.asteroids = this.physics.add.group();
  }

  private createInput() {
    this.cursors = this.input.keyboard!.createCursorKeys();
    this.wasd = this.input.keyboard!.addKeys({
      up:    Phaser.Input.Keyboard.KeyCodes.W,
      down:  Phaser.Input.Keyboard.KeyCodes.S,
      left:  Phaser.Input.Keyboard.KeyCodes.A,
      right: Phaser.Input.Keyboard.KeyCodes.D,
    }) as Record<string, Phaser.Input.Keyboard.Key>;
    this.fireKey = this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE);
  }

  private createHud() {
    this.scoreText = this.add
      .text(8, 6, 'SCORE: 0', { fontSize: '10px', color: '#ffffff', fontFamily: 'monospace' })
      .setDepth(10);
    this.livesText = this.add
      .text(GAME_W - 8, 6, '♥ ♥ ♥', { fontSize: '10px', color: '#ff5555', fontFamily: 'monospace' })
      .setOrigin(1, 0).setDepth(10);
    this.powerUpText = this.add
      .text(8, GAME_H - 14, '', { fontSize: '8px', color: '#ffdd00', fontFamily: 'monospace' })
      .setDepth(10);
  }

  private setupCollisions() {
    this.physics.add.overlap(
      this.bullets, this.enemies,
      this.onBulletHitEnemy as Phaser.Types.Physics.Arcade.ArcadePhysicsCallback,
      undefined, this,
    );
    this.physics.add.overlap(
      this.player, this.enemies,
      this.onEnemyHitPlayer as Phaser.Types.Physics.Arcade.ArcadePhysicsCallback,
      undefined, this,
    );
    this.physics.add.overlap(
      this.player, this.powerUps,
      this.onCollectPowerUp as Phaser.Types.Physics.Arcade.ArcadePhysicsCallback,
      undefined, this,
    );
    this.physics.add.overlap(
      this.player, this.asteroids,
      this.onAsteroidHitPlayer as Phaser.Types.Physics.Arcade.ArcadePhysicsCallback,
      undefined, this,
    );
  }

  // ── Per-frame updates ──────────────────────────────────────────────────
  private updatePlayerMovement() {
    const speed = this.speedBoost ? PLAYER_SPEED_BASE * 1.5 : PLAYER_SPEED_BASE;
    let vx = 0, vy = 0;
    if (this.cursors.left.isDown  || this.wasd['left'].isDown)  vx = -speed;
    else if (this.cursors.right.isDown || this.wasd['right'].isDown) vx =  speed;
    if (this.cursors.up.isDown    || this.wasd['up'].isDown)    vy = -speed;
    else if (this.cursors.down.isDown  || this.wasd['down'].isDown)  vy =  speed;
    if (vx !== 0 && vy !== 0) { vx *= 0.707; vy *= 0.707; }
    this.player.setVelocity(vx, vy);
    this.thrust.setVisible(vx !== 0 || vy !== 0).setPosition(this.player.x, this.player.y + 28);
  }

  private updateEnemyBehaviors(time: number) {
    for (const obj of this.enemies.getChildren()) {
      const e = obj as Phaser.Physics.Arcade.Sprite;
      if (!e.active) continue;
      const moveType = e.getData('moveType') as string | undefined;
      if (moveType === 'sine') {
        // enemy-02: sine-wave lateral oscillation
        const baseX = e.getData('baseX') as number;
        const phase = e.getData('phase') as number;
        const omega = 0.8 * Math.PI * 2;
        e.setVelocityX(38 * omega * Math.cos(omega * time * 0.001 + phase));
      } else if (moveType === 'bounce') {
        // alien-flying-enemy: bounce off walls
        if (e.x <= 24 || e.x >= GAME_W - 24) {
          const body = e.body as Phaser.Physics.Arcade.Body;
          body.setVelocityX(-body.velocity.x);
          e.x = Phaser.Math.Clamp(e.x, 24, GAME_W - 24);
        }
      }
    }
  }

  private handleFiring(time: number) {
    if (this.fireKey.isDown && time - this.lastFired > FIRE_RATE_MS) {
      if (this.hasDoubleShot) {
        this.fireBullet(-10);
        this.fireBullet(10);
      } else {
        this.fireBullet(0);
      }
      this.lastFired = time;
    }
  }

  private cleanupOffscreen() {
    for (const obj of [...this.bullets.getChildren()]) {
      const b = obj as Phaser.Physics.Arcade.Sprite;
      if (b.active && b.y < -20) b.destroy();
    }
    for (const obj of [...this.enemies.getChildren()]) {
      const e = obj as Phaser.Physics.Arcade.Sprite;
      if (!e.active) continue;
      if (e.y > GAME_H + 60 || e.x < -100 || e.x > GAME_W + 100) e.destroy();
    }
    for (const obj of [...this.powerUps.getChildren()]) {
      const p = obj as Phaser.Physics.Arcade.Sprite;
      if (p.active && p.y > GAME_H + 20) p.destroy();
    }
    for (const obj of [...this.asteroids.getChildren()]) {
      const a = obj as Phaser.Physics.Arcade.Image;
      if (a.active && a.y > GAME_H + 40) a.destroy();
    }
  }

  // ── Spawning ───────────────────────────────────────────────────────────
  private spawnWave() {
    if (this.gameOver) return;
    // Wave-clear bonus if all enemies from previous wave were destroyed
    if (this.waveCount > 0 && this.enemies.countActive() === 0) {
      this.score += 500;
      this.scoreText.setText(`SCORE: ${this.score}`);
      this.showFloatingText('WAVE CLEAR  +500');
    }
    this.waveCount++;
    const baseSpeed = 55 + this.waveCount * 5;
    for (const cmd of buildWave(this.waveCount)) {
      this.spawnEnemy(cmd, baseSpeed);
    }
  }

  private spawnEnemy(cmd: WaveEntry, baseSpeed: number) {
    const texMap: Record<EnemyType, string> = {
      e1: 'enemy-01', e2: 'enemy-02', e3: 'enemy-03', alien: 'alien-flying',
    };
    const animMap: Record<EnemyType, string> = {
      e1: 'enemy-01-idle', e2: 'enemy-02-idle', e3: 'enemy-03-idle', alien: 'alien-idle',
    };
    const enemy = this.enemies.create(cmd.x, cmd.yStart, texMap[cmd.type]) as Phaser.Physics.Arcade.Sprite;
    enemy.setDepth(5).setFlipY(true);
    enemy.anims.play(animMap[cmd.type]);
    // Store enemy type for explosion selection in collision handler
    enemy.setData('type', cmd.type);

    switch (cmd.type) {
      case 'e1':
        enemy.setVelocityY(baseSpeed);
        enemy.setData('hp', 1);
        break;
      case 'e2':
        // straight down + sine-wave x (driven each frame via updateEnemyBehaviors)
        enemy.setVelocityY(baseSpeed);
        enemy.setData('hp', 1);
        enemy.setData('moveType', 'sine');
        enemy.setData('baseX', cmd.x);
        enemy.setData('phase', Math.random() * Math.PI * 2);
        break;
      case 'e3':
        // fast diagonal sweep — asteroid-fighter Pack style
        enemy.setVelocity(cmd.vx ?? 0, baseSpeed * 1.6);
        enemy.setData('hp', 1);
        break;
      case 'alien':
        // slow, bounces horizontally — alien-flying-enemy
        enemy.setVelocity(Phaser.Math.Between(-55, 55), baseSpeed * 0.5);
        enemy.setData('hp', 3);
        enemy.setData('moveType', 'bounce');
        break;
    }
  }

  private spawnAsteroid() {
    if (this.gameOver) return;
    // asteroid-fighter Pack/PNG/asteroids/ — 5 sprite variants
    const idx = Phaser.Math.Between(1, 5);
    const x = Phaser.Math.Between(20, GAME_W - 20);
    const asteroid = this.asteroids.create(x, -30, `asteroid-${idx}`) as Phaser.Physics.Arcade.Image;
    asteroid.setDepth(4)
      .setScale(Phaser.Math.FloatBetween(1.2, 2.5))
      .setVelocityY(Phaser.Math.Between(40, 75))
      .setAngularVelocity(Phaser.Math.Between(-60, 60));
  }

  private dropPowerUp(x: number, y: number) {
    // Gem types sourced from Legacy Collection/Assets/Misc/gems/
    const keys = ['gem-shield', 'gem-double', 'gem-speed'] as const;
    const key = keys[Phaser.Math.Between(0, 2)];
    const gem = this.powerUps.create(x, y, key) as Phaser.Physics.Arcade.Sprite;
    gem.setDepth(6).setVelocityY(40).setData('powerType', key);
    this.tweens.add({ targets: gem, y: y + 8, duration: 500, yoyo: true, repeat: -1 });
  }

  // ── Collision handlers ─────────────────────────────────────────────────
  private onBulletHitEnemy(
    bulletObj: Phaser.GameObjects.GameObject,
    enemyObj: Phaser.GameObjects.GameObject,
  ) {
    const bullet = bulletObj as Phaser.Physics.Arcade.Sprite;
    const enemy  = enemyObj  as Phaser.Physics.Arcade.Sprite;
    if (!bullet.active || !enemy.active) return;

    bullet.destroy();

    let hp = (enemy.getData('hp') as number) ?? 1;
    hp--;
    if (hp > 0) {
      enemy.setData('hp', hp);
      enemy.setTint(0xffffff);
      this.time.delayedCall(80, () => { if (enemy.active) enemy.clearTint(); });
      return;
    }

    const type = enemy.getData('type') as EnemyType;
    const ex = enemy.x, ey = enemy.y;
    enemy.destroy();

    // Match explosion to enemy type:
    // e1  → EnemyDeath/spritesheet.png (enemy-death, 48×48, 8 frames)
    // e2  → top-down-shooter-enemies/spritesheets/enemy-explosion.png (80×80, 7 frames)
    // e3  → Explosions pack/explosion-1-b/spritesheet.png (64×64, 8 frames)
    // alien → Explosions pack/explosion-1-c/spritesheet.png (128×80, 10 frames)
    if (type === 'alien') {
      playFx(this, ex, ey, 'explosion-c', 'explosion-c-anim', 0.55, 8);
    } else if (type === 'e3') {
      playFx(this, ex, ey, 'explosion-b', 'explosion-b-anim', 0.75, 8);
    } else if (type === 'e2') {
      playFx(this, ex, ey, 'enemy-explosion', 'enemy-explosion-anim', 0.65, 8);
    } else {
      playFx(this, ex, ey, 'enemy-death', 'enemy-death-anim', 1, 8);
    }

    const pts: Record<EnemyType, number> = { e1: 100, e2: 200, e3: 300, alien: 500 };
    this.score += pts[type] ?? 100;
    this.scoreText.setText(`SCORE: ${this.score}`);

    // Power-up drop chance: 20% normal, 80% alien
    const dropChance = type === 'alien' ? 0.8 : 0.2;
    if (Math.random() < dropChance) this.dropPowerUp(ex, ey);
  }

  private onEnemyHitPlayer(
    _: Phaser.GameObjects.GameObject,
    enemyObj: Phaser.GameObjects.GameObject,
  ) {
    if (this.playerInvincible || this.gameOver) return;
    (enemyObj as Phaser.Physics.Arcade.Sprite).destroy();
    this.hitPlayer();
  }

  private onAsteroidHitPlayer(
    _: Phaser.GameObjects.GameObject,
    asteroidObj: Phaser.GameObjects.GameObject,
  ) {
    if (this.playerInvincible || this.gameOver) return;
    (asteroidObj as Phaser.Physics.Arcade.Image).destroy();
    this.hitPlayer();
  }

  private onCollectPowerUp(
    _: Phaser.GameObjects.GameObject,
    gemObj: Phaser.GameObjects.GameObject,
  ) {
    const gem = gemObj as Phaser.Physics.Arcade.Sprite;
    if (!gem.active) return;
    const powerType = gem.getData('powerType') as string;
    const gx = gem.x, gy = gem.y;
    gem.destroy();

    // Pop flash
    const flash = this.add.sprite(gx, gy, powerType).setDepth(9).setScale(1.5);
    this.tweens.add({ targets: flash, alpha: 0, scaleX: 3, scaleY: 3, duration: 280, onComplete: () => flash.destroy() });

    switch (powerType) {
      case 'gem-shield':
        this.hasShield = true;
        this.player.setTint(0x4488ff);
        break;
      case 'gem-double':
        this.hasDoubleShot = true;
        this.doubleShotTimer?.remove();
        this.doubleShotTimer = this.time.delayedCall(12000, () => {
          this.hasDoubleShot = false;
          this.updatePowerUpHud();
        });
        break;
      case 'gem-speed':
        this.speedBoost = true;
        this.speedTimer?.remove();
        this.speedTimer = this.time.delayedCall(8000, () => {
          this.speedBoost = false;
          this.updatePowerUpHud();
        });
        break;
    }
    this.updatePowerUpHud();
  }

  // ── Player damage ──────────────────────────────────────────────────────
  private hitPlayer() {
    if (this.hasShield) {
      this.hasShield = false;
      this.player.clearTint();
      // Shield absorb — small explosion-a burst
      playFx(this, this.player.x, this.player.y, 'explosion-a', 'explosion-a-anim', 1.2, 9);
      this.updatePowerUpHud();
      return;
    }
    // explosion-1-a plays on player hit (Explosions pack/explosion-1-a/spritesheet.png)
    playFx(this, this.player.x, this.player.y, 'explosion-a', 'explosion-a-anim', 2, 9);
    this.lives--;
    this.updateLivesHud();
    if (this.lives <= 0) {
      this.gameOver = true;
      this.player.setActive(false).setVisible(false);
      this.thrust.setVisible(false);
      this.time.delayedCall(900, () => this.scene.start('GameOver', { score: this.score }));
      return;
    }
    // Invincibility flash
    this.playerInvincible = true;
    this.tweens.add({
      targets: this.player, alpha: 0, duration: 120, repeat: 7, yoyo: true,
      onComplete: () => { this.player.setAlpha(1); this.playerInvincible = false; },
    });
  }

  // ── Firing ─────────────────────────────────────────────────────────────
  private fireBullet(offsetX: number) {
    // Animated bolt sprite — Warped shooting fx/Bolt/spritesheet.png (192×32, 4 frames of 48×32)
    // Physics body auto-scales with the sprite's scale transform.
    const bullet = this.bullets.create(
      this.player.x + offsetX,
      this.player.y - 26,
      'bolt',
    ) as Phaser.Physics.Arcade.Sprite;
    bullet.setScale(0.28).setDepth(7);
    bullet.setVelocityY(-BULLET_SPEED);
    bullet.anims.play('bolt-anim');
  }

  // ── HUD ────────────────────────────────────────────────────────────────
  private updateLivesHud() {
    this.livesText.setText(Array(Math.max(0, this.lives)).fill('♥').join(' ') || '✕');
  }

  private updatePowerUpHud() {
    const parts: string[] = [];
    if (this.hasShield)     parts.push('◆SHIELD');
    if (this.hasDoubleShot) parts.push('◆2×SHOT');
    if (this.speedBoost)    parts.push('◆SPEED');
    this.powerUpText.setText(parts.join('  '));
  }

  private showFloatingText(msg: string) {
    const t = this.add.text(GAME_W / 2, GAME_H / 2 - 40, msg, {
      fontSize: '11px', color: '#ffdd00', fontFamily: 'monospace',
      stroke: '#000000', strokeThickness: 2,
    }).setOrigin(0.5).setDepth(11);
    this.tweens.add({ targets: t, y: t.y - 30, alpha: 0, duration: 1300, onComplete: () => t.destroy() });
  }
}
