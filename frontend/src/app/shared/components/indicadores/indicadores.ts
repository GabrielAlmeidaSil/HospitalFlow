import { Component, input } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { SkeletonModule } from 'primeng/skeleton';

export interface Indicador {
  rotulo: string;
  valor: number | string | null;
  detalhe?: string;
  percentual?: number;
  nota?: string;
  cor?: string;
  rota?: string;
  parametros?: Record<string, string>;
}

@Component({
  selector: 'app-indicadores',
  imports: [DecimalPipe, RouterLink, SkeletonModule],
  templateUrl: './indicadores.html',
  styleUrl: './indicadores.scss',
})
export class Indicadores {
  itens = input.required<Indicador[]>();
  carregando = input(false);
}
