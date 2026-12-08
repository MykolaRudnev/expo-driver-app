import { renderHook } from '@testing-library/react-native';
import { BackHandler } from 'react-native';
import { useBackHandler } from './useBackHandler';

const remove = jest.fn();
let addSpy: jest.SpyInstance;

beforeEach(() => {
  remove.mockClear();
  addSpy = jest.spyOn(BackHandler, 'addEventListener').mockReturnValue({ remove });
});
afterEach(() => addSpy.mockRestore());

describe('useBackHandler', () => {
  it('does not register while inactive', async () => {
    await renderHook(() => useBackHandler(false, jest.fn()));
    expect(addSpy).not.toHaveBeenCalled();
  });

  it('registers while active; back press calls onBack and is consumed', async () => {
    const onBack = jest.fn();
    await renderHook(() => useBackHandler(true, onBack));
    expect(addSpy).toHaveBeenCalledTimes(1);
    const [event, handler] = addSpy.mock.calls[0];
    expect(event).toBe('hardwareBackPress');
    expect(handler()).toBe(true);
    expect(onBack).toHaveBeenCalledTimes(1);
  });

  it('removes the listener when it becomes inactive', async () => {
    const onBack = jest.fn();
    const { rerender } = await renderHook(
      (active: boolean) => useBackHandler(active, onBack),
      { initialProps: true },
    );
    await rerender(false);
    expect(remove).toHaveBeenCalledTimes(1);
  });

  it('removes the listener on unmount', async () => {
    const { unmount } = await renderHook(() => useBackHandler(true, jest.fn()));
    await unmount();
    expect(remove).toHaveBeenCalledTimes(1);
  });
});
