import { Component, computed, input, output } from '@angular/core';
import { LeitoResponse } from '../../models/leito.models';
import { aparenciaLeito } from '../../models/leito-status';
import { AtendimentoResponse } from '../../../atendimentos/models/atendimento.models';

interface GrupoSetor {
  id: number;
  nome: string;
  leitos: LeitoResponse[];
  ativos: number;
  ocupados: number;
}

@Component({
  selector: 'app-mapa-leitos',
  templateUrl: './mapa-leitos.html',
  styleUrl: './mapa-leitos.scss',
})
export class MapaLeitos {

  leitos = input.required<LeitoResponse[]>();
  ocupantes = input<Record<number, AtendimentoResponse>>({});
  selecionar = output<LeitoResponse>();

  aparencia = aparenciaLeito;

  grupos = computed<GrupoSetor[]>(() => {
    const setores = new Map<number, GrupoSetor>();

    for (const leito of this.leitos()) {
      const grupo = setores.get(leito.setor_id) ?? {
        id: leito.setor_id,
        nome: leito.setor.nome,
        leitos: [],
        ativos: 0,
        ocupados: 0
      };

      grupo.leitos.push(leito);

      if (leito.ativo) {
        grupo.ativos++;
      }

      if (leito.ativo && leito.status === 'ocupado') {
        grupo.ocupados++;
      }

      setores.set(leito.setor_id, grupo);
    }

    return [...setores.values()]
      .sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR'))
      .map(grupo => ({
        ...grupo,
        leitos: grupo.leitos.sort((a, b) => a.codigo.localeCompare(b.codigo, 'pt-BR', { numeric: true }))
      }));
  });

  descricao(leito: LeitoResponse): string {
    if (!leito.ativo) {
      return 'Inativo';
    }

    return this.ocupantes()[leito.id]?.paciente.nome ?? this.aparencia[leito.status].nome;
  }
}
