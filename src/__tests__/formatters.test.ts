import { formatBRL } from '../utils/formatters';

describe('formatBRL', () => {
  it('formats a decimal string as BRL currency', () => {
    const result = formatBRL('150.00');
    // Hermes native Intl: "R$\xa0150,00" — assert the significant parts
    expect(result).toMatch(/R\$/);
    expect(result).toMatch(/150/);
    expect(result).toMatch(/,00/);
  });

  it('handles large values with thousand separators', () => {
    const result = formatBRL('12345.67');
    expect(result).toMatch(/12\.345/);
    expect(result).toMatch(/,67/);
  });

  it('handles zero', () => {
    const result = formatBRL('0.00');
    expect(result).toMatch(/R\$/);
    expect(result).toMatch(/0,00/);
  });

  it('handles integer-like strings', () => {
    const result = formatBRL('100');
    expect(result).toMatch(/100,00/);
  });

  it('handles string value "999.99"', () => {
    const result = formatBRL('999.99');
    expect(result).toMatch(/R\$/);
    expect(result).toMatch(/999,99/);
  });

  it('handles string value "1000"', () => {
    const result = formatBRL('1000');
    expect(result).toMatch(/R\$/);
    expect(result).toMatch(/1\.000,00/);
  });

  it('accepts value as string not number (contract check)', () => {
    // The API returns value as a string; ensure formatBRL works with "120.50"
    const result = formatBRL('120.50');
    expect(result).toMatch(/120,50/);
  });
});
