import { mesPassado, periodoAnterior, somarDias, ultimosDias } from './periodo';

describe('periodo', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2027-01-01T01:30:00Z'));
  });

  afterEach(() => vi.useRealTimers());

  it('usa a data de São Paulo', () => {
    expect(ultimosDias(7)).toEqual({ inicio: '2026-12-25', fim: '2026-12-31' });
  });

  it('calcula o mês passado', () => {
    expect(mesPassado()).toEqual({ inicio: '2026-11-01', fim: '2026-11-30' });
  });

  it('calcula o período anterior com o mesmo tamanho', () => {
    expect(periodoAnterior({ inicio: '2026-12-25', fim: '2026-12-31' })).toEqual({ inicio: '2026-12-18', fim: '2026-12-24' });
  });

  it('soma dias na virada do ano', () => {
    expect(somarDias('2026-12-31', 1)).toBe('2027-01-01');
  });
});
