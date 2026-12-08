import { act, renderHook } from '@testing-library/react-native';
import * as Haptics from 'expo-haptics';
import { useMechanicNote } from './useMechanicNote';

beforeEach(() => jest.clearAllMocks());

describe('useMechanicNote', () => {
  it('starts closed', async () => {
    const { result } = await renderHook(() => useMechanicNote());
    expect(result.current.note).toEqual({ kind: 'closed' });
  });

  it('open() shows a tip and fires Light impact', async () => {
    const { result } = await renderHook(() => useMechanicNote());
    await act(async () => result.current.open());
    expect(result.current.note.kind).toBe('open');
    if (result.current.note.kind === 'open') expect(result.current.note.tip.text.en).not.toBe('');
    expect(Haptics.impactAsync).toHaveBeenCalledTimes(1);
    expect(Haptics.impactAsync).toHaveBeenCalledWith(Haptics.ImpactFeedbackStyle.Light);
  });

  it('open() while open does nothing', async () => {
    const { result } = await renderHook(() => useMechanicNote());
    await act(async () => result.current.open());
    const first = result.current.note;
    await act(async () => result.current.open());
    expect(result.current.note).toBe(first);
    expect(Haptics.impactAsync).toHaveBeenCalledTimes(1);
  });

  it('onClosed() fires Soft once; a second call does nothing', async () => {
    const { result } = await renderHook(() => useMechanicNote());
    await act(async () => result.current.open());
    jest.mocked(Haptics.impactAsync).mockClear();
    await act(async () => result.current.onClosed());
    expect(result.current.note).toEqual({ kind: 'closed' });
    await act(async () => result.current.onClosed());
    expect(Haptics.impactAsync).toHaveBeenCalledTimes(1);
    expect(Haptics.impactAsync).toHaveBeenCalledWith(Haptics.ImpactFeedbackStyle.Soft);
  });

  it('onClosed() while closed does nothing', async () => {
    const { result } = await renderHook(() => useMechanicNote());
    await act(async () => result.current.onClosed());
    expect(Haptics.impactAsync).not.toHaveBeenCalled();
  });

  it('never repeats the previous tip across many reopen cycles', async () => {
    const { result } = await renderHook(() => useMechanicNote());
    let previous: string | null = null;
    for (let i = 0; i < 200; i++) {
      await act(async () => result.current.open());
      const note = result.current.note;
      if (note.kind !== 'open') throw new Error('expected open');
      expect(note.tip.id).not.toBe(previous);
      previous = note.tip.id;
      await act(async () => result.current.onClosed());
    }
  });
});
