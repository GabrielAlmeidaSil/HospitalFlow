export interface Periodo {
  inicio: string;
  fim: string;
}

function paraTexto(data: Date): string {
  return data.toISOString().slice(0, 10);
}

export function hojeEmSaoPaulo(): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'America/Sao_Paulo',
    day: '2-digit',
    month: '2-digit',
    year: 'numeric'
  }).format(new Date());
}

export function somarDias(data: string, dias: number): string {
  const resultado = new Date(`${data}T00:00:00Z`);
  resultado.setUTCDate(resultado.getUTCDate() + dias);

  return paraTexto(resultado);
}

export function ultimosDias(dias: number): Periodo {
  const fim = hojeEmSaoPaulo();

  return { inicio: somarDias(fim, 1 - dias), fim };
}

export function mesAtual(): Periodo {
  const fim = hojeEmSaoPaulo();

  return { inicio: `${fim.slice(0, 7)}-01`, fim };
}

export function mesPassado(): Periodo {
  const fim = somarDias(mesAtual().inicio, -1);

  return { inicio: `${fim.slice(0, 7)}-01`, fim };
}

export function periodoAnterior({ inicio, fim }: Periodo): Periodo {
  const dias = (Date.parse(fim) - Date.parse(inicio)) / 86400000 + 1;

  return { inicio: somarDias(inicio, -dias), fim: somarDias(inicio, -1) };
}
