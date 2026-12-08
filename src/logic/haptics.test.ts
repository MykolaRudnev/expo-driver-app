import * as Haptics from 'expo-haptics';
import { haptic, hapticMap } from './haptics';

beforeEach(() => jest.clearAllMocks());

describe('haptics', () => {
  it('carSelect -> selection', () => {
    haptic('carSelect');
    expect(Haptics.selectionAsync).toHaveBeenCalledTimes(1);
  });
  it('carSelectOverdue -> Warning notification', () => {
    haptic('carSelectOverdue');
    expect(Haptics.notificationAsync).toHaveBeenCalledWith(Haptics.NotificationFeedbackType.Warning);
  });
  it('noteOpen -> Light impact', () => {
    haptic('noteOpen');
    expect(Haptics.impactAsync).toHaveBeenCalledWith(Haptics.ImpactFeedbackStyle.Light);
  });
  it('noteClose -> Soft impact', () => {
    haptic('noteClose');
    expect(Haptics.impactAsync).toHaveBeenCalledWith(Haptics.ImpactFeedbackStyle.Soft);
  });
  it('map covers exactly the four events', () => {
    expect(Object.keys(hapticMap).sort()).toEqual(['carSelect', 'carSelectOverdue', 'noteClose', 'noteOpen']);
  });
  it('swallows a rejected promise', async () => {
    jest.mocked(Haptics.impactAsync).mockRejectedValueOnce(new Error('unsupported'));
    expect(() => haptic('noteOpen')).not.toThrow();
    await Promise.resolve(); // an unhandled rejection would fail the run
  });
});
