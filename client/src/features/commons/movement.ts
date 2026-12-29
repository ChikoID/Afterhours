import { directions, stepMs, tile, type Direction } from "@afterhours/matrix";

type Point = { x: number; y: number };
export const runMs = stepMs + 20;
export const walkMs = 245;

export function dragDirection(dx: number, dy: number): Direction | null {
  if (Math.hypot(dx, dy) < 10) return null;
  return Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? "left" : "right") : (dy < 0 ? "up" : "down");
}

function free(x: number, y: number) {
  const kind = tile(x, y);
  return kind === "grass" || kind === "path";
}

function distance(a: Point, b: Point) {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

const mix = (a: number, b: number, weight: number) => a + (b - a) * weight;

// World coordinates stay in tiles. Only the renderer converts them to pixels.
export class Walker {
  x: number;
  y: number;
  speed = 0;
  phase = 0;
  turn = 0;
  back = 0;
  private faceX = 0;
  private faceY = 1;
  private vx = 0;
  private vy = 0;
  private origin: Point;
  private target: Point;
  private confirmed: Point;
  private pending: (Point & { time: number })[] = [];
  private started = 0;
  private duration = walkMs;
  private lastUpdate = -Infinity;
  private lead = false;

  constructor(point: Point) {
    this.x = point.x;
    this.y = point.y;
    this.origin = this.target = this.confirmed = point;
  }

  private travel(point: Point, now: number, duration: number, lead = false) {
    if (distance(this, point) > 3.5) {
      this.x = point.x;
      this.y = point.y;
      this.vx = this.vy = this.speed = 0;
    }
    this.origin = this.sample(now);
    if (distance(this.origin, point) > 3.5) this.origin = point;
    this.target = point;
    this.started = now;
    this.duration = duration;
    this.lead = lead;
  }

  predict(direction: Direction, now: number, duration: number) {
    const [dx, dy] = directions[direction];
    this.faceX = dx;
    this.faceY = dy;
    const x = this.target.x + dx, y = this.target.y + dy;
    if (!free(x,y) || this.pending.length >= 3) return false;
    const point = { x, y, time: now };
    this.pending.push(point);
    this.travel(point, now, duration);
    return true;
  }

  receive(point: Point, now: number, local: boolean) {
    // Cosmetic updates share the presence channel and must not restart a stride.
    if (!distance(point, this.confirmed)) return;
    const dx = point.x - this.confirmed.x, dy = point.y - this.confirmed.y;
    this.confirmed = point;
    if (local) {
      const index = this.pending.findIndex(p => !distance(p, point));
      if (index >= 0) {
        this.pending.splice(0, index + 1);
        return;
      }
      this.pending.length = 0;
    }
    this.faceX = Math.sign(dx);
    this.faceY = Math.sign(dy);
    const gap = now - this.lastUpdate;
    this.lastUpdate = now;
    const continuous = !local && gap < 300 && Math.abs(dx) + Math.abs(dy) === 1;
    this.travel(point, now, continuous ? Math.max(stepMs, Math.min(walkMs, gap)) : runMs,
      continuous && free(point.x + dx, point.y + dy));
  }

  private sample(now: number) {
    const t = Math.max(0, (now - this.started) / this.duration);
    // Bridge short network jitter, then ease back to the last known tile.
    const extra = this.lead && t > 1 ? Math.max(0, Math.min(t-1, 0.14, (1.7-t)*0.25)) : 0;
    const weight = Math.min(t, 1) + extra;
    return { x: mix(this.origin.x, this.target.x, weight), y: mix(this.origin.y, this.target.y, weight) };
  }

  advance(now: number, delta: number) {
    if (this.pending.length && now - this.pending[0].time > 650) {
      this.pending.length = 0;
      this.travel(this.confirmed, now, runMs);
    }
    const goal = this.sample(now);
    // Exact critically damped spring integration, stable across 30/60/120 Hz.
    const dt = Math.min(delta, 80) / 1000;
    const k = 46, decay = Math.exp(-k * dt);
    const dx = this.x - goal.x, dy = this.y - goal.y;
    const ax = this.vx + k * dx, ay = this.vy + k * dy;
    const x = goal.x + (dx + ax * dt) * decay;
    const y = goal.y + (dy + ay * dt) * decay;
    this.vx = (this.vx - k * ax * dt) * decay;
    this.vy = (this.vy - k * ay * dt) * decay;
    const stride = Math.hypot(x - this.x, y - this.y);
    this.x = x;
    this.y = y;
    this.phase += stride * Math.PI;
    this.speed = mix(this.speed, Math.hypot(this.vx,this.vy), 1 - Math.exp(-dt * 18));
    this.turn = mix(this.turn, this.faceX, 1 - Math.exp(-dt * 24));
    this.back = mix(this.back, this.faceY < 0 ? 1 : 0, 1 - Math.exp(-dt * 24));
  }
}
