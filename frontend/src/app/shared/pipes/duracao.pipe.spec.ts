import { DuracaoPipe } from './duracao.pipe';

describe('DuracaoPipe', () => {
  const pipe = new DuracaoPipe();

  it('mostra minutos quando for menos de uma hora', () => {
    expect(pipe.transform(0.5)).toBe('30 min');
  });

  it('mostra horas e minutos', () => {
    expect(pipe.transform(3.6)).toBe('3 h 36 min');
  });

  it('mostra dias e horas', () => {
    expect(pipe.transform(52.4)).toBe('2 d 4 h');
  });

  it('mostra traço quando não houver valor', () => {
    expect(pipe.transform(null)).toBe('—');
  });
});
