import {
  Component,
  DestroyRef,
  ElementRef,
  afterNextRender,
  inject,
  signal,
  viewChild,
} from '@angular/core';

type GameStatus = 'ready' | 'playing' | 'won' | 'lost';

type Rect = { x: number; y: number; w: number; h: number };

type Hurdle = Rect & { kind: 'crate' | 'spike' | 'mover'; baseX: number; span: number; phase: number };

const VIEW_W = 960;
const VIEW_H = 420;
const GROUND_Y = 332;
const WORLD_W = 4320;
const TOP_KEY = 'rd-checkpoint-run-top';
const GRAVITY = 1500;
const MOVE_SPEED = 250;
const JUMP_SPEED = -560;

const GROUND: Rect[] = [
  { x: 0, y: GROUND_Y, w: 700, h: 88 },
  { x: 790, y: GROUND_Y, w: 640, h: 88 },
  { x: 1530, y: GROUND_Y, w: 560, h: 88 },
  { x: 2190, y: GROUND_Y, w: 500, h: 88 },
  { x: 2790, y: GROUND_Y, w: 430, h: 88 },
  { x: 3320, y: GROUND_Y, w: 460, h: 88 },
  { x: 3880, y: GROUND_Y, w: 440, h: 88 },
];

const PLATFORMS: Rect[] = [
  { x: 980, y: 250, w: 120, h: 16 },
  { x: 1680, y: 236, w: 130, h: 16 },
  { x: 2460, y: 248, w: 110, h: 16 },
  { x: 3480, y: 228, w: 140, h: 16 },
];

const HURDLES: Hurdle[] = [
  { kind: 'crate', x: 430, y: GROUND_Y - 36, w: 36, h: 36, baseX: 430, span: 0, phase: 0 },
  { kind: 'spike', x: 560, y: GROUND_Y - 26, w: 34, h: 26, baseX: 560, span: 0, phase: 0 },
  { kind: 'crate', x: 900, y: GROUND_Y - 36, w: 36, h: 36, baseX: 900, span: 0, phase: 0 },
  { kind: 'spike', x: 1120, y: GROUND_Y - 26, w: 34, h: 26, baseX: 1120, span: 0, phase: 0 },
  { kind: 'mover', x: 1280, y: GROUND_Y - 54, w: 54, h: 18, baseX: 1280, span: 70, phase: 0 },
  { kind: 'crate', x: 1620, y: GROUND_Y - 36, w: 36, h: 36, baseX: 1620, span: 0, phase: 0 },
  { kind: 'spike', x: 1760, y: GROUND_Y - 26, w: 34, h: 26, baseX: 1760, span: 0, phase: 0 },
  { kind: 'crate', x: 1900, y: GROUND_Y - 52, w: 36, h: 52, baseX: 1900, span: 0, phase: 0 },
  { kind: 'mover', x: 2280, y: GROUND_Y - 70, w: 54, h: 18, baseX: 2280, span: 80, phase: 1.2 },
  { kind: 'spike', x: 2380, y: GROUND_Y - 26, w: 34, h: 26, baseX: 2380, span: 0, phase: 0 },
  { kind: 'crate', x: 2560, y: GROUND_Y - 36, w: 36, h: 36, baseX: 2560, span: 0, phase: 0 },
  { kind: 'spike', x: 2920, y: GROUND_Y - 26, w: 34, h: 26, baseX: 2920, span: 0, phase: 0 },
  { kind: 'crate', x: 3040, y: GROUND_Y - 36, w: 36, h: 36, baseX: 3040, span: 0, phase: 0 },
  { kind: 'mover', x: 3400, y: GROUND_Y - 48, w: 54, h: 18, baseX: 3400, span: 64, phase: 0.4 },
  { kind: 'spike', x: 3540, y: GROUND_Y - 26, w: 34, h: 26, baseX: 3540, span: 0, phase: 0 },
  { kind: 'crate', x: 3660, y: GROUND_Y - 52, w: 36, h: 52, baseX: 3660, span: 0, phase: 0 },
  { kind: 'spike', x: 4000, y: GROUND_Y - 26, w: 34, h: 26, baseX: 4000, span: 0, phase: 0 },
  { kind: 'crate', x: 4100, y: GROUND_Y - 36, w: 36, h: 36, baseX: 4100, span: 0, phase: 0 },
];

