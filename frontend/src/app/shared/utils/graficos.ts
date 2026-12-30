export const coresGrafico = {
  azul: '#006CD7',
  verde: '#12A37A',
  ambar: '#E8A317',
  laranja: '#E8751A',
  vermelho: '#D93636',
  roxo: '#7A45D6',
  neutro: '#9AA8BC',
  texto: '#56667F',
  grade: '#E9EEF5',
  marinho: '#012059'
};

export const fonteGrafico = {
  family: '"Public Sans", system-ui, sans-serif',
  size: 12
};

export function carregarFonteGrafico(): Promise<unknown> {
  return document.fonts?.load(`${fonteGrafico.size}px ${fonteGrafico.family}`).catch(() => null) ?? Promise.resolve(null);
}

export const legendaGrafico = {
  position: 'top' as const,
  align: 'end' as const,
  labels: {
    usePointStyle: true,
    pointStyle: 'circle' as const,
    boxWidth: 8,
    boxHeight: 8,
    padding: 16,
    color: coresGrafico.texto,
    font: fonteGrafico
  }
};

export const tooltipGrafico = {
  backgroundColor: coresGrafico.marinho,
  titleFont: { ...fonteGrafico, weight: 'bold' as const },
  bodyFont: fonteGrafico,
  padding: 10,
  cornerRadius: 8,
  boxPadding: 6,
  usePointStyle: true
};

export const eixoValores = {
  beginAtZero: true,
  border: { display: false },
  grid: { color: coresGrafico.grade },
  ticks: { precision: 0, color: coresGrafico.texto, font: fonteGrafico }
};

export const eixoCategorias = {
  border: { display: false },
  grid: { display: false },
  ticks: { color: coresGrafico.texto, font: fonteGrafico }
};
