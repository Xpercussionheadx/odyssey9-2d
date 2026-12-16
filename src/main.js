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
  const game = window.odyssey9Game = new Phaser.Game(config);
  let fallbackPending = false;
  const startFromShell = () => {
    if (fallbackPending || !game.scene.isActive('MenuScene')) return;
    fallbackPending = true;
    window.setTimeout(() => {
      if (game.scene.isActive('MenuScene')) game.scene.start('ShipScene', { restore: false });
      fallbackPending = false;
    }, 120);
  };
  window.addEventListener('keydown', event => {
    if (event.key === 'Enter' && game.scene.isActive('MenuScene')) {
      event.preventDefault();
      startFromShell();
    }
  });
  document.querySelector('#game').addEventListener('pointerup', event => {
    const rect = game.canvas.getBoundingClientRect();
    const x = (event.clientX - rect.left) * 960 / rect.width;
    const y = (event.clientY - rect.top) * 540 / rect.height;
    if (x < 245 && y > 190 && y < 250) startFromShell();
  });
}
