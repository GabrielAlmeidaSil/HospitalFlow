import { Component, computed, input } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { DistribuicaoAtendimentosResponse, StatusDistribuicaoAtendimento } from '../../../models/dashboard.model';

@Component({
  selector: 'app-status-setores',
  imports: [DecimalPipe],
  templateUrl: './status-setores.html',
  styleUrl: './status-setores.scss', 
})
export class StatusSetores {

  distribuicao = input.required<DistribuicaoAtendimentosResponse[]>();

  total = computed(() => this.distribuicao().reduce((soma, item) => soma + item.quantidade, 0));

  nomeStatus(status: StatusDistribuicaoAtendimento): string {
    switch (status) {
      case 'em_atendimento':
        return 'Em atendimento';
      
      case 'observacao':
        return 'Em observação';

      case 'internado':
        return 'Internados';
    }
  }

  corStatus(status: StatusDistribuicaoAtendimento): string {
    switch(status) {
      case 'em_atendimento':
        return '#006CD7';

      case 'observacao':
        return '#E8A317';

      case 'internado':
        return '#7A45D6'
    }
  }

}
