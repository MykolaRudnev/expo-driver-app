import { act, renderHook } from '@testing-library/react-native';
import type { ReactNode } from 'react';
import { I18nProvider, useI18n } from './index';
import { strings } from './strings';

const wrapper = ({ children }: { children: ReactNode }) => <I18nProvider>{children}</I18nProvider>;

describe('useI18n', () => {
  it('throws outside the provider', async () => {
    const spy = jest.spyOn(console, 'error').mockImplementation(() => undefined);
    await expect(renderHook(() => useI18n())).rejects.toThrow('useI18n must be used inside');
    spy.mockRestore();
  });

  it('defaults to pl and setLang switches t', async () => {
    const { result } = await renderHook(() => useI18n(), { wrapper });
    expect(result.current.lang).toBe('pl');
    expect(result.current.t).toBe(strings.pl);
    await act(async () => result.current.setLang('en'));
    expect(result.current.lang).toBe('en');
    expect(result.current.t).toBe(strings.en);
  });
});
