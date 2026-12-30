import { Component, computed, input } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { OcupacaoSetorResponse } from '../../../models/dashboard.model';
import { LeitoResponse, StatusLeito } from '../../../../leitos/models/leito.models';
import { aparenciaLeito } from '../../../../leitos/models/leito-status';
import { EstadoVazio } from '../../../../../shared/components/estado-vazio/estado-vazio';

@Component({
  selector: 'app-ocupacao-leitos',
  imports: [DecimalPipe, RouterLink, EstadoVazio],
  templateUrl: './ocupacao-leitos.html',
  styleUrl: './ocupacao-leitos.scss',
})
export class OcupacaoLeitos {

  ocupacaoSetores = input.required<OcupacaoSetorResponse[]>();
  leitos = input<LeitoResponse[]>([]);

  aparencia = aparenciaLeito;
  statusLeitos = Object.keys(aparenciaLeito) as StatusLeito[];

  setores = computed(() => this.ocupacaoSetores().map(setor => {
    const leitosDoSetor = this.leitos().filter(leito => leito.setor_id === setor.setor_id);

    return {
      ...setor,
      segmentos: this.statusLeitos
        .map(status => ({
          status,
          quantidade: leitosDoSetor.filter(leito => leito.status === status).length
        }))
        .filter(segmento => segmento.quantidade > 0)
    };
  }));

  emHigienizacao = computed(() => this.leitos().filter(leito => leito.status === 'higienizacao'));
}
