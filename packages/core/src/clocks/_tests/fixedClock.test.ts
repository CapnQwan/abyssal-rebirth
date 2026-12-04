import { lerp } from '@cult-frog/math';
import { describe, expect, it } from 'vitest';

import { fixedClockBuilder } from '../fixedClock.js';

import type { Clock } from '../_types/clock.js';

interface Config {
  refreshRate: number;
  deltaTimeMs: number;
  deltaTime: number;
}

function createConfig(refreshRate: number): Config {
  return { refreshRate, deltaTimeMs: 1000 / refreshRate, deltaTime: 1 / refreshRate };
}

const ONE_HOUR_IN_MS = 60 * 60 * 1000;
/**
 * Tolerance percentage for delta times both seconds and milliseconds
 * The clock should not drift more than a millisecond over the course of an hour
 */
const DT_TOLERANCE_PERCENTAGE: number = 1 / ONE_HOUR_IN_MS;

function createTolerance(deltaTime: number): number {
  return deltaTime * DT_TOLERANCE_PERCENTAGE;
}

/** Range of typical refresh rates for fixed clocks 1 to 244 */
const TYPICAL_RANGE = 244;

/** Number of random tests to run */
const RANDOM_TEST_COUNT = 50;

/** Minimum supported refresh rate */
const MIN_REFRESH_RATE: number = 1;

/** Maximum supported refresh rate */
const MAX_REFRESH_RATE: number = Number.MAX_SAFE_INTEGER;

const CONFIGS: Config[] = [
  ...Array.from({ length: TYPICAL_RANGE }, (_, i) => createConfig(i + 1)),
  ...Array.from({ length: RANDOM_TEST_COUNT }, () =>
    createConfig(Math.ceil(lerp(TYPICAL_RANGE, MAX_REFRESH_RATE, Math.random())))
  ),
  createConfig(MIN_REFRESH_RATE),
  createConfig(MAX_REFRESH_RATE),
];
const INVALID_CONFIGS = [
  createConfig(0),
  createConfig(-1),
  createConfig(1.5),
  createConfig(Infinity),
  createConfig(NaN),
  createConfig(Number.MIN_SAFE_INTEGER),
];

const MANY_TICKS = 10_000;

describe('fixedClockBuilder', () => {
  // @todo - add tests for fixedClockBuilder testing things like:
  // - what happens if it's used multiple times?
  // - Actually that's a really good point, should the factory or the class throw or both?
  // like to me they both should throw, only the facotry will be public I think but internally
  // if the clock gets used idk say for testing then they probably should both throw
  // - Is anything decided at build time that should be fixed from then on?
  // ^ not sure what this means exactly but we'll figure it out ^
  it('has no tests implemented yet', () => {
    expect(true).toBe(false);
  });
});

