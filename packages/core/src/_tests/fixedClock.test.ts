import { describe, expect, it } from 'vitest';

import { FixedClock } from '../clocks/fixedClock.js';

describe('fixedClock', () => {
  const clock = new FixedClock(60);

  it('should return the correct fixed deltaTimeMs of 16.67ms', () => {
    expect(clock.deltaTimeMs).toBeCloseTo(16.67, 2);
  });
});
