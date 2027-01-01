import Phaser from 'phaser';

const W = 1024;
const H = 768;
const FONT = 'Andika';

const WORD = 'hay';
const ANSWER = ['h', 'ay'];
const TILES = ['h', 'ay', 's'];

const TILE = 124; // tile size in layout pixels (spec: at least 110)
const BOX = 140;
const PIC = { x: 512, y: 232, w: 576, h: 432 };
const BOX_Y = 530;
const TILE_Y = 680;
const TILE_XS = [352, 512, 672];

interface Box {
  x: number;
  y: number;
  need: string;
  filled: boolean;
}

interface Tile {
  obj: Phaser.GameObjects.Container;
  letters: string;
  homeX: number;
  homeY: number;
  placed: boolean;
}

interface Drag {
  tile: Tile;
  pointerId: number;
  offX: number;
  offY: number;
  downX: number;
  downY: number;
  moved: boolean;
}

class Emberglen extends Phaser.Scene {
  private gray!: Phaser.Filters.ColorMatrix;
  private goat!: Phaser.GameObjects.Image;
  private goatY = 0;
  private word!: Phaser.Sound.BaseSound;
  private boxes: Box[] = [];
  private tiles: Tile[] = [];
  private drag: Drag | null = null;
  private busy = false; // true while a tile slides back or the finish plays
  private round: Phaser.GameObjects.GameObject[] = [];

  constructor() {
    super('emberglen');
  }

  preload(): void {
    this.load.image('background', 'background.png');
    this.load.image('goat', 'goat.png');
    this.load.audio('hay', 'hay.mp3');
    this.load.audio('chime', 'chime.mp3');
  }

  create(): void {
    this.cameras.main.setBackgroundColor('#f6f3ea');
    this.word = this.sound.add('hay');
    this.showStart();

    this.input.on(Phaser.Input.Events.POINTER_MOVE, this.onMove, this);
    this.input.on(Phaser.Input.Events.POINTER_UP, this.onUp, this);
    this.input.on(Phaser.Input.Events.POINTER_UP_OUTSIDE, this.onUp, this);
    // If the window loses focus mid-drag, no pointer-up may ever arrive.
    const cancel = () => this.cancelDrag();
    window.addEventListener('blur', cancel);
    document.addEventListener('visibilitychange', cancel);
  }

  // ---------- 1. Start screen ----------
  private showStart(): void {
    const btn = this.button(W / 2, H / 2, 360, 160, 'Start', 72);
    const label = this.add
      .text(W - 12, H - 8, `Phaser ${Phaser.VERSION}`, { fontFamily: 'sans-serif', fontSize: '16px', color: '#666' })
      .setOrigin(1, 1);
    btn.once(Phaser.Input.Events.POINTER_UP, () => {
      btn.destroy();
      label.destroy();
      this.buildScene();
      this.startRound();
    });
  }

  // ---------- 2. Prompt (built once) ----------
  private buildScene(): void {
    const bg = this.add.image(0, 0, 'background').setDisplaySize(PIC.w, PIC.h);
    this.goatY = 80;
    this.goat = this.add.image(35, this.goatY, 'goat').setOrigin(0.5, 0.9).setScale(0.28);
    // Background and goat share one container, so one filter grays both.
    const picture = this.add.container(PIC.x, PIC.y, [bg, this.goat]).setSize(PIC.w, PIC.h);
    picture.enableFilters();
    this.gray = picture.filters!.internal.addColorMatrix();
    this.gray.colorMatrix.grayscale(1);

    this.speakerButton(890, PIC.y);

    this.boxes = ANSWER.map((need, i) => {
      const x = W / 2 + (i === 0 ? -80 : 80);
      this.add.rectangle(x, BOX_Y, BOX, BOX, 0xffffff).setStrokeStyle(6, 0x8a7f6a);
      return { x, y: BOX_Y, need, filled: false };
    });
  }

  private startRound(): void {
    for (const o of this.round) o.destroy();
    this.round = [];
    this.drag = null;
    this.busy = false;
    this.gray.colorMatrix.alpha = 1; // fully gray
    this.goat.y = this.goatY;
    for (const b of this.boxes) b.filled = false;

    const xs = Phaser.Utils.Array.Shuffle([...TILE_XS]);
    this.tiles = TILES.map((letters, i) => this.makeTile(letters, xs[i], TILE_Y));
    this.word.play();
  }

  // ---------- 3. Spell ----------
  private makeTile(letters: string, x: number, y: number): Tile {
    const g = this.add.graphics();
    g.fillStyle(0xfff4c7).fillRoundedRect(-TILE / 2, -TILE / 2, TILE, TILE, 18);
    g.lineStyle(5, 0xc9a23a).strokeRoundedRect(-TILE / 2, -TILE / 2, TILE, TILE, 18);
    const t = this.add
      .text(0, -6, letters, { fontFamily: FONT, fontSize: '80px', color: '#222' })
      .setOrigin(0.5);
    const obj = this.add.container(x, y, [g, t]).setSize(TILE, TILE).setInteractive({ useHandCursor: true });
    const tile: Tile = { obj, letters, homeX: x, homeY: y, placed: false };
    obj.on(Phaser.Input.Events.POINTER_DOWN, (p: Phaser.Input.Pointer) => {
      if (this.busy || this.drag || tile.placed) return;
      this.drag = {
        tile, pointerId: p.id, offX: obj.x - p.worldX, offY: obj.y - p.worldY,
        downX: p.worldX, downY: p.worldY, moved: false,
      };
      this.children.bringToTop(obj);
    });
    this.round.push(obj);
    return tile;
  }