describe('fixedClock', () => {
  /** Construction */
  it.each(INVALID_CONFIGS)(
    'should throw an error if the refresh rate ($refreshRate) is not a positive integer',
    ({ refreshRate }) => {
      expect(() => fixedClockBuilder(refreshRate)()).toThrow(RangeError);
    }
  );

  it.each(CONFIGS)(
    'should return the correct fixed deltaTime of $deltaTime based on the refresh rate $refreshRate',
    ({ refreshRate, deltaTime }) => {
      expect(fixedClockBuilder(refreshRate)().deltaTime).approximately(
        deltaTime,
        createTolerance(deltaTime)
      );
    }
  );

  it.each(CONFIGS)(
    'should return the correct fixed deltaTimeMs of $deltaTimeMs based on the refresh rate $refreshRate',
    ({ refreshRate, deltaTimeMs }) => {
      expect(fixedClockBuilder(refreshRate)().deltaTimeMs).approximately(
        deltaTimeMs,
        createTolerance(deltaTimeMs)
      );
    }
  );

  it.each(CONFIGS)(
    'should return an elapsedTime of 0 after clock creation of $refreshRate',
    ({ refreshRate }) => {
      expect(fixedClockBuilder(refreshRate)().elapsedTime).toBe(0);
    }
  );

  /** reset() */

  it.each(CONFIGS)(
    'should return an elapsedTime of 0 after calling reset() on a new clock with a refresh rate of $refreshRate',
    ({ refreshRate }) => {
      const clock = fixedClockBuilder(refreshRate)();
      clock.reset();
      expect(clock.elapsedTime).toBe(0);
    }
  );

  it.each(CONFIGS)(
    'should return an elapsedTime of 0 after calling reset() on a already ticked clock with a refresh rate of $refreshRate',
    ({ refreshRate }) => {
      const clock = fixedClockBuilder(refreshRate)();
      for (let i = 0; i < 10; i++) clock.tick();
      clock.reset();
      expect(clock.elapsedTime).toBe(0);
    }
  );

  it.each(CONFIGS)(
    'should return a fixed deltaTime of $deltaTime after calling reset() on a new clock with a refresh rate of $refreshRate',
    ({ refreshRate, deltaTime }) => {
      const clock = fixedClockBuilder(refreshRate)();
      clock.reset();
      expect(clock.deltaTime).approximately(deltaTime, createTolerance(deltaTime));
    }
  );

  it.each(CONFIGS)(
    'should return a fixed deltaTime of $deltaTime after calling reset() on a already ticked clock with a refresh rate of $refreshRate',
    ({ refreshRate, deltaTime }) => {
      const clock = fixedClockBuilder(refreshRate)();
      for (let i = 0; i < 10; i++) clock.tick();
      clock.reset();
      expect(clock.deltaTime).approximately(deltaTime, createTolerance(deltaTime));
    }
  );

  it.each(CONFIGS)(
    'should return a fixed deltaTimeMs of $deltaTimeMs after calling reset() on a new clock with a refresh rate of $refreshRate',
    ({ refreshRate, deltaTimeMs }) => {
      const clock = fixedClockBuilder(refreshRate)();
      clock.reset();
      expect(clock.deltaTimeMs).approximately(deltaTimeMs, createTolerance(deltaTimeMs));
    }
  );

  it.each(CONFIGS)(
    'should return a fixed deltaTimeMs of $deltaTimeMs after calling reset() on a already ticked clock with a refresh rate of $refreshRate',
    ({ refreshRate, deltaTimeMs }) => {
      const clock = fixedClockBuilder(refreshRate)();
      for (let i = 0; i < 10; i++) clock.tick();
      clock.reset();
      expect(clock.deltaTimeMs).approximately(deltaTimeMs, createTolerance(deltaTimeMs));
    }
  );

  /** tick() */

  function runXTicks(
    clock: Clock,
    x: number,
    callback?: (clock: Clock, index: number) => void
  ): void {
    for (let i = 0; i < x; i++) {
      if (callback) callback(clock, i);
      clock.tick();
    }
    if (callback) callback(clock, x);
  }

  it.each(CONFIGS)(
    `should return the correct elapsedTime every tick when calling tick() ${MANY_TICKS} times for a clock with a refresh rate of $refreshRate`,
    ({ refreshRate, deltaTimeMs }) => {
      const failures: [number, number, number][] = [];
      const clock = fixedClockBuilder(refreshRate)();
      runXTicks(clock, MANY_TICKS, (clock, index) => {
        const expected = deltaTimeMs * index;
        const tolerance = createTolerance(expected);
        const actual = clock.elapsedTime;
        if (Math.abs(actual - expected) > tolerance) failures.push([index, actual, expected]);
      });
      expect(failures).toEqual([]);
    }
  );

  it.each(CONFIGS)(
    `should return the correct deltaTime every tick when calling tick() 10 times for a clock with a refresh rate of $refreshRate`,
    ({ refreshRate, deltaTime }) => {
      const clock = fixedClockBuilder(refreshRate)();
      runXTicks(clock, 10, (clock) => {
        expect(clock.deltaTime).approximately(deltaTime, createTolerance(deltaTime));
      });
    }
  );

  it.each(CONFIGS)(
    `should return the correct deltaTimeMs every tick when calling tick() 10 times for a clock with a refresh rate of $refreshRate`,
    ({ refreshRate, deltaTimeMs }) => {
      const clock = fixedClockBuilder(refreshRate)();
      runXTicks(clock, 10, (clock) => {
        expect(clock.deltaTimeMs).approximately(deltaTimeMs, createTolerance(deltaTimeMs));
      });
    }
  );

  it.each(CONFIGS)(
    'should return the correct elapsedTime after restarting the clock with a refresh rate of $refreshRate multiple times',
    ({ refreshRate, deltaTimeMs }) => {
      const clock = fixedClockBuilder(refreshRate)();
      const failures: [number, number, number][] = [];

      const ticksPerLoop = 10;

      function measureElapsedTime(clock: Clock, index: number): void {
        const expected = deltaTimeMs * index;
        const tolerance = createTolerance(expected);
        const actual = clock.elapsedTime;
        if (Math.abs(actual - expected) > tolerance) failures.push([index, actual, expected]);
      }

      runXTicks(clock, ticksPerLoop, measureElapsedTime);
      clock.reset();
      runXTicks(clock, ticksPerLoop, measureElapsedTime);
      clock.reset();
      runXTicks(clock, ticksPerLoop, measureElapsedTime);
      clock.reset();
      runXTicks(clock, ticksPerLoop, measureElapsedTime);

      expect(failures).toEqual([]);
    }
  );
});
