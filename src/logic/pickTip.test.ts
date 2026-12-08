import type { Tip } from '../types/garage';
import { pickTip } from './pickTip';

const tips: Tip[] = ['a', 'b', 'c', 'd'].map((id) => ({ id, text: { pl: `tip ${id}`, en: `tip ${id}` } }));

describe('pickTip', () => {
  it('never returns previousId across the whole rng range', () => {
    for (const previous of tips) {
      for (let i = 0; i < 100; i++) {
        expect(pickTip(tips, previous.id, () => i / 100).id).not.toBe(previous.id);
      }
    }
  });

  it('can reach every other tip', () => {
    const ids = new Set([0, 0.34, 0.67, 0.99].map((r) => pickTip(tips, 'a', () => r).id));
    expect(ids).toEqual(new Set(['b', 'c', 'd']));
  });

  it('returns the only tip even if it is the previous one', () => {
    const only: Tip = { id: 'x', text: { pl: 'x', en: 'x' } };
    expect(pickTip([only], 'x', () => 0.5)).toBe(only);
  });

  it('is deterministic for an injected rng', () => {
    expect(pickTip(tips, null, () => 0).id).toBe('a');
    expect(pickTip(tips, null, () => 0.99).id).toBe('d');
    expect(pickTip(tips, null, () => 0.5).id).toBe(pickTip(tips, null, () => 0.5).id);
  });

  it('throws on an empty pool', () => {
    expect(() => pickTip([], null)).toThrow('empty tip pool');
  });
});
