import { describe, expect, it } from 'vitest';

import { DummyModule } from '../dummyModule.js';

describe('dummyModule', () => {
  describe('construction', () => {
    it('should have the id "dummy" after construction', () => {
      expect(new DummyModule().id).toBe('dummy');
    });

    it('should have an empty requires array after construction', () => {
      expect(new DummyModule().requires).toHaveLength(0);
    });
  });
});
