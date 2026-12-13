import { pickSurpriseBook } from '../pickSurpriseBook';
import type { BookSummary } from '../types';

const book = (n: number): BookSummary => ({ id: `OL${n}W`, title: `Book ${n}`, author: 'A' });
const list = [book(1), book(2), book(3), book(4)];
const fixed = (value: number) => () => value;

describe('pickSurpriseBook', () => {
  it('returns null for an empty list', () => {
    expect(pickSurpriseBook([], [], fixed(0.5))).toBeNull();
    expect(pickSurpriseBook([], new Set(['OL1W']), fixed(0.5))).toBeNull();
  });

  it('only picks books that were not viewed recently, when there are any', () => {
    const recent = new Set(['OL1W', 'OL3W']);
    for (const value of [0, 0.25, 0.49, 0.5, 0.75, 0.999]) {
      const picked = pickSurpriseBook(list, recent, fixed(value));
      expect(['OL2W', 'OL4W']).toContain(picked?.id);
    }
  });

  it('is deterministic for a given random value (index = floor(random * pool size))', () => {
    const recent = ['OL1W', 'OL3W']; // pool: OL2W, OL4W
    expect(pickSurpriseBook(list, recent, fixed(0))?.id).toBe('OL2W');
    expect(pickSurpriseBook(list, recent, fixed(0.49))?.id).toBe('OL2W');
    expect(pickSurpriseBook(list, recent, fixed(0.5))?.id).toBe('OL4W');
    expect(pickSurpriseBook(list, [], fixed(0.74))?.id).toBe('OL3W');
  });

  it('falls back to the whole list when every book was viewed', () => {
    const all = list.map((b) => b.id);
    expect(pickSurpriseBook(list, all, fixed(0))?.id).toBe('OL1W');
    expect(pickSurpriseBook(list, new Set(all), fixed(0.99))?.id).toBe('OL4W');
  });

  it('accepts recent ids as an array or a set', () => {
    expect(pickSurpriseBook(list, ['OL1W', 'OL2W', 'OL3W'], fixed(0.3))?.id).toBe('OL4W');
    expect(pickSurpriseBook(list, new Set(['OL1W', 'OL2W', 'OL3W']), fixed(0.3))?.id).toBe('OL4W');
  });

  it('stays in range even if random returns 1', () => {
    expect(pickSurpriseBook(list, [], fixed(1))?.id).toBe('OL4W');
  });

  it('calls random once per pick', () => {
    const random = jest.fn(() => 0.1);
    pickSurpriseBook(list, [], random);
    expect(random).toHaveBeenCalledTimes(1);
  });
});
