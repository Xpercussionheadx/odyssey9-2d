import { MenuScene, ShipScene } from './scenes.js';

const config = {
  type: Phaser.AUTO,
  parent: 'game',
  width: 960,
  height: 540,
  backgroundColor: '#080d10',
  pixelArt: true,
  antialias: false,
  roundPixels: true,
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH,
    width: 960,
    height: 540
  },
  physics: {
    default: 'arcade',
    arcade: { gravity: { y: 0 }, debug: false }
  },
  render: { antialias: false, pixelArt: true, roundPixels: true },
  scene: [MenuScene, ShipScene]
};

if (typeof Phaser === 'undefined') {
  document.querySelector('#game').innerHTML = '<p style="color:#ddd;padding:2rem;font:14px monospace">Phaser failed to load. Check your connection and refresh.</p>';
} else {
  new Phaser.Game(config);
}
