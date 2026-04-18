import Phaser from 'phaser';
import { saveScore, getTopScores } from '../scores';

const GAME_W = 272;
const GAME_H = 480;

export default class GameOverScene extends Phaser.Scene {
  constructor() { super('GameOver'); }

  create(data: { score: number }) {
    const score = data?.score ?? 0;
    const scores = saveScore(score);

    const cx = GAME_W / 2;

    // Dim background
    this.add.rectangle(cx, GAME_H / 2, GAME_W, GAME_H, 0x000000, 0.75);

    this.add.text(cx, 60, 'GAME OVER', {
      fontSize: '22px', color: '#ff4444', fontFamily: 'monospace',
      stroke: '#000000', strokeThickness: 3,
    }).setOrigin(0.5);

    this.add.text(cx, 100, `SCORE: ${score}`, {
      fontSize: '13px', color: '#ffffff', fontFamily: 'monospace',
    }).setOrigin(0.5);

    // Top 5 leaderboard
    this.add.text(cx, 140, '— TOP SCORES —', {
      fontSize: '9px', color: '#ffdd00', fontFamily: 'monospace',
    }).setOrigin(0.5);

    scores.forEach((s, i) => {
      const isThis = s === score && i === scores.indexOf(score);
      const medal  = i === 0 ? '★' : `${i + 1}.`;
      const col    = i === 0 ? '#ffdd00' : isThis ? '#44ff88' : '#aaaaaa';
      this.add.text(cx, 162 + i * 20, `${medal}  ${String(s).padStart(6, '0')}${isThis ? '  ◀' : ''}`, {
        fontSize: '10px', color: col, fontFamily: 'monospace',
      }).setOrigin(0.5);
    });

    // Buttons
    const btnPlay = this.add.text(cx - 55, 375, '[ PLAY AGAIN ]', {
      fontSize: '11px', color: '#44ff88', fontFamily: 'monospace',
    }).setOrigin(0.5).setInteractive({ useHandCursor: true });

    const btnMenu = this.add.text(cx + 60, 375, '[ MENU ]', {
      fontSize: '11px', color: '#aaaaff', fontFamily: 'monospace',
    }).setOrigin(0.5).setInteractive({ useHandCursor: true });

    btnPlay.on('pointerover',  () => btnPlay.setColor('#aaffcc'));
    btnPlay.on('pointerout',   () => btnPlay.setColor('#44ff88'));
    btnPlay.on('pointerdown',  () => this.scene.start('Game'));

    btnMenu.on('pointerover',  () => btnMenu.setColor('#ccccff'));
    btnMenu.on('pointerout',   () => btnMenu.setColor('#aaaaff'));
    btnMenu.on('pointerdown',  () => this.scene.start('Start'));

    this.add.text(cx, 400, 'SPACE = play again   ESC = menu', {
      fontSize: '7px', color: '#666666', fontFamily: 'monospace',
    }).setOrigin(0.5);

    this.input.keyboard!.once('keydown-SPACE', () => this.scene.start('Game'));
    this.input.keyboard!.once('keydown-ESC',   () => this.scene.start('Start'));
  }
}
