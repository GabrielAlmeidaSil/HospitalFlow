import { StatusLeito } from './leito.models';

export interface AparenciaStatusLeito {
  nome: string;
  icone: string;
  selo: string;
  cor: string;
}

export const aparenciaLeito: Record<StatusLeito, AparenciaStatusLeito> = {
  ocupado: { nome: 'Ocupado', icone: 'pi pi-user', selo: 'selo-azul', cor: '#006CD7' },
  higienizacao: { nome: 'Higienização', icone: 'pi pi-sparkles', selo: 'selo-ambar', cor: '#E8A317' },
  manutencao: { nome: 'Manutenção', icone: 'pi pi-wrench', selo: 'selo-roxo', cor: '#7A45D6' },
  disponivel: { nome: 'Disponível', icone: 'pi pi-check', selo: 'selo-verde', cor: '#12A37A' }
};