const GOAL_X = 4180;

@Component({
  selector: 'app-checkpoint-game',
  standalone: true,
  templateUrl: './checkpoint-game.html',
  styleUrl: './checkpoint-game.scss',
})
export class CheckpointGame {
  private readonly destroyRef = inject(DestroyRef);
  private readonly canvasRef = viewChild<ElementRef<HTMLCanvasElement>>('board');

  readonly status = signal<GameStatus>('ready');
  readonly score = signal(0);
  readonly topScore = signal(0);
  readonly lives = signal(3);
  readonly message = signal('Press Start, then run to the blue checkpoint.');

  private ctx: CanvasRenderingContext2D | null = null;
  private frame = 0;
  private lastTime = 0;
  private running = false;
  private keys = { left: false, right: false, jump: false };
  private player = { x: 48, y: GROUND_Y - 42, vx: 0, vy: 0, w: 28, h: 42, onGround: false };
  private camera = 0;
  private invuln = 0;
  private safeX = 48;
  private elapsed = 0;
  private cleared = new Set<number>();

  constructor() {
    afterNextRender(() => this.mount());
    this.destroyRef.onDestroy(() => this.unmount());
  }

  start(): void {
    this.resetRun();
    this.status.set('playing');
    this.message.set('Reach the blue checkpoint. Avoid crates, spikes, and gaps.');
    this.running = true;
    this.lastTime = 0;
    this.canvasRef()?.nativeElement.focus();
    this.loop(performance.now());
  }

  hold(control: 'left' | 'right' | 'jump', pressed: boolean): void {
    this.keys[control] = pressed;
  }

