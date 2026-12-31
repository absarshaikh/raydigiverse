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

type HurdleKind = 'rock' | 'log' | 'post' | 'roller';

type Hurdle = {
  kind: HurdleKind;
  x: number;
  w: number;
  h: number;
  baseX: number;
  span: number;
  phase: number;
};

type Gap = { from: number; to: number };

const VIEW_W = 960;
const VIEW_H = 420;
const WORLD_W = 4860;
const TOP_KEY = 'rd-ridge-ride-top';
const GRAVITY = 1680;
const ACCEL = 460;
const BRAKE = 620;
const DRAG = 90;
const MAX_SPEED = 300;
const REVERSE_SPEED = 90;
const JUMP_SPEED = -600;
const WHEEL_R = 16;
const BIKE_W = 64;
const BIKE_H = 54;

const GAPS: Gap[] = [
  { from: 1180, to: 1262 },
  { from: 2220, to: 2302 },
  { from: 3260, to: 3342 },
  { from: 4300, to: 4382 },
];

const TRAIL: Array<[number, number]> = [
  [0, 338],
  [260, 338],
  [380, 316],
  [500, 344],
  [640, 312],
  [780, 338],
  [920, 302],
  [1060, 336],
  [1180, 332],
  [1262, 328],
  [1400, 308],
  [1540, 340],
  [1680, 300],
  [1840, 336],
  [2000, 306],
  [2140, 334],
  [2220, 330],
  [2302, 324],
  [2460, 342],
  [2600, 304],
  [2760, 336],
  [2920, 298],
  [3080, 334],
  [3260, 330],
  [3342, 324],
  [3500, 342],
  [3660, 302],
  [3820, 336],
  [3980, 308],
  [4140, 334],
  [4300, 330],
  [4382, 326],
  [4520, 318],
  [WORLD_W, 332],
];

const HURDLES: Hurdle[] = [
  { kind: 'rock', x: 340, w: 28, h: 22, baseX: 340, span: 0, phase: 0 },
  { kind: 'log', x: 620, w: 46, h: 18, baseX: 620, span: 0, phase: 0 },
  { kind: 'post', x: 900, w: 16, h: 36, baseX: 900, span: 0, phase: 0 },
  { kind: 'rock', x: 1420, w: 30, h: 24, baseX: 1420, span: 0, phase: 0 },
  { kind: 'roller', x: 1680, w: 26, h: 26, baseX: 1680, span: 48, phase: 0.2 },
  { kind: 'log', x: 1940, w: 50, h: 18, baseX: 1940, span: 0, phase: 0 },
  { kind: 'post', x: 2460, w: 16, h: 38, baseX: 2460, span: 0, phase: 0 },
  { kind: 'rock', x: 2720, w: 32, h: 24, baseX: 2720, span: 0, phase: 0 },
  { kind: 'roller', x: 2980, w: 26, h: 26, baseX: 2980, span: 50, phase: 1.1 },
  { kind: 'log', x: 3500, w: 48, h: 20, baseX: 3500, span: 0, phase: 0 },
  { kind: 'post', x: 3760, w: 16, h: 36, baseX: 3760, span: 0, phase: 0 },
  { kind: 'rock', x: 4020, w: 30, h: 24, baseX: 4020, span: 0, phase: 0 },
  { kind: 'roller', x: 4520, w: 26, h: 26, baseX: 4520, span: 36, phase: 1.8 },
];

const GOAL_X = 4620;

function inGap(x: number): boolean {
  return GAPS.some((gap) => x > gap.from && x < gap.to);
}

function bumpAt(x: number): number {
  if (x > 460 && x < 580) {
    return Math.sin((x - 460) / 14) * 7;
  }
  if (x > 1460 && x < 1600) {
    return Math.sin((x - 1460) / 12) * 8;
  }
  if (x > 2520 && x < 2660) {
    return Math.sin((x - 2520) / 13) * 7;
  }
  if (x > 3560 && x < 3700) {
    return Math.sin((x - 3560) / 12) * 8;
  }
  if (x > 4060 && x < 4200) {
    return Math.sin((x - 4060) / 13) * 7;
  }
  return 0;
}

