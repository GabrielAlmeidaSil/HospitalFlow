import { Component, computed, input } from '@angular/core';
import { SkeletonModule } from 'primeng/skeleton';

@Component({
  selector: 'app-esqueleto',
  imports: [SkeletonModule],
  templateUrl: './esqueleto.html',
})
export class Esqueleto {
  linhas = input(4);

  lista = computed(() => Array.from({ length: this.linhas() }, (_, indice) => indice));
}
