import { describe, expect, it } from 'vitest';

import { createRateLimiter } from '@/utils/rate-limit';

const rule = { limit: 3, windowMs: 1000 };

describe('createRateLimiter', () => {
  it('allows up to the limit, then blocks until the window resets', () => {
    let time = 0;
    const limiter = createRateLimiter({ now: () => time });

    expect(limiter.hit('a', rule).allowed).toBe(true);
    expect(limiter.hit('a', rule).allowed).toBe(true);
    expect(limiter.hit('a', rule).allowed).toBe(true);

    time = 400;
    expect(limiter.hit('a', rule)).toEqual({
      allowed: false,
      retryAfterMs: 600,
    });

    time = 1000;
    expect(limiter.hit('a', rule).allowed).toBe(true);
  });

  it('counts each key separately', () => {
    const limiter = createRateLimiter({ now: () => 0 });

    for (let i = 0; i < 3; i += 1) limiter.hit('a', rule);

    expect(limiter.hit('a', rule).allowed).toBe(false);
    expect(limiter.hit('b', rule).allowed).toBe(true);
  });

  it('drops expired keys once maxKeys is reached', () => {
    let time = 0;
    const limiter = createRateLimiter({ now: () => time, maxKeys: 2 });
    const once = { limit: 1, windowMs: 1000 };

    limiter.hit('a', once);
    limiter.hit('b', once);

    time = 1000;
    limiter.hit('c', once);

    // a 已過期被清掉，重新計數
    expect(limiter.hit('a', once).allowed).toBe(true);
    // c 仍在視窗內
    expect(limiter.hit('c', once).allowed).toBe(false);
  });
});