  private onMove(p: Phaser.Input.Pointer): void {
    const d = this.drag;
    if (!d || p.id !== d.pointerId) return;
    // Mouse released outside the browser without an up event.
    if (p.wasTouch === false && p.event instanceof MouseEvent && p.event.buttons === 0) {
      this.cancelDrag();
      return;
    }
    if (!d.moved && Phaser.Math.Distance.Between(p.worldX, p.worldY, d.downX, d.downY) > 12) d.moved = true;
    if (d.moved) d.tile.obj.setPosition(p.worldX + d.offX, p.worldY + d.offY);
  }

  private onUp(p: Phaser.Input.Pointer): void {
    const d = this.drag;
    if (!d || p.id !== d.pointerId) return;
    this.drag = null;
    if (p.wasCanceled) {
      this.slideHome(d.tile);
      return;
    }
    if (!d.moved) {
      // Tap or click: send to the first empty box.
      const box = this.boxes.find((b) => !b.filled);
      if (box) this.tryPlace(d.tile, box);
      return;
    }
    const box = this.boxes.find(
      (b) => Math.abs(p.worldX - b.x) <= BOX / 2 && Math.abs(p.worldY - b.y) <= BOX / 2,
    );
    if (!box || box.filled) this.slideHome(d.tile); // missed drop: no sound
    else this.tryPlace(d.tile, box);
  }

  private cancelDrag(): void {
    if (!this.drag) return;
    const tile = this.drag.tile;
    this.drag = null;
    this.slideHome(tile);
  }

  private tryPlace(tile: Tile, box: Box): void {
    if (tile.letters !== box.need) {
      // ---------- 4. Wrong tile ----------
      this.slideHome(tile);
      this.word.play();
      return;
    }
    box.filled = true;
    tile.placed = true;
    tile.obj.disableInteractive();
    this.tweens.add({ targets: tile.obj, x: box.x, y: box.y, duration: 150, ease: 'Quad.Out' });
    if (this.boxes.every((b) => b.filled)) this.finish();
  }

  private slideHome(tile: Tile): void {
    this.busy = true;
    this.tweens.add({
      targets: tile.obj, x: tile.homeX, y: tile.homeY, duration: 300, ease: 'Quad.Out',
      onComplete: () => { this.busy = false; },
    });
  }

  // ---------- 5. Finished ----------
  private finish(): void {
    this.busy = true;
    for (const t of this.tiles) if (!t.placed) t.obj.setVisible(false);
    this.sound.play('chime');
    this.tweens.add({
      targets: this.gray.colorMatrix, alpha: 0, duration: 1500,
      onComplete: () => {
        this.tweens.add({
          targets: this.goat, y: this.goatY - 60, duration: 220, ease: 'Quad.Out',
          yoyo: true, repeat: 1,
          onComplete: () => this.showPlayAgain(),
        });
      },
    });
  }

  // ---------- 6. Play again ----------
  private showPlayAgain(): void {
    const btn = this.button(W / 2, TILE_Y, 320, 110, 'play again', 52);
    this.round.push(btn);
    btn.once(Phaser.Input.Events.POINTER_UP, () => this.startRound());
  }

  // ---------- helpers ----------
  private button(x: number, y: number, w: number, h: number, label: string, size: number): Phaser.GameObjects.Container {
    const g = this.add.graphics();
    g.fillStyle(0x2e7dd7).fillRoundedRect(-w / 2, -h / 2, w, h, 24);
    const t = this.add
      .text(0, -4, label, { fontFamily: FONT, fontSize: `${size}px`, color: '#fff' })
      .setOrigin(0.5);
    return this.add.container(x, y, [g, t]).setSize(w, h).setInteractive({ useHandCursor: true });
  }

  private speakerButton(x: number, y: number): void {
    const g = this.add.graphics();
    g.fillStyle(0x2e7dd7).fillCircle(0, 0, 56);
    g.fillStyle(0xffffff).fillRect(-26, -12, 16, 24);
    g.fillTriangle(-10, -12, 12, -30, 12, 30).fillTriangle(-10, -12, -10, 12, 12, 30);
    g.lineStyle(5, 0xffffff);
    g.beginPath().arc(14, 0, 14, -0.9, 0.9).strokePath();
    g.beginPath().arc(14, 0, 26, -0.9, 0.9).strokePath();
    const c = this.add.container(x, y, [g]).setSize(112, 112).setInteractive({ useHandCursor: true });
    c.on(Phaser.Input.Events.POINTER_UP, () => this.word.play());
  }
}

async function boot(): Promise<void> {
  const font = new FontFace(FONT, 'url(font.ttf)');
  document.fonts.add(await font.load());

  // Stop pinch-zoom on iOS Safari, which ignores user-scalable=no.
  document.addEventListener('gesturestart', (e) => e.preventDefault());

  new Phaser.Game({
    type: Phaser.WEBGL, // the gray filter needs WebGL
    parent: 'game',
    backgroundColor: '#1d2b24',
    scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH, width: W, height: H },
    input: { activePointers: 2, touch: true },
    scene: Emberglen,
  });
}

void boot();
