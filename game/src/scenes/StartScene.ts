import Phaser from 'phaser';
import { getTopScores } from '../scores';

const GAME_W = 272;
const GAME_H = 480;

export default class StartScene extends Phaser.Scene {
  constructor() {
    super('Start');
  }

  create() {
    // Reuse M1 background assets
    this.add.tileSprite(0, 0, GAME_W, GAME_H, 'bg-back').setOrigin(0, 0);
    this.add.tileSprite(0, 0, GAME_W, GAME_H, 'bg-stars').setOrigin(0, 0).setAlpha(0.8);
    this.add.image(GAME_W * 0.75, GAME_H * 0.25, 'planet-big').setAlpha(0.6);
    this.add.image(GAME_W * 0.15, GAME_H * 0.75, 'planet-small').setAlpha(0.5);

    const cx = GAME_W / 2;

    this.add.text(cx, 70, 'SPACE SHOOTER', {
      fontSize: '18px', color: '#ffffff', fontFamily: 'monospace',
      stroke: '#0044ff', strokeThickness: 3,
    }).setOrigin(0.5);

    this.add.text(cx, 100, 'M I L E S T O N E  2', {
      fontSize: '7px', color: '#8888ff', fontFamily: 'monospace',
    }).setOrigin(0.5);

    // Top 5 leaderboard
    this.add.text(cx, 150, '— TOP SCORES —', {
      fontSize: '9px', color: '#ffdd00', fontFamily: 'monospace',
    }).setOrigin(0.5);

    const scores = getTopScores();
    if (scores.length === 0) {
      this.add.text(cx, 175, 'No scores yet', {
        fontSize: '9px', color: '#666666', fontFamily: 'monospace',
      }).setOrigin(0.5);
    } else {
      scores.forEach((s, i) => {
        const medal = i === 0 ? '★' : `${i + 1}.`;
        const col = i === 0 ? '#ffdd00' : '#aaaaaa';
        this.add.text(cx, 172 + i * 18, `${medal}  ${String(s).padStart(6, '0')}`, {
          fontSize: '10px', color: col, fontFamily: 'monospace',
        }).setOrigin(0.5);
      });
    }

    // Controls legend
    this.add.text(cx, 310, 'WASD / ARROWS  move', {
      fontSize: '8px', color: '#888888', fontFamily: 'monospace',
    }).setOrigin(0.5);
    this.add.text(cx, 325, 'SPACE          shoot', {
      fontSize: '8px', color: '#888888', fontFamily: 'monospace',
    }).setOrigin(0.5);

    // Power-up legend
    this.add.text(cx, 355, '◆ SHIELD   ◆ 2×SHOT   ◆ SPEED', {
      fontSize: '7px', color: '#44aaff', fontFamily: 'monospace',
    }).setOrigin(0.5);

    // Pulsing start prompt
    const startText = this.add.text(cx, 420, 'PRESS SPACE TO START', {
      fontSize: '10px', color: '#44ff88', fontFamily: 'monospace',
    }).setOrigin(0.5);

    this.tweens.add({
      targets: startText,
      alpha: 0,
      duration: 600,
      repeat: -1,
      yoyo: true,
    });

    this.input.keyboard!.once('keydown-SPACE', () => this.scene.start('Game'));
    this.input.keyboard!.once('keydown-ENTER', () => this.scene.start('Game'));
    this.input.once('pointerdown', () => this.scene.start('Game'));
  }
}
