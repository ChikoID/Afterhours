import { describe, expect, it } from "vitest";
import { Walker, dragDirection } from "./movement";

const spawn = { x: 12, y: 9 };
function advance(w: Walker, from: number, until: number, frame = 10) {
  for (let t = from + frame; t <= until; t += frame) w.advance(t, frame);
}

describe("Commons locomotion", () => {
  it("holds position during delayed or rejected input and ignores cosmetic updates", () => {
    const w = new Walker(spawn);
    advance(w, 0, 1000);
    expect(w.x).toBe(12);
    w.receive({x:13,y:9},1000);
    advance(w,1000,1100);
    expect(w.x).toBeGreaterThan(12);
    w.receive({x:13,y:9},1100);
    advance(w,1100,2200);
    expect(w.x).toBeCloseTo(13);
    expect(w.speed).toBeLessThan(0.04);
  });

  it("keeps remote movement monotonic through jitter and a stop", () => {
    const w = new Walker(spawn);
    const arrivals = new Map([[16,13], [192,14], [544,15], [672,16]]);
    for (let time = 16; time <= 1280; time += 16) {
      const position = arrivals.get(time);
      if (position !== undefined) w.receive({x:position,y:9},time);
      const previous = w.x;
      w.advance(time,16);
      expect(w.x).toBeGreaterThanOrEqual(previous);
      expect(w.x).toBeLessThanOrEqual(16);
    }
    expect(w.x).toBeCloseTo(16);
    w.receive({x:22,y:9},1300);
    expect(w.x).toBe(22);
  });

  it("keeps run speed consistent on slower displays", () => {
    const samples = [5, 10, 30].map(frame=>{
      const w = new Walker(spawn);
      w.receive({x:13,y:9},0);
      advance(w,0,150,frame);
      expect(w.speed).toBeGreaterThan(4.2);
      return w.x;
    });
    expect(Math.max(...samples)-Math.min(...samples)).toBeLessThan(0.1);
  });

  it("keeps confirmed steps monotonic across uneven frames", () => {
    const w = new Walker(spawn);
    let now = 0;
    for (let tile = 13; tile <= 17; tile++) {
      w.receive({x:tile,y:9},now);
      for (const delta of [16, 32, 58, 16, 48]) {
        const previous = w.x;
        now += delta;
        w.advance(now,delta);
        expect(w.x).toBeGreaterThanOrEqual(previous);
        expect(w.x).toBeLessThanOrEqual(tile);
        expect(w.y).toBe(9);
      }
    }
    advance(w,now,now+800);
    expect(w.x).toBeCloseTo(17);
  });

  it("ignores thumb jitter and selects a cardinal direction",()=>{
    expect(dragDirection(5,4)).toBeNull();
    expect(dragDirection(-20,8)).toBe("left");
    expect(dragDirection(2,20)).toBe("down");
  });
});
