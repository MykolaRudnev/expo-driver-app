import { act, renderHook } from '@testing-library/react-native';
import * as Haptics from 'expo-haptics';
import { useMechanicNote } from './useMechanicNote';

beforeEach(() => jest.clearAllMocks());

describe('useMechanicNote', () => {
  it('starts resting with no last tip', async () => {
    const { result } = await renderHook(() => useMechanicNote());
    expect(result.current.note).toEqual({ kind: 'resting', lastTip: null });
  });

  it('onRise() shows a tip and fires Light impact once', async () => {
    const { result } = await renderHook(() => useMechanicNote());
    await act(async () => result.current.onRise());
    const note = result.current.note;
    if (note.kind !== 'raised') throw new Error('expected raised');
    expect(note.tip.text.en).not.toBe('');
    expect(Haptics.impactAsync).toHaveBeenCalledTimes(1);
    expect(Haptics.impactAsync).toHaveBeenCalledWith(Haptics.ImpactFeedbackStyle.Light);
  });

  it('onRise() while raised does nothing', async () => {
    const { result } = await renderHook(() => useMechanicNote());
    await act(async () => result.current.onRise());
    const first = result.current.note;
    await act(async () => result.current.onRise());
    expect(result.current.note).toBe(first);
    expect(Haptics.impactAsync).toHaveBeenCalledTimes(1);
  });

  it('onRest() keeps the raised tip as lastTip and fires Soft once', async () => {
    const { result } = await renderHook(() => useMechanicNote());
    await act(async () => result.current.onRise());
    const raised = result.current.note;
    if (raised.kind !== 'raised') throw new Error('expected raised');
    jest.mocked(Haptics.impactAsync).mockClear();
    await act(async () => result.current.onRest());
    expect(result.current.note).toEqual({ kind: 'resting', lastTip: raised.tip });
    expect(Haptics.impactAsync).toHaveBeenCalledTimes(1);
    expect(Haptics.impactAsync).toHaveBeenCalledWith(Haptics.ImpactFeedbackStyle.Soft);
  });

  it('onRest() while resting does nothing', async () => {
    const { result } = await renderHook(() => useMechanicNote());
    await act(async () => result.current.onRest());
    expect(result.current.note).toEqual({ kind: 'resting', lastTip: null });
    expect(Haptics.impactAsync).not.toHaveBeenCalled();
  });

  it('never repeats the previous tip across many rise/rest cycles', async () => {
    const { result } = await renderHook(() => useMechanicNote());
    let previous: string | null = null;
    for (let i = 0; i < 200; i++) {
      await act(async () => result.current.onRise());
      const note = result.current.note;
      if (note.kind !== 'raised') throw new Error('expected raised');
      expect(note.tip.id).not.toBe(previous);
      previous = note.tip.id;
      await act(async () => result.current.onRest());
    }
  });
});
