import { stepMs, type Direction } from "@afterhours/matrix";

type Point = { x: number; y: number };
export const runMs = stepMs + 20;
export const walkMs = 245;

export function dragDirection(dx: number, dy: number): Direction | null {
  if (Math.hypot(dx, dy) < 10) return null;
  return Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? "left" : "right") : (dy < 0 ? "up" : "down");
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
  private origin: Point;
  private target: Point;
  private started = 0;
  private duration = walkMs;
  private lastUpdate = -Infinity;

  constructor(point: Point) {
    this.x = point.x;
    this.y = point.y;
    this.origin = this.target = point;
  }

  private travel(point: Point, now: number, duration: number) {
    if (distance(this, point) > 3.5) {
      this.x = point.x;
      this.y = point.y;
      this.speed = 0;
      this.origin = point;
    } else {
      this.origin = this.sample(now);
    }
    this.target = point;
    this.started = now;
    this.duration = duration;
  }

  receive(point: Point, now: number) {
    // Cosmetic updates share the presence channel and must not restart a stride.
    if (!distance(point, this.target)) return;
    const dx = point.x - this.target.x, dy = point.y - this.target.y;
    this.faceX = Math.sign(dx);
    this.faceY = Math.sign(dy);
    const gap = now - this.lastUpdate;
    this.lastUpdate = now;
    const continuous = gap < 300 && Math.abs(dx) + Math.abs(dy) === 1;
    this.travel(point, now, continuous ? Math.max(stepMs, Math.min(walkMs, gap)) : runMs);
  }

  private sample(now: number) {
    const weight = Math.max(0, Math.min(1, (now - this.started) / this.duration));
    return { x: mix(this.origin.x, this.target.x, weight), y: mix(this.origin.y, this.target.y, weight) };
  }

  advance(now: number, delta: number) {
    const goal = this.sample(now);
    const dt = Math.max(0, Math.min(delta, 80)) / 1000;
    if (dt === 0) return;
    // Approach the sampled position without carrying momentum past it.
    const weight = 1 - Math.exp(-dt * 30);
    const x = mix(this.x, goal.x, weight);
    const y = mix(this.y, goal.y, weight);
    const stride = Math.hypot(x - this.x, y - this.y);
    this.x = x;
    this.y = y;
    this.phase += stride * Math.PI;
    this.speed = mix(this.speed, stride / dt, 1 - Math.exp(-dt * 18));
    this.turn = mix(this.turn, this.faceX, 1 - Math.exp(-dt * 24));
    this.back = mix(this.back, this.faceY < 0 ? 1 : 0, 1 - Math.exp(-dt * 24));
  }
}
