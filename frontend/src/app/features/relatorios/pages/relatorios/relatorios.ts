import { Component, inject, OnInit, signal } from '@angular/core';
import { TabsModule } from 'primeng/tabs';
import { RelatorioService } from '../../services/relatorio.service';
import { ResumoRelatorioResponse } from '../../models/relatorio.models';
import { NotificacaoService } from '../../../../core/services/notificacao.service';

@Component({
  selector: 'app-relatorios',
  imports: [TabsModule],
  templateUrl: './relatorios.html',
  styleUrl: './relatorios.scss',
})
export class Relatorios implements OnInit {

  relatoriosService = inject(RelatorioService)
  notificacao = inject(NotificacaoService)

  resumoRelatorio = signal<ResumoRelatorioResponse>({
    entradas: 0,
    altas: 0,
    tempo_medio_permanencia_horas: '',
    transferencias: 0
  })
  
  
  carregarResumo() {
    const hoje = new Date().toISOString().slice(0, 10)

    this.relatoriosService.resumo(hoje, hoje).subscribe({
      next: (relatorios) => {
        this.resumoRelatorio.set(relatorios)
      },
      
      error: (erro) => {
        console.error('Não foi possível carregar o resumo dos relatórios: ', erro)
        this.notificacao.erroHttp(erro, 'Não foi possível carregar o resumo dos relatórios')
      }
    })
  }
















  tabs: { icon: string, title: string; value: string; content: string }[] = [];

  ngOnInit() {
    this.carregarResumo()

    this.tabs = [
        { icon: 'pi pi-wave-pulse', title: 'Atendimentos', value: '0', content: 'Tab 1 Content' },
        { icon: 'pi pi-exclamation-triangle', title: 'Ocorrências', value: '1', content: 'Tab 2 Content' }
    ];
  }
}