  private mount(): void {
    const canvas = this.canvasRef()?.nativeElement;
    if (!canvas) {
      return;
    }
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = VIEW_W * ratio;
    canvas.height = VIEW_H * ratio;
    this.ctx = canvas.getContext('2d');
    this.ctx?.setTransform(ratio, 0, 0, ratio, 0, 0);
    this.topScore.set(this.readTop());
    this.draw();

    const onKey = (event: KeyboardEvent) => this.onKey(event);
    window.addEventListener('keydown', onKey);
    window.addEventListener('keyup', onKey);
    this.destroyRef.onDestroy(() => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('keyup', onKey);
    });
  }

  private unmount(): void {
    this.running = false;
    if (this.frame) {
      cancelAnimationFrame(this.frame);
    }
  }

  private onKey(event: KeyboardEvent): void {
    const canvas = this.canvasRef()?.nativeElement;
    const gameFocused = !!canvas && document.activeElement === canvas;
    if (!gameFocused) {
      return;
    }
    if (this.status() !== 'playing' && event.type === 'keydown' && (event.key === 'Enter' || event.key === ' ')) {
      event.preventDefault();
      this.start();
      return;
    }
    if (this.status() !== 'playing') {
      return;
    }

    const key = event.key;
    const down = event.type === 'keydown';
    if (key === 'ArrowLeft' || key === 'a' || key === 'A') {
      event.preventDefault();
      this.keys.left = down;
    } else if (key === 'ArrowRight' || key === 'd' || key === 'D') {
      event.preventDefault();
      this.keys.right = down;
    } else if (key === 'ArrowUp' || key === 'w' || key === 'W' || key === ' ') {
      event.preventDefault();
      this.keys.jump = down;
    }
  }

  private resetRun(): void {
    this.player = { x: 48, y: GROUND_Y - 42, vx: 0, vy: 0, w: 28, h: 42, onGround: true };
    this.camera = 0;
    this.invuln = 0;
    this.safeX = 48;
    this.elapsed = 0;
    this.cleared = new Set<number>();
    this.lives.set(3);
    this.score.set(0);
    this.keys = { left: false, right: false, jump: false };
  }

  private loop(time: number): void {
    if (!this.running) {
      return;
    }
    const dt = this.lastTime ? Math.min((time - this.lastTime) / 1000, 0.033) : 0.016;
    this.lastTime = time;
    if (this.status() === 'playing') {
      this.step(dt);
    }
    this.draw();
    this.frame = requestAnimationFrame((next) => this.loop(next));
  }

  private step(dt: number): void {
    this.elapsed += dt;
    this.invuln = Math.max(0, this.invuln - dt);
    for (const hurdle of HURDLES) {
      if (hurdle.kind === 'mover') {
        hurdle.x = hurdle.baseX + Math.sin(this.elapsed * 1.6 + hurdle.phase) * hurdle.span;
      }
    }

    const player = this.player;
    player.vx = (this.keys.right ? MOVE_SPEED : 0) - (this.keys.left ? MOVE_SPEED : 0);
    if (this.keys.jump && player.onGround) {
      player.vy = JUMP_SPEED;
      player.onGround = false;
    }
    player.vy += GRAVITY * dt;
    player.x = Math.max(0, Math.min(WORLD_W - player.w, player.x + player.vx * dt));
    player.y += player.vy * dt;
    player.onGround = false;

    for (const solid of [...GROUND, ...PLATFORMS, ...HURDLES.filter((item) => item.kind !== 'spike')]) {
      this.landOn(solid);
    }

    if (player.y > VIEW_H + 40) {
      this.hurt(true);
    }

    if (this.invuln === 0) {
      for (const hurdle of HURDLES) {
        if (this.overlaps(player, hurdle)) {
          this.hurt(false);
          break;
        }
      }
    }

    HURDLES.forEach((hurdle, index) => {
      if (player.x > hurdle.x + hurdle.w && !this.cleared.has(index)) {
        this.cleared.add(index);
      }
    });

    if (player.onGround && GROUND.some((segment) => player.x >= segment.x && player.x <= segment.x + segment.w - player.w)) {
      this.safeX = player.x;
    }

    this.camera = Math.max(0, Math.min(WORLD_W - VIEW_W, player.x - 280));
    const liveScore = Math.floor(player.x / 8) + this.cleared.size * 40;
    this.score.set(liveScore);
    this.remember(liveScore);

    if (player.x + player.w >= GOAL_X) {
      const finish = liveScore + this.lives() * 120 + Math.max(0, 400 - Math.floor(this.elapsed * 4));
      this.score.set(finish);
      this.remember(finish);
      this.status.set('won');
      this.message.set('Checkpoint reached. Start again to beat this session score.');
      this.running = false;
    }
  }

  private landOn(solid: Rect): void {
    const player = this.player;
    if (!this.overlaps(player, solid)) {
      return;
    }
    const previousBottom = player.y + player.h - player.vy * 0.016;
    if (player.vy >= 0 && previousBottom <= solid.y + 8) {
      player.y = solid.y - player.h;
      player.vy = 0;
      player.onGround = true;
      return;
    }
    if (solid.y >= GROUND_Y - 4) {
      return;
    }
    if (player.x + player.w / 2 < solid.x + solid.w / 2) {
      player.x = solid.x - player.w;
    } else {
      player.x = solid.x + solid.w;
    }
  }

  private hurt(fell: boolean): void {
    const lives = this.lives() - 1;
    this.lives.set(lives);
    if (lives <= 0) {
      this.status.set('lost');
      this.message.set('Out of lives. Start again and try for the checkpoint.');
      this.running = false;
      this.remember(this.score());
      return;
    }
    this.player.x = fell ? this.safeX : Math.max(24, this.player.x - 70);
    this.player.y = GROUND_Y - this.player.h;
    this.player.vx = 0;
    this.player.vy = 0;
    this.player.onGround = true;
    this.invuln = 1.1;
    this.message.set(fell ? 'You fell. One life used.' : 'Hit a hurdle. One life used.');
  }

  private overlaps(a: Rect, b: Rect): boolean {
    return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
  }

  private remember(score: number): void {
    if (score <= this.topScore()) {
      return;
    }
    this.topScore.set(score);
    try {
      sessionStorage.setItem(TOP_KEY, String(score));
    } catch {
      // Session storage can be unavailable; the on-screen top score still updates.
    }
  }

  private readTop(): number {
    try {
      const value = Number(sessionStorage.getItem(TOP_KEY) || '0');
      return Number.isFinite(value) ? value : 0;
    } catch {
      return 0;
    }
  }

  private draw(): void {
    const ctx = this.ctx;
    if (!ctx) {
      return;
    }
    const camera = this.camera;
    ctx.clearRect(0, 0, VIEW_W, VIEW_H);
    const sky = ctx.createLinearGradient(0, 0, 0, VIEW_H);
    sky.addColorStop(0, '#f7f9ff');
    sky.addColorStop(1, '#e7efff');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);

    ctx.fillStyle = 'rgba(37, 99, 235, 0.08)';
    for (let i = 0; i < 6; i += 1) {
      const x = ((i * 220 - camera * 0.3) % (VIEW_W + 180)) - 40;
      ctx.beginPath();
      ctx.ellipse(x, 250, 120, 36, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.fillStyle = '#12141a';
    for (const segment of GROUND) {
      ctx.fillRect(segment.x - camera, segment.y, segment.w, segment.h);
      ctx.fillStyle = '#2563eb';
      ctx.fillRect(segment.x - camera, segment.y, segment.w, 6);
      ctx.fillStyle = '#12141a';
    }

    ctx.fillStyle = '#1d4ed8';
    for (const platform of PLATFORMS) {
      ctx.fillRect(platform.x - camera, platform.y, platform.w, platform.h);
    }

    for (const hurdle of HURDLES) {
      const x = hurdle.x - camera;
      if (hurdle.kind === 'spike') {
        ctx.fillStyle = '#17191f';
        ctx.beginPath();
        ctx.moveTo(x, hurdle.y + hurdle.h);
        ctx.lineTo(x + hurdle.w / 2, hurdle.y);
        ctx.lineTo(x + hurdle.w, hurdle.y + hurdle.h);
        ctx.closePath();
        ctx.fill();
      } else if (hurdle.kind === 'mover') {
        ctx.fillStyle = '#2563eb';
        ctx.fillRect(x, hurdle.y, hurdle.w, hurdle.h);
      } else {
        ctx.fillStyle = '#2a3140';
        ctx.fillRect(x, hurdle.y, hurdle.w, hurdle.h);
        ctx.strokeStyle = '#93c5fd';
        ctx.strokeRect(x + 4, hurdle.y + 4, hurdle.w - 8, hurdle.h - 8);
      }
    }

    ctx.fillStyle = '#2563eb';
    ctx.fillRect(GOAL_X - camera, GROUND_Y - 92, 10, 92);
    ctx.fillRect(GOAL_X - camera + 10, GROUND_Y - 92, 46, 28);
    ctx.fillStyle = '#ffffff';
    ctx.font = '600 12px Inter, sans-serif';
    ctx.fillText('GO', GOAL_X - camera + 20, GROUND_Y - 73);

    const player = this.player;
    const px = player.x - camera;
    ctx.globalAlpha = this.invuln > 0 && Math.floor(this.invuln * 12) % 2 === 0 ? 0.45 : 1;
    ctx.fillStyle = '#12141a';
    ctx.beginPath();
    ctx.roundRect(px, player.y + 14, player.w, 28, 8);
    ctx.fill();
    ctx.fillStyle = '#f8fafc';
    ctx.beginPath();
    ctx.arc(px + 14, player.y + 12, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#2563eb';
    ctx.fillRect(px + 8, player.y + 9, 14, 5);
    ctx.fillStyle = '#2563eb';
    ctx.fillRect(px + 4, player.y + 24, 8, 10);
    ctx.globalAlpha = 1;

    if (this.status() !== 'playing') {
      ctx.fillStyle = 'rgba(255, 255, 255, 0.72)';
      ctx.fillRect(24, 24, 320, 64);
      ctx.fillStyle = '#12141a';
      ctx.font = '600 28px "Space Grotesk", sans-serif';
      const label = this.status() === 'won' ? 'Checkpoint reached' : this.status() === 'lost' ? 'Run over' : 'Checkpoint Run';
      ctx.fillText(label, 40, 66);
    }
  }
}