function heightAt(x: number): number | null {
  if (x < 0 || x > WORLD_W || inGap(x)) {
    return null;
  }
  for (let i = 0; i < TRAIL.length - 1; i += 1) {
    const [x0, y0] = TRAIL[i];
    const [x1, y1] = TRAIL[i + 1];
    if (x >= x0 && x <= x1) {
      const t = x1 === x0 ? 0 : (x - x0) / (x1 - x0);
      return y0 + (y1 - y0) * t + bumpAt(x);
    }
  }
  return TRAIL[TRAIL.length - 1][1] + bumpAt(x);
}

function slopeAt(x: number): number {
  const left = heightAt(x - 8);
  const right = heightAt(x + 8);
  if (left == null || right == null) {
    return 0;
  }
  return (right - left) / 16;
}

@Component({
  selector: 'app-ridge-ride',
  standalone: true,
  templateUrl: './ridge-ride.html',
  styleUrl: './ridge-ride.scss',
})
export class RidgeRide {
  private readonly destroyRef = inject(DestroyRef);
  private readonly canvasRef = viewChild<ElementRef<HTMLCanvasElement>>('board');

  readonly status = signal<GameStatus>('ready');
  readonly score = signal(0);
  readonly topScore = signal(0);
  readonly lives = signal(3);
  readonly message = signal('Press Start, then ride the cream adventure bike to the finish.');

  private ctx: CanvasRenderingContext2D | null = null;
  private frame = 0;
  private lastTime = 0;
  private running = false;
  private keys = { left: false, right: false, jump: false };
  private bike = { x: 72, y: 300, vx: 0, vy: 0, angle: 0, spin: 0, onGround: true };
  private camera = 0;
  private invuln = 0;
  private safeX = 72;
  private elapsed = 0;
  private prevSlope = 0;
  private jumpBuffer = 0;
  private coyote = 0;
  private cleared = new Set<number>();
  private dust: Array<{ x: number; y: number; life: number }> = [];

  constructor() {
    afterNextRender(() => this.mount());
    this.destroyRef.onDestroy(() => this.unmount());
  }

  start(): void {
    this.resetRun();
    this.status.set('playing');
    this.message.set('Ride the trail. Jump the bumps, rocks, logs, and gaps.');
    this.running = true;
    this.lastTime = 0;
    this.canvasRef()?.nativeElement.focus();
    this.loop(performance.now());
  }

  hold(control: 'left' | 'right' | 'jump', pressed: boolean): void {
    this.keys[control] = pressed;
  }

