import { Component, input } from '@angular/core';

@Component({
  selector: 'app-estado-vazio',
  templateUrl: './estado-vazio.html',
})
export class EstadoVazio {
  icone = input('pi pi-inbox');
  titulo = input.required<string>();
  texto = input('');
}
