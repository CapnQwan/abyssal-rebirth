import { describe, expect, it } from 'vitest';

import { fixedClockBuilder } from '../fixedClock.js';

interface Config {
  refreshRate: number;
  deltaTimeMs: number;
  deltaTime: number;
}

function createConfig(refreshRate: number): Config {
  return { refreshRate, deltaTimeMs: 1000 / refreshRate, deltaTime: 1 / refreshRate };
}

const CONFIGS = [
  createConfig(30),
  createConfig(60),
  createConfig(120),
  createConfig(1),
  createConfig(999999),
];
const INVALID_CONFIGS = [
  createConfig(0),
  createConfig(-1),
  createConfig(1.5),
  createConfig(Infinity),
  createConfig(NaN),
];

describe('fixedClock', () => {
  /** Construction */
  it.each(INVALID_CONFIGS)(
    'should throw an error if the refresh rate is not a positive integer',
    (config) => {
      expect(() => fixedClockBuilder(config.refreshRate)()).toThrow(RangeError);
    }
  );

  it.each(CONFIGS)(
    'should return the correct fixed deltaTime based on the refresh rate',
    (config) => {
      expect(fixedClockBuilder(config.refreshRate)().deltaTime).toBe(config.deltaTime);
    }
  );

  it.each(CONFIGS)(
    'should return the correct fixed deltaTimeMs based on the refresh rate',
    (config) => {
      expect(fixedClockBuilder(config.refreshRate)().deltaTimeMs).toBe(config.deltaTimeMs);
    }
  );

  it.each(CONFIGS)('should return an elapsedTime of 0 after clock creation', (config) => {
    expect(fixedClockBuilder(config.refreshRate)().elapsedTime).toBe(0);
  });

  /** start() */

  it.each(CONFIGS)('should return an elapsedTime of 0 after calling start()', (config) => {
    const clock = fixedClockBuilder(config.refreshRate)();
    for (let i = 0; i < 10; i++) clock.tick();
    clock.start();
    expect(clock.elapsedTime).toBe(0);
  });

  it.each(CONFIGS)('should return a fixed deltaTime after calling start()', (config) => {
    const clock = fixedClockBuilder(config.refreshRate)();
    for (let i = 0; i < 10; i++) clock.tick();
    clock.start();
    expect(clock.deltaTime).toBe(config.deltaTime);
  });

  it.each(CONFIGS)('should return a fixed deltaTimeMs after calling start()', (config) => {
    const clock = fixedClockBuilder(config.refreshRate)();
    for (let i = 0; i < 10; i++) clock.tick();
    clock.start();
    expect(clock.deltaTimeMs).toBe(config.deltaTimeMs);
  });

  /** tick() */

  it.each(CONFIGS)('should return the correct elapsedTime after calling tick()', (config) => {
    const clock = fixedClockBuilder(config.refreshRate)();
    for (let i = 0; i < 10; i++) {
      if (i > 0) clock.tick();
      expect(clock.elapsedTime).approximately(config.deltaTimeMs * i, 0.001);
    }
  });

  it.each(CONFIGS)('should return a fixed deltaTime after each tick', (config) => {
    const clock = fixedClockBuilder(config.refreshRate)();
    for (let i = 0; i < 10; i++) expect(clock.deltaTime).toBe(config.deltaTime);
  });

  it.each(CONFIGS)('should return a fixed deltaTimeMs after each tick', (config) => {
    const clock = fixedClockBuilder(config.refreshRate)();
    for (let i = 0; i < 10; i++) expect(clock.deltaTimeMs).toBe(config.deltaTimeMs);
  });

  it.each(CONFIGS)(
    'should return a the correct elapsedTime after calling tick() then start() then ticking again',
    (config) => {
      const clock = fixedClockBuilder(config.refreshRate)();
      for (let i = 0; i < 10; i++) {
        if (i > 0) clock.tick();
        expect(clock.elapsedTime).approximately(config.deltaTimeMs * i, 0.001);
      }
      clock.start();
      for (let i = 0; i < 10; i++) {
        if (i > 0) clock.tick();
        expect(clock.elapsedTime).approximately(config.deltaTimeMs * i, 0.001);
      }
      clock.start();
      for (let i = 0; i < 10; i++) {
        if (i > 0) clock.tick();
        expect(clock.elapsedTime).approximately(config.deltaTimeMs * i, 0.001);
      }
    }
  );
});
