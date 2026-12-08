import { dark, light } from './semantic';

function luminance(hex: string): number {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * (r ?? 0) + 0.7152 * (g ?? 0) + 0.0722 * (b ?? 0);
}

function contrast(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return ((hi ?? 0) + 0.05) / ((lo ?? 0) + 0.05);
}

describe('theme', () => {
  it('light and dark have identical keys', () => {
    expect(Object.keys(dark).sort()).toEqual(Object.keys(light).sort());
  });

  it.each([['light', light], ['dark', dark]])('%s values are 7-char hex', (_name, theme) => {
    for (const value of Object.values(theme)) expect(value).toMatch(/^#[0-9A-Fa-f]{6}$/);
  });

  it.each([['light', light], ['dark', dark]])('%s text reaches 4.5:1 on surface', (_name, theme) => {
    expect(contrast(theme.textPrimary, theme.surface)).toBeGreaterThanOrEqual(4.5);
    expect(contrast(theme.textMuted, theme.surface)).toBeGreaterThanOrEqual(4.5);
  });
});
