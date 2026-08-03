import Phaser from 'phaser';
import './styles.css';

const WIDTH = 480;
const HEIGHT = 720;
const PLAYER_SIZE = 32;
const GEM_SIZE = 20;
const HAZARD_SIZE = 42;
const MAX_TILT_SPEED = 420;

type TiltState = {
  x: number;
  y: number;
  enabled: boolean;
};

class TiltGameScene extends Phaser.Scene {
  private player!: Phaser.Physics.Arcade.Sprite;
  private gem!: Phaser.Physics.Arcade.Sprite;
  private hazards!: Phaser.Physics.Arcade.Group;
  private cursors!: Phaser.Types.Input.Keyboard.CursorKeys;
  private wasdKeys!: Record<string, Phaser.Input.Keyboard.Key>;
  private scoreText!: Phaser.GameObjects.Text;
  private helpText!: Phaser.GameObjects.Text;
  private score = 0;
  private tilt: TiltState = { x: 0, y: 0, enabled: false };

  constructor() {
    super('TiltGameScene');
  }

  preload() {
    this.createCircleTexture('player', PLAYER_SIZE, 0x4fd1c5, 0xffffff);
    this.createCircleTexture('gem', GEM_SIZE, 0xf6e05e, 0xffffff);
    this.createCircleTexture('hazard', HAZARD_SIZE, 0xfc8181, 0x742a2a);
  }

  create() {
    this.physics.world.setBounds(0, 0, WIDTH, HEIGHT);
    this.add.rectangle(WIDTH / 2, HEIGHT / 2, WIDTH, HEIGHT, 0x111827);
    this.add.grid(WIDTH / 2, HEIGHT / 2, WIDTH, HEIGHT, 48, 48, 0x1f2937, 0.25, 0x374151, 0.35);

    this.player = this.physics.add.sprite(WIDTH / 2, HEIGHT - 90, 'player');
    this.player.setCollideWorldBounds(true);
    this.player.setDamping(true);
    this.player.setDrag(0.88);
    this.player.body?.setCircle(PLAYER_SIZE / 2);

    this.gem = this.physics.add.sprite(WIDTH / 2, 120, 'gem');
    this.gem.body?.setCircle(GEM_SIZE / 2);

    this.hazards = this.physics.add.group();
    this.spawnHazard(WIDTH * 0.25, HEIGHT * 0.42, 170, 115);
    this.spawnHazard(WIDTH * 0.75, HEIGHT * 0.62, -145, 130);

    this.scoreText = this.add.text(18, 16, 'Score: 0', {
      color: '#f9fafb',
      fontFamily: 'Arial, sans-serif',
      fontSize: '24px',
      fontStyle: 'bold',
    });

    this.helpText = this.add.text(WIDTH / 2, HEIGHT - 34, 'Tilt your device or use arrow keys / WASD', {
      align: 'center',
      color: '#cbd5e1',
      fontFamily: 'Arial, sans-serif',
      fontSize: '16px',
    }).setOrigin(0.5);

    this.cursors = this.input.keyboard!.createCursorKeys();
    this.wasdKeys = this.input.keyboard!.addKeys('W,A,S,D') as Record<string, Phaser.Input.Keyboard.Key>;
    this.input.on('pointerdown', () => this.enableTilt());

    this.physics.add.overlap(this.player, this.gem, () => this.collectGem());
    this.physics.add.overlap(this.player, this.hazards, () => this.resetGame());
    this.enableTilt();
  }

  update() {
    const keyboardX = Number(this.cursors.right.isDown || this.wasdKeys.D.isDown) - Number(this.cursors.left.isDown || this.wasdKeys.A.isDown);
    const keyboardY = Number(this.cursors.down.isDown || this.wasdKeys.S.isDown) - Number(this.cursors.up.isDown || this.wasdKeys.W.isDown);
    const tiltX = Phaser.Math.Clamp(this.tilt.x / 18, -1, 1);
    const tiltY = Phaser.Math.Clamp(this.tilt.y / 18, -1, 1);

    this.player.setAcceleration(
      (keyboardX || tiltX) * MAX_TILT_SPEED,
      (keyboardY || tiltY) * MAX_TILT_SPEED,
    );

    this.hazards.children.each((child) => {
      const hazard = child as Phaser.Physics.Arcade.Sprite;
      if (hazard.x < HAZARD_SIZE / 2 || hazard.x > WIDTH - HAZARD_SIZE / 2) {
        hazard.setVelocityX(-hazard.body!.velocity.x);
      }
      if (hazard.y < 90 || hazard.y > HEIGHT - 120) {
        hazard.setVelocityY(-hazard.body!.velocity.y);
      }
      return true;
    });
  }

  private enableTilt() {
    const motion = window.DeviceOrientationEvent as (typeof DeviceOrientationEvent & {
      requestPermission?: () => Promise<PermissionState>;
    }) | undefined;

    if (typeof motion?.requestPermission === 'function') {
      motion.requestPermission().then((state) => {
        if (state === 'granted') this.bindTilt();
      }).catch(() => undefined);
      return;
    }

    this.bindTilt();
  }

  private bindTilt() {
    if (this.tilt.enabled) return;
    this.tilt.enabled = true;
    window.addEventListener('deviceorientation', (event) => {
      this.tilt.x = event.gamma ?? 0;
      this.tilt.y = event.beta ?? 0;
    });
    this.helpText.setText('Collect gems. Avoid red hazards. Tilt or use keys.');
  }

  private collectGem() {
    this.score += 1;
    this.scoreText.setText(`Score: ${this.score}`);
    this.gem.setPosition(Phaser.Math.Between(40, WIDTH - 40), Phaser.Math.Between(90, HEIGHT - 90));

    if (this.score % 3 === 0) {
      this.spawnHazard(Phaser.Math.Between(60, WIDTH - 60), Phaser.Math.Between(140, HEIGHT - 160), Phaser.Math.Between(-210, 210), Phaser.Math.Between(-210, 210));
    }
  }

  private resetGame() {
    this.score = 0;
    this.scoreText.setText('Score: 0');
    this.player.setPosition(WIDTH / 2, HEIGHT - 90);
    this.player.setVelocity(0, 0);
    this.gem.setPosition(WIDTH / 2, 120);
  }

  private spawnHazard(x: number, y: number, vx: number, vy: number) {
    const hazard = this.hazards.create(x, y, 'hazard') as Phaser.Physics.Arcade.Sprite;
    hazard.setVelocity(vx || 150, vy || 120);
    hazard.setBounce(1, 1);
    hazard.setCollideWorldBounds(true);
    hazard.body?.setCircle(HAZARD_SIZE / 2);
  }

  private createCircleTexture(key: string, size: number, fill: number, stroke: number) {
    const graphics = this.make.graphics({ x: 0, y: 0 }, false);
    graphics.fillStyle(fill, 1);
    graphics.fillCircle(size / 2, size / 2, size / 2 - 2);
    graphics.lineStyle(3, stroke, 0.8);
    graphics.strokeCircle(size / 2, size / 2, size / 2 - 3);
    graphics.generateTexture(key, size, size);
    graphics.destroy();
  }
}

new Phaser.Game({
  type: Phaser.AUTO,
  parent: 'app',
  width: WIDTH,
  height: HEIGHT,
  backgroundColor: '#111827',
  physics: {
    default: 'arcade',
    arcade: { debug: false },
  },
  scene: TiltGameScene,
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH,
  },
});
