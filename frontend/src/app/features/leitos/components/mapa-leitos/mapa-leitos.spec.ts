import { TestBed } from '@angular/core/testing';
import { MapaLeitos } from './mapa-leitos';

describe('MapaLeitos', () => {
  const uti = { id: 1, nome: 'UTI', ativo: true };

  function criar() {
    const fixture = TestBed.createComponent(MapaLeitos);

    fixture.componentRef.setInput('leitos', [
      { id: 1, codigo: 'UTI-10', status: 'ocupado', ativo: true, setor_id: 1, setor: uti },
      { id: 2, codigo: 'UTI-2', status: 'disponivel', ativo: true, setor_id: 1, setor: uti },
      { id: 3, codigo: 'UTI-3', status: 'ocupado', ativo: false, setor_id: 1, setor: uti }
    ]);

    return fixture;
  }

  it('agrupa por setor e ordena pelo número do leito', () => {
    const [grupo] = criar().componentInstance.grupos();

    expect(grupo.leitos.map(leito => leito.codigo)).toEqual(['UTI-2', 'UTI-3', 'UTI-10']);
  });

  it('conta somente os leitos ativos', () => {
    const [grupo] = criar().componentInstance.grupos();

    expect(grupo.ativos).toBe(2);
    expect(grupo.ocupados).toBe(1);
  });

  it('avisa qual leito foi clicado', async () => {
    const fixture = criar();
    let codigo = '';
    fixture.componentInstance.selecionar.subscribe(leito => codigo = leito.codigo);

    await fixture.whenStable();
    fixture.nativeElement.querySelector('.leito').click();

    expect(codigo).toBe('UTI-2');
  });
});
