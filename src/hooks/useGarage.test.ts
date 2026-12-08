import { act, renderHook } from '@testing-library/react-native';
import * as Haptics from 'expo-haptics';
import { useGarage } from './useGarage';

const now = new Date('2026-12-08T12:00:00Z');

beforeEach(() => jest.clearAllMocks());

describe('useGarage', () => {
  it('starts on the first car with no direction', async () => {
    const { result } = await renderHook(() => useGarage(now));
    expect(result.current.car.id).toBe('octavia');
    expect(result.current.direction).toBe(0);
  });

  it('selecting a car to the right: direction 1 and selection haptic', async () => {
    const { result } = await renderHook(() => useGarage(now));
    await act(async () => result.current.select('fabia'));
    expect(result.current.car.id).toBe('fabia');
    expect(result.current.direction).toBe(1);
    expect(Haptics.selectionAsync).toHaveBeenCalledTimes(1);
  });

  it('selecting an overdue car to the left: direction -1 and Warning haptic', async () => {
    const { result } = await renderHook(() => useGarage(now));
    await act(async () => result.current.select('fabia'));
    jest.clearAllMocks();
    await act(async () => result.current.select('yaris'));
    expect(result.current.car.id).toBe('yaris');
    expect(result.current.direction).toBe(-1);
    expect(Haptics.notificationAsync).toHaveBeenCalledWith(Haptics.NotificationFeedbackType.Warning);
    expect(Haptics.selectionAsync).not.toHaveBeenCalled();
  });

  it('selecting the current car changes nothing', async () => {
    const { result } = await renderHook(() => useGarage(now));
    const before = result.current;
    await act(async () => result.current.select('octavia'));
    expect(result.current.car).toBe(before.car);
    expect(result.current.direction).toBe(0);
    expect(Haptics.selectionAsync).not.toHaveBeenCalled();
    expect(Haptics.notificationAsync).not.toHaveBeenCalled();
  });

  describe('index / selectIndex', () => {
    it('index is 0 initially', async () => {
      const { result } = await renderHook(() => useGarage(now));
      expect(result.current.index).toBe(0);
    });

    it('selectIndex(1) selects the overdue car with a Warning haptic once', async () => {
      const { result } = await renderHook(() => useGarage(now));
      await act(async () => result.current.selectIndex(1));
      expect(result.current.car.id).toBe('yaris');
      expect(result.current.index).toBe(1);
      expect(result.current.direction).toBe(1);
      expect(Haptics.notificationAsync).toHaveBeenCalledTimes(1);
      expect(Haptics.notificationAsync).toHaveBeenCalledWith(Haptics.NotificationFeedbackType.Warning);
    });

    it('selectIndex back to 0 goes left with a selection haptic', async () => {
      const { result } = await renderHook(() => useGarage(now));
      await act(async () => result.current.selectIndex(2));
      await act(async () => result.current.selectIndex(0));
      expect(result.current.car.id).toBe('octavia');
      expect(result.current.index).toBe(0);
      expect(result.current.direction).toBe(-1);
      expect(Haptics.selectionAsync).toHaveBeenCalled();
    });

    it.each([5, -1])('selectIndex(%d) is out of range: no change, no haptic', async (i) => {
      const { result } = await renderHook(() => useGarage(now));
      await act(async () => result.current.selectIndex(i));
      expect(result.current.car.id).toBe('octavia');
      expect(result.current.index).toBe(0);
      expect(result.current.direction).toBe(0);
      expect(Haptics.selectionAsync).not.toHaveBeenCalled();
      expect(Haptics.notificationAsync).not.toHaveBeenCalled();
    });

    it('selectIndex(current) fires no haptic', async () => {
      const { result } = await renderHook(() => useGarage(now));
      await act(async () => result.current.selectIndex(0));
      expect(result.current.direction).toBe(0);
      expect(Haptics.selectionAsync).not.toHaveBeenCalled();
      expect(Haptics.notificationAsync).not.toHaveBeenCalled();
    });
  });
});
