import { ClockService } from './clock.service.js';

describe('ClockService', () => {
  it("renvoie l'instant courant", () => {
    const before = Date.now();
    const now = new ClockService().now().getTime();
    expect(now).toBeGreaterThanOrEqual(before);
    expect(now).toBeLessThanOrEqual(Date.now());
  });
});