  jump(): void {
    this.jumpBuffer = 0.14;
    this.tryJump();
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
    this.placeOnTrail();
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
      if (down) {
        this.jumpBuffer = 0.14;
        this.tryJump();
      }
    }
  }

  private resetRun(): void {
    this.bike = { x: 72, y: 300, vx: 0, vy: 0, angle: 0, spin: 0, onGround: true };
    this.camera = 0;
    this.invuln = 0;
    this.safeX = 72;
    this.elapsed = 0;
    this.prevSlope = 0;
    this.jumpBuffer = 0;
    this.coyote = 0;
    this.cleared = new Set<number>();
    this.dust = [];
    this.lives.set(3);
    this.score.set(0);
    this.keys = { left: false, right: false, jump: false };
    this.placeOnTrail();
  }

  private placeOnTrail(): void {
    const ground = heightAt(this.bike.x);
    if (ground != null) {
      this.bike.y = ground - WHEEL_R - 2;
      this.bike.angle = Math.atan(slopeAt(this.bike.x));
      this.bike.onGround = true;
    }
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

  private tryJump(): void {
    if (this.status() !== 'playing' || (!this.bike.onGround && this.coyote <= 0)) {
      return;
    }
    this.bike.vy = JUMP_SPEED;
    this.bike.onGround = false;
    this.coyote = 0;
    this.jumpBuffer = 0;
  }

  private step(dt: number): void {
    this.elapsed += dt;
    this.invuln = Math.max(0, this.invuln - dt);
    this.jumpBuffer = Math.max(0, this.jumpBuffer - dt);
    this.coyote = this.bike.onGround ? 0.1 : Math.max(0, this.coyote - dt);
    for (const hurdle of HURDLES) {
      if (hurdle.kind === 'roller') {
        hurdle.x = hurdle.baseX + Math.sin(this.elapsed * 1.5 + hurdle.phase) * hurdle.span;
      }
    }

    const bike = this.bike;
    if (this.keys.right) {
      bike.vx += ACCEL * dt;
    } else if (this.keys.left) {
      bike.vx -= BRAKE * dt;
    } else {
      const drag = DRAG * dt;
      if (bike.vx > 0) {
        bike.vx = Math.max(0, bike.vx - drag);
      } else if (bike.vx < 0) {
        bike.vx = Math.min(0, bike.vx + drag);
      }
    }
    bike.vx = Math.max(-REVERSE_SPEED, Math.min(MAX_SPEED, bike.vx));
    if (this.keys.jump || this.jumpBuffer > 0) {
      this.tryJump();
    }

    bike.vy += GRAVITY * dt;
    bike.x = Math.max(28, Math.min(WORLD_W - 28, bike.x + bike.vx * dt));
    bike.y += bike.vy * dt;
    bike.spin += (bike.vx / WHEEL_R) * dt;

    this.followTrail(dt);

    if (bike.y > VIEW_H + 50) {
      this.crash(true);
    }

    if (this.invuln === 0) {
      for (const hurdle of HURDLES) {
        if (this.hitsHurdle(hurdle)) {
          this.crash(false);
          break;
        }
      }
    }

    HURDLES.forEach((hurdle, index) => {
      if (bike.x > hurdle.x + hurdle.w && !this.cleared.has(index)) {
        this.cleared.add(index);
      }
    });

    const ground = heightAt(bike.x);
    if (bike.onGround && ground != null) {
      this.safeX = bike.x;
    }

    if (bike.onGround && Math.abs(bike.vx) > 40 && this.dust.length < 18) {
      this.dust.push({ x: bike.x - 18, y: bike.y + WHEEL_R, life: 0.35 });
    }
    this.dust = this.dust
      .map((puff) => ({ ...puff, x: puff.x - 28 * dt, y: puff.y - 10 * dt, life: puff.life - dt }))
      .filter((puff) => puff.life > 0);

    this.camera = Math.max(0, Math.min(WORLD_W - VIEW_W, bike.x - 280));
    const liveScore = Math.floor(bike.x / 8) + this.cleared.size * 45;
    this.score.set(liveScore);
    this.remember(liveScore);

    if (bike.x >= GOAL_X) {
      const finish = liveScore + this.lives() * 120 + Math.max(0, 420 - Math.floor(this.elapsed * 4));
      this.score.set(finish);
      this.remember(finish);
      this.status.set('won');
      this.message.set('Finish reached. Start again to beat this session score.');
      this.running = false;
    }
  }

  private followTrail(dt: number): void {
    const bike = this.bike;
    const ground = heightAt(bike.x);
    const slope = slopeAt(bike.x);
    if (ground == null) {
      bike.onGround = false;
      bike.angle += ((this.keys.left ? -0.7 : 0) + (this.keys.right ? 0.45 : 0) - bike.angle) * Math.min(1, dt * 4);
      this.prevSlope = slope;
      return;
    }

    const restY = ground - WHEEL_R - 2;
    const previousY = bike.y - bike.vy * dt;
    const leavingCrest = bike.onGround && this.prevSlope < -0.22 && slope > -0.05 && bike.vx > 150;
    if (leavingCrest) {
      bike.onGround = false;
      bike.vy = Math.min(bike.vy, this.prevSlope * bike.vx * 0.55);
    }

    const crossedTrail = bike.vy >= 0 && previousY <= restY + 10 && bike.y >= restY - 2;
    if (crossedTrail || bike.y > restY + 1) {
      bike.y = restY;
      bike.vy = 0;
      bike.onGround = true;
    } else if (bike.onGround && bike.y >= restY - 12) {
      bike.y = restY;
      bike.vy = 0;
    } else if (bike.y < restY - 2) {
      bike.onGround = false;
    }

    if (bike.onGround) {
      const target = Math.atan(slope);
      bike.angle += (target - bike.angle) * Math.min(1, dt * 10);
    } else {
      const lean = (this.keys.left ? -0.55 : 0) + (this.keys.right ? 0.35 : 0);
      bike.angle += (lean - bike.angle) * Math.min(1, dt * 3);
    }
    this.prevSlope = slope;
  }

  private hitsHurdle(hurdle: Hurdle): boolean {
    const ground = heightAt(hurdle.x + hurdle.w / 2);
    if (ground == null) {
      return false;
    }
    const box = {
      x: hurdle.x,
      y: ground - hurdle.h,
      w: hurdle.w,
      h: hurdle.h,
    };
    const bikeBox = {
      x: this.bike.x - BIKE_W / 2,
      y: this.bike.y - BIKE_H + 10,
      w: BIKE_W,
      h: BIKE_H,
    };
    return (
      bikeBox.x < box.x + box.w &&
      bikeBox.x + bikeBox.w > box.x &&
      bikeBox.y < box.y + box.h &&
      bikeBox.y + bikeBox.h > box.y + 4
    );
  }

  private crash(fell: boolean): void {
    const lives = this.lives() - 1;
    this.lives.set(lives);
    if (lives <= 0) {
      this.status.set('lost');
      this.message.set('Out of lives. Start again and try for the finish.');
      this.running = false;
      this.remember(this.score());
      return;
    }
    this.bike.x = fell ? this.safeX : Math.max(48, this.bike.x - 64);
    this.bike.vx = 0;
    this.bike.vy = 0;
    this.placeOnTrail();
    this.invuln = 1.15;
    this.message.set(fell ? 'You left the trail. One life used.' : 'Hit a hurdle. One life used.');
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

    this.drawHills(ctx, camera, 0.22, '#dbe7ff', 214, 46);
    this.drawHills(ctx, camera, 0.42, '#c7d7fb', 248, 34);
    this.drawTrail(ctx, camera);
    this.drawHurdles(ctx, camera);
    this.drawGoal(ctx, camera);
    this.drawDust(ctx, camera);
    this.drawBike(ctx, camera);

    if (this.status() !== 'playing') {
      ctx.fillStyle = 'rgba(255, 255, 255, 0.78)';
      ctx.fillRect(24, 24, 250, 64);
      ctx.fillStyle = '#12141a';
      ctx.font = '600 28px "Space Grotesk", sans-serif';
      const label = this.status() === 'won' ? 'Finish reached' : this.status() === 'lost' ? 'Ride over' : 'Ridge Ride';
      ctx.fillText(label, 40, 66);
    }
  }

  private drawHills(
    ctx: CanvasRenderingContext2D,
    camera: number,
    parallax: number,
    color: string,
    base: number,
    amp: number,
  ): void {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(0, VIEW_H);
    for (let x = 0; x <= VIEW_W; x += 16) {
      const world = x + camera * parallax;
      const y = base - Math.sin(world / 90) * amp - Math.sin(world / 38) * (amp * 0.35);
      ctx.lineTo(x, y);
    }
    ctx.lineTo(VIEW_W, VIEW_H);
    ctx.closePath();
    ctx.fill();
  }

  private drawTrail(ctx: CanvasRenderingContext2D, camera: number): void {
    const start = Math.max(0, Math.floor(camera) - 8);
    const end = Math.min(WORLD_W, Math.ceil(camera + VIEW_W) + 8);

    ctx.fillStyle = '#d6b48a';
    let fillStart: number | null = null;
    const flush = (from: number, to: number) => {
      ctx.beginPath();
      ctx.moveTo(from - camera, heightAt(from) ?? VIEW_H);
      for (let x = from; x <= to; x += 4) {
        ctx.lineTo(x - camera, heightAt(x) ?? VIEW_H);
      }
      ctx.lineTo(to - camera, VIEW_H);
      ctx.lineTo(from - camera, VIEW_H);
      ctx.closePath();
      ctx.fill();
    };
    for (let x = start; x <= end; x += 4) {
      const open = heightAt(x) != null;
      if (open && fillStart == null) {
        fillStart = x;
      } else if (!open && fillStart != null) {
        flush(fillStart, x - 4);
        fillStart = null;
      }
    }
    if (fillStart != null) {
      flush(fillStart, end);
    }

    ctx.strokeStyle = '#2563eb';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    let drawing = false;
    for (let x = start; x <= end; x += 3) {
      const y = heightAt(x);
      if (y == null) {
        if (drawing) {
          ctx.stroke();
          ctx.beginPath();
          drawing = false;
        }
        continue;
      }
      const sx = x - camera;
      if (!drawing) {
        ctx.moveTo(sx, y);
        drawing = true;
      } else {
        ctx.lineTo(sx, y);
      }
    }
    if (drawing) {
      ctx.stroke();
    }

    ctx.strokeStyle = 'rgba(37, 99, 235, 0.28)';
    ctx.lineWidth = 1;
    for (let x = start - (start % 28); x < end; x += 28) {
      const y = heightAt(x);
      if (y == null) {
        continue;
      }
      ctx.beginPath();
      ctx.moveTo(x - camera, y + 8);
      ctx.lineTo(x - camera + 10, y + 16);
      ctx.stroke();
    }
  }

  private drawHurdles(ctx: CanvasRenderingContext2D, camera: number): void {
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    for (const hurdle of HURDLES) {
      const ground = heightAt(hurdle.x + hurdle.w / 2);
      if (ground == null) {
        continue;
      }
      const x = hurdle.x - camera;
      const y = ground - hurdle.h;
      ctx.strokeStyle = '#1d4ed8';
      ctx.fillStyle = 'rgba(37, 99, 235, 0.08)';
      ctx.lineWidth = 2;
      if (hurdle.kind === 'rock') {
        ctx.beginPath();
        ctx.moveTo(x + 4, ground);
        ctx.lineTo(x + hurdle.w * 0.28, y + 6);
        ctx.lineTo(x + hurdle.w * 0.62, y);
        ctx.lineTo(x + hurdle.w - 2, y + 10);
        ctx.lineTo(x + hurdle.w - 4, ground);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      } else if (hurdle.kind === 'log') {
        ctx.beginPath();
        ctx.roundRect(x, y + 2, hurdle.w, hurdle.h - 2, 8);
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(x + 10, y + 6);
        ctx.lineTo(x + hurdle.w - 10, y + hurdle.h - 4);
        ctx.stroke();
      } else if (hurdle.kind === 'post') {
        ctx.beginPath();
        ctx.moveTo(x + hurdle.w / 2, ground);
        ctx.lineTo(x + hurdle.w / 2, y);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(x, y + 8);
        ctx.lineTo(x + hurdle.w, y);
        ctx.stroke();
      } else {
        ctx.beginPath();
        ctx.arc(x + hurdle.w / 2, ground - hurdle.h / 2, hurdle.h / 2, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(x + 4, ground - hurdle.h / 2);
        ctx.lineTo(x + hurdle.w - 4, ground - hurdle.h / 2);
        ctx.stroke();
      }
    }
  }

  private drawGoal(ctx: CanvasRenderingContext2D, camera: number): void {
    const ground = heightAt(GOAL_X) ?? 332;
    const x = GOAL_X - camera;
    ctx.strokeStyle = '#2563eb';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(x, ground);
    ctx.lineTo(x, ground - 96);
    ctx.stroke();
    ctx.fillStyle = '#2563eb';
    ctx.beginPath();
    ctx.moveTo(x, ground - 96);
    ctx.lineTo(x + 52, ground - 80);
    ctx.lineTo(x, ground - 64);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = '600 11px Inter, sans-serif';
    ctx.fillText('GO', x + 10, ground - 76);
  }

  private drawDust(ctx: CanvasRenderingContext2D, camera: number): void {
    ctx.fillStyle = 'rgba(37, 99, 235, 0.18)';
    for (const puff of this.dust) {
      ctx.beginPath();
      ctx.arc(puff.x - camera, puff.y, 3 + (0.35 - puff.life) * 8, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  private drawBike(ctx: CanvasRenderingContext2D, camera: number): void {
    const bike = this.bike;
    const blink = this.invuln > 0 && Math.floor(this.invuln * 12) % 2 === 0;
    ctx.save();
    ctx.translate(bike.x - camera, bike.y);
    ctx.rotate(bike.angle);
    ctx.globalAlpha = blink ? 0.4 : 1;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    const rear = { x: -20, y: 10 };
    const front = { x: 24, y: 10 };
    this.drawWheel(ctx, rear.x, rear.y, bike.spin);
    this.drawWheel(ctx, front.x, front.y, bike.spin);

    ctx.fillStyle = '#efe4cc';
    ctx.strokeStyle = '#3f3428';
    ctx.lineWidth = 1.8;

    ctx.beginPath();
    ctx.moveTo(-26, 2);
    ctx.quadraticCurveTo(-22, -8, -10, -4);
    ctx.lineTo(-8, 2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(16, -2);
    ctx.quadraticCurveTo(24, -12, 34, -4);
    ctx.lineTo(30, 2);
    ctx.quadraticCurveTo(22, -2, 16, -2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(-18, 8);
    ctx.lineTo(-8, -8);
    ctx.lineTo(8, -10);
    ctx.lineTo(16, 2);
    ctx.lineTo(8, 10);
    ctx.lineTo(-6, 10);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#f6edd9';
    ctx.beginPath();
    ctx.moveTo(-8, -12);
    ctx.quadraticCurveTo(2, -24, 14, -14);
    ctx.quadraticCurveTo(6, -8, -8, -12);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = '#2563eb';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-4, -16);
    ctx.quadraticCurveTo(4, -20, 10, -15);
    ctx.stroke();

    ctx.fillStyle = '#e7d7b4';
    ctx.strokeStyle = '#3f3428';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(-18, -10);
    ctx.quadraticCurveTo(-8, -18, 4, -12);
    ctx.lineTo(2, -8);
    ctx.quadraticCurveTo(-8, -12, -16, -7);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(14, -12);
    ctx.lineTo(18, 8);
    ctx.moveTo(18, 8);
    ctx.lineTo(24, 8);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(16, -16);
    ctx.lineTo(12, -28);
    ctx.lineTo(20, -30);
    ctx.lineTo(22, -18);
    ctx.closePath();
    ctx.fillStyle = 'rgba(186, 214, 232, 0.55)';
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = '#3f3428';
    ctx.beginPath();
    ctx.moveTo(14, -20);
    ctx.lineTo(26, -22);
    ctx.lineTo(30, -16);
    ctx.stroke();

    ctx.fillStyle = '#f8f1de';
    ctx.beginPath();
    ctx.arc(24, -12, 3.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(-2, 6);
    ctx.quadraticCurveTo(6, 14, 16, 8);
    ctx.stroke();

    ctx.fillStyle = '#c4b08a';
    ctx.fillRect(-8, 8, 16, 3);

    this.drawRider(ctx);
    ctx.restore();
  }

  private drawRider(ctx: CanvasRenderingContext2D): void {
    ctx.strokeStyle = '#2c261f';
    ctx.lineWidth = 1.7;
    ctx.fillStyle = '#3d4a3a';
    ctx.beginPath();
    ctx.moveTo(-8, -16);
    ctx.quadraticCurveTo(-2, -28, 8, -22);
    ctx.lineTo(10, -14);
    ctx.quadraticCurveTo(0, -12, -8, -16);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = '#2c261f';
    ctx.beginPath();
    ctx.moveTo(6, -20);
    ctx.quadraticCurveTo(16, -22, 24, -20);
    ctx.stroke();

    ctx.fillStyle = '#2f382c';
    ctx.beginPath();
    ctx.moveTo(-4, -14);
    ctx.lineTo(2, -2);
    ctx.lineTo(8, -4);
    ctx.lineTo(4, -16);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(-10, -8);
    ctx.lineTo(-6, 4);
    ctx.lineTo(0, 2);
    ctx.stroke();

    ctx.fillStyle = '#f3e6c4';
    ctx.beginPath();
    ctx.ellipse(0, -34, 8.5, 9.5, -0.15, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#1f2933';
    ctx.beginPath();
    ctx.moveTo(2, -38);
    ctx.quadraticCurveTo(10, -36, 9, -30);
    ctx.quadraticCurveTo(4, -31, 2, -34);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = '#2563eb';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(-6, -36);
    ctx.quadraticCurveTo(0, -40, 6, -35);
    ctx.stroke();
  }

  private drawWheel(ctx: CanvasRenderingContext2D, x: number, y: number, spin: number): void {
    ctx.fillStyle = '#2a2d33';
    ctx.strokeStyle = '#2a2d33';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(x, y, WHEEL_R, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#efe4cc';
    ctx.beginPath();
    ctx.arc(x, y, WHEEL_R - 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#3f3428';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(x, y, 3.5, 0, Math.PI * 2);
    ctx.stroke();
    for (let i = 0; i < 6; i += 1) {
      const a = spin + (Math.PI / 3) * i;
      ctx.beginPath();
      ctx.moveTo(x + Math.cos(a) * 4, y + Math.sin(a) * 4);
      ctx.lineTo(x + Math.cos(a) * (WHEEL_R - 5), y + Math.sin(a) * (WHEEL_R - 5));
      ctx.stroke();
    }
    ctx.strokeStyle = '#2a2d33';
    ctx.lineWidth = 1.4;
    for (let i = 0; i < 8; i += 1) {
      const a = spin + (Math.PI / 4) * i;
      ctx.beginPath();
      ctx.moveTo(x + Math.cos(a) * (WHEEL_R - 1), y + Math.sin(a) * (WHEEL_R - 1));
      ctx.lineTo(x + Math.cos(a) * (WHEEL_R + 1.5), y + Math.sin(a) * (WHEEL_R + 1.5));
      ctx.stroke();
    }
  }
}
