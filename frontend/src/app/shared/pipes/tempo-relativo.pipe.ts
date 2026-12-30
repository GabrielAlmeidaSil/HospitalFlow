import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'tempoRelativo',
})
export class TempoRelativoPipe implements PipeTransform {

  transform(data: string): string {
    const minutos = Math.max(
      0,
      Math.floor((Date.now() - new Date(data).getTime()) / 60000)
    );

    if (!Number.isFinite(minutos)) {
      return '—';
    }

    if (minutos < 1) {
      return 'agora';
    }

    if (minutos < 60) {
      return `há ${minutos} min`;
    }

    const horas = Math.floor(minutos / 60);

    if (horas < 24) {
      return `há ${horas} h`;
    }

    const dias = Math.floor(horas / 24);

    return `há ${dias} ${dias === 1 ? 'dia' : 'dias'}`;
  }

}
