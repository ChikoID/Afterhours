import { describe, expect, it } from "vitest";
import { Walker, dragDirection, runMs, walkMs } from "./movement";

const spawn = { x: 12, y: 9 };
function advance(w: Walker, from: number, until: number, frame = 10) {
  for (let t = from + frame; t <= until; t += frame) w.advance(t, frame);
}

describe("Commons locomotion", () => {
  it("predicts within one frame and keeps the current stride on acknowledgement", () => {
    const w = new Walker(spawn);
    expect(w.predict("up", 0, walkMs)).toBe(false);
    expect(w.predict("right", 0, walkMs)).toBe(true);
    advance(w, 0, 20);
    expect(w.x).toBeGreaterThan(12);
    advance(w, 20, 100);
    const x = w.x;
    w.receive({ x:13, y:9 }, 100, true);
    expect(w.x).toBe(x);
    advance(w, 100, 800);
    expect(w.x).toBeCloseTo(13);
    expect(w.y).toBe(9);
    expect(w.speed).toBeLessThan(0.04);
  });

  it("reconciles delayed replies and eases back after a dropped step", () => {
    const w = new Walker(spawn);
    w.predict("right", 0, runMs);
    advance(w,0,170);
    w.predict("down", 170, runMs);
    w.receive({x:13,y:9},220,true);
    advance(w,170,820);
    expect(w.y).toBeCloseTo(10);
    advance(w,820,910);
    expect(w.y).toBeGreaterThan(9);
    expect(w.y).toBeLessThan(10);
    advance(w,910,1400);
    expect(w.y).toBeCloseTo(9);
    expect(w.x).toBeCloseTo(13);
  });

  it("bounds remote extrapolation and only snaps large corrections", () => {
    const w = new Walker(spawn);
    w.receive({x:13,y:9},0,false);
    advance(w,0,170);
    w.receive({x:14,y:9},170,false);
    advance(w,170,420);
    expect(w.x).toBeGreaterThan(14);
    expect(w.x).toBeLessThan(14.15);
    advance(w,420,800);
    expect(w.x).toBeCloseTo(14);
    w.receive({x:20,y:9},810,false);
    expect(w.x).toBe(20);
  });

  it("keeps run speed consistent on slower displays", () => {
    const samples = [5, 10, 30].map(frame=>{
      const w = new Walker(spawn);
      w.predict("right",0,runMs);
      advance(w,0,150,frame);
      expect(w.speed).toBeGreaterThan(4.2);
      return w.x;
    });
    expect(Math.max(...samples)-Math.min(...samples)).toBeLessThan(0.1);
  });

  it("ignores thumb jitter and selects a cardinal direction",()=>{
    expect(dragDirection(5,4)).toBeNull();
    expect(dragDirection(-20,8)).toBe("left");
    expect(dragDirection(2,20)).toBe("down");
  });
});
