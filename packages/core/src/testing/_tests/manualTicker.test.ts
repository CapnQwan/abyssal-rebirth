import { describe, expect, it, vi } from 'vitest';

import { ManualTicker } from '../manualTicker.js';

describe('manualTicker', () => {
  describe('construction', () => {
    it('should have no request queued right after construction', () => {
      const ticker = new ManualTicker();
      expect(ticker.hasRequest).toBe(false);
    });
  });

  describe('queueRequest()', () => {
    it('should have a request queued right after calling queueRequest', () => {
      const ticker = new ManualTicker();
      ticker.queueRequest(() => {});
      expect(ticker.hasRequest).toBe(true);
    });

    it('should replace a queued request with a new one when queueing multiple requests without stepping', () => {
      const ticker = new ManualTicker();
      const reqA = vi.fn();
      const reqB = vi.fn();

      ticker.queueRequest(reqA);
      ticker.queueRequest(reqB);
      ticker.step();
      expect(reqA).toHaveBeenCalledTimes(0);
      expect(reqB).toHaveBeenCalledTimes(1);
    });
  });

  describe('step()', () => {
    it('should return false when no request has been queued', () => {
      const ticker = new ManualTicker();
      expect(ticker.step()).toBe(false);
    });

    it('should return true when a request has been queued', () => {
      const ticker = new ManualTicker();
      ticker.queueRequest(() => {});
      expect(ticker.step()).toBe(true);
    });

    it('should invoke a request if one has been queued', () => {
      const ticker = new ManualTicker();
      const request = vi.fn();
      ticker.queueRequest(request);
      ticker.step();
      expect(request).toHaveBeenCalled();
    });

    it('should clear the queued request', () => {
      const ticker = new ManualTicker();
      ticker.queueRequest(() => {});
      ticker.step();
      expect(ticker.hasRequest).toBe(false);
    });

    it('should only invoke a method once if it was queued once', () => {
      const ticker = new ManualTicker();
      const tick = vi.fn();
      ticker.queueRequest(tick);
      expect(ticker.step()).toBe(true);
      for (let i = 0; i < 5; i++) expect(ticker.step()).toBe(false);
      expect(tick).toHaveBeenCalledTimes(1);
    });
  });

  describe('queueRequest() + step()', () => {
    it('should queue a tick that was queued through another request method', () => {
      const ticker = new ManualTicker();
      let ticks = 0;
      const tick = (): void => {
        ticker.queueRequest(tick);
        ticks++;
      };
      ticker.queueRequest(tick);

      for (let i = 0; i < 5; i++) {
        expect(ticks).toBe(i);
        ticker.step();
      }
      expect(ticks).toBe(5);
    });
  });

  describe('queueRequest() + step() + hasRequest', () => {
    it('should report that there is no queued request during steps callback unless it was queued during the request', () => {
      const ticker = new ManualTicker();
      const tick = (): void => {
        expect(ticker.hasRequest).toBe(false);
        ticker.queueRequest(tick);
        expect(ticker.hasRequest).toBe(true);
      };
      ticker.queueRequest(tick);

      for (let i = 0; i < 5; i++) ticker.step();
    });
  });

  describe('queueRequest() + step() + Error', () => {
    it('should propagate up any errors that are thrown inside the requested method', () => {
      const ticker = new ManualTicker();
      const tick = (): void => {
        ticker.queueRequest(tick);
        throw new Error();
      };
      ticker.queueRequest(tick);

      for (let i = 0; i < 5; i++) expect(() => ticker.step()).toThrow();
    });

    it('should have still cleared the queued request if the requested method throws', () => {
      const ticker = new ManualTicker();
      const tick = (): void => {
        throw new Error();
      };
      ticker.queueRequest(tick);

      try {
        ticker.step();
      } catch {}
      expect(ticker.hasRequest).toBe(false);
    });

    it('should still hold a queued method if a queued request throws but queued a request prior to throwing', () => {
      const ticker = new ManualTicker();
      const tick = (): void => {
        ticker.queueRequest(tick);
        throw new Error();
      };
      ticker.queueRequest(tick);

      for (let i = 0; i < 5; i++) {
        try {
          ticker.step();
        } catch {}
        expect(ticker.hasRequest).toBe(true);
      }
    });
  });
});
