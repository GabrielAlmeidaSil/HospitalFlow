import { Component, input, computed } from '@angular/core';
import { TransferenciasPorsetorResponse } from '../../models/relatorio.models';
import { BarrasSetor } from '../barras-setor/barras-setor';

@Component({
  selector: 'app-transferencias-por-setor',
  imports: [BarrasSetor],
  templateUrl: './transferencias-por-setor.html',
  styleUrl: './transferencias-por-setor.scss',
})
export class TransferenciasPorSetor {

  dados = input.required<TransferenciasPorsetorResponse[]>();

  total = computed(() => this.dados().reduce((soma, item) => soma + item.total, 0));

}
