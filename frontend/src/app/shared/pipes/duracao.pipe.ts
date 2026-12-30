import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'duracao',
})
export class DuracaoPipe implements PipeTransform {

  transform(horas: number | null | undefined): string {

    if (horas === null || horas === undefined || !Number.isFinite(horas)) {
      return '—';
    }

    const totalMinutos = Math.max(0, Math.round(horas * 60));

    if (totalMinutos < 60) {
      return `${totalMinutos} min`;
    }

    const totalHoras = Math.floor(totalMinutos / 60);
    const minutos = totalMinutos % 60;

    if (totalHoras < 24) {
      return minutos ? `${totalHoras} h ${minutos} min` : `${totalHoras} h`;
    }

    const dias = Math.floor(totalHoras / 24);
    const horasRestantes = totalHoras % 24;

    return horasRestantes ? `${dias} d ${horasRestantes} h` : `${dias} d`;
  }

}
