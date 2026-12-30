import { Component, input } from '@angular/core';
import { DatePipe } from '@angular/common';

@Component({
  selector: 'app-status-atualizacao',
  imports: [DatePipe],
  templateUrl: './status-atualizacao.html',
})
export class StatusAtualizacao {

  atualizando = input(false);
  falha = input(false);
  interrompida = input(false);
  ultimaAtualizacao = input<Date | null>(null);

}
