export interface MenuItemLayout {
  rota: string;
  nome: string;
  icone: string;
}

export const menuOperacao: MenuItemLayout[] = [
  { rota: '/dashboard', nome: 'Painel', icone: 'pi pi-home' },
  { rota: '/atendimentos', nome: 'Atendimentos', icone: 'pi pi-wave-pulse' },
  { rota: '/pacientes', nome: 'Pacientes', icone: 'pi pi-users' },
  { rota: '/leitos', nome: 'Leitos', icone: 'pi pi-building' },
  { rota: '/ocorrencias', nome: 'Ocorrências', icone: 'pi pi-exclamation-triangle' }
];

export const menuGestao: MenuItemLayout[] = [
  { rota: '/relatorios', nome: 'Relatórios', icone: 'pi pi-chart-bar' }
];

export const nomeFuncao: Record<string, string> = {
  administrador: 'Administrador',
  operador: 'Operador',
  gestor: 'Gestor',
  visitante: 'Somente leitura'
};
