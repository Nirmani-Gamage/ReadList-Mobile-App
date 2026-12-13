import { createDebouncer } from '../useDebouncedValue';

// No React test renderer is installed, so the timing that useDebouncedValue relies on
// is tested through createDebouncer; the hook only connects it to state and effect cleanup.
describe('createDebouncer (used by useDebouncedValue)', () => {
  beforeEach(() => {
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('only settles after the full delay', () => {
    const onSettle = jest.fn();
    const debouncer = createDebouncer<string>(400, onSettle);

    debouncer.push('dune');
    jest.advanceTimersByTime(399);
    expect(onSettle).not.toHaveBeenCalled();

    jest.advanceTimersByTime(1);
    expect(onSettle).toHaveBeenCalledTimes(1);
    expect(onSettle).toHaveBeenCalledWith('dune');
  });

  it('restarts the wait on quick changes and settles once, on the last value', () => {
    const onSettle = jest.fn();
    const debouncer = createDebouncer<string>(400, onSettle);

    debouncer.push('d');
    jest.advanceTimersByTime(200);
    debouncer.push('du');
    jest.advanceTimersByTime(200);
    debouncer.push('dun');
    jest.advanceTimersByTime(399);
    expect(onSettle).not.toHaveBeenCalled();

    jest.advanceTimersByTime(1);
    expect(onSettle).toHaveBeenCalledTimes(1);
    expect(onSettle).toHaveBeenCalledWith('dun');
  });

  it('settles again for a later change after the first one settled', () => {
    const onSettle = jest.fn();
    const debouncer = createDebouncer<string>(400, onSettle);

    debouncer.push('dune');
    jest.advanceTimersByTime(400);
    debouncer.push('emma');
    jest.advanceTimersByTime(400);

    expect(onSettle.mock.calls).toEqual([['dune'], ['emma']]);
  });

  it('drops a pending value on cancel (what the hook does on unmount or a new value)', () => {
    const onSettle = jest.fn();
    const debouncer = createDebouncer<string>(400, onSettle);

    debouncer.push('dune');
    jest.advanceTimersByTime(300);
    debouncer.cancel();
    jest.advanceTimersByTime(1000);

    expect(onSettle).not.toHaveBeenCalled();
  });
});
