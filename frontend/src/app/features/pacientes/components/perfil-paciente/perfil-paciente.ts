import { Component, computed, effect, inject, input, model, output, signal, untracked } from '@angular/core';
import { DatePipe } from '@angular/common';
import { DrawerModule } from 'primeng/drawer';
import { ButtonModule } from 'primeng/button';
import { SkeletonModule } from 'primeng/skeleton';
import { Subscription } from 'rxjs';
import { PacienteListagemResponse } from '../../models/paciente.models';
import { AtendimentoService } from '../../../atendimentos/services/atendimento.service';
import { AtendimentoResponse, MovimentacaoAtendimentoResponse, StatusAtendimento } from '../../../atendimentos/models/atendimento.models';
import { HistoricoMovimentacoes } from '../../../atendimentos/components/historico-movimentacoes/historico-movimentacoes';
import { Esqueleto } from '../../../../shared/components/esqueleto/esqueleto';
import { EstadoVazio } from '../../../../shared/components/estado-vazio/estado-vazio';
import { TempoRelativoPipe } from '../../../../shared/pipes/tempo-relativo.pipe';
import { hojeEmSaoPaulo } from '../../../../shared/utils/periodo';

@Component({
  selector: 'app-perfil-paciente',
  imports: [
    DatePipe,
    DrawerModule,
    ButtonModule,
    SkeletonModule,
    HistoricoMovimentacoes,
    Esqueleto,
    EstadoVazio,
    TempoRelativoPipe
  ],
  templateUrl: './perfil-paciente.html',
})
export class PerfilPaciente {

  private atendimentoService = inject(AtendimentoService);
  private requisicaoAtendimentos?: Subscription;
  private requisicaoHistorico?: Subscription;

  paciente = input<PacienteListagemResponse | null>(null);
  podeEditar = input(false);
  visivel = model(false);
  editar = output<PacienteListagemResponse>();

  atendimentos = signal<AtendimentoResponse[]>([]);
  selecionado = signal<AtendimentoResponse | null>(null);
  movimentacoes = signal<MovimentacaoAtendimentoResponse[]>([]);
  carregandoAtendimentos = signal(false);
  carregandoHistorico = signal(false);
  erro = signal('');

  atendimentoAtual = computed(() => this.atendimentos().find(item => item.data_saida === null) ?? null);

  nomeStatus: Record<StatusAtendimento, string> = {
    em_atendimento: 'Em atendimento',
    observacao: 'Em observação',
    internado: 'Internado',
    alta: 'Alta'
  };

  corStatus: Record<StatusAtendimento, string> = {
    em_atendimento: 'selo-azul',
    observacao: 'selo-ambar',
    internado: 'selo-roxo',
    alta: 'selo-verde'
  };

  constructor() {
    effect((aoLimpar) => {
      const paciente = this.paciente();

      if (this.visivel() && paciente) {
        untracked(() => this.carregarAtendimentos(paciente));
      }

      aoLimpar(() => {
        this.requisicaoAtendimentos?.unsubscribe();
        this.requisicaoHistorico?.unsubscribe();
      });
    });
  }

  carregarAtendimentos(paciente: PacienteListagemResponse) {
    this.atendimentos.set([]);
    this.selecionado.set(null);
    this.movimentacoes.set([]);
    this.erro.set('');
    this.carregandoHistorico.set(false);
    this.carregandoAtendimentos.set(true);

    this.requisicaoAtendimentos = this.atendimentoService.listar({ busca: paciente.cpf }).subscribe({
      next: (atendimentos) => {
        const doPaciente = atendimentos.filter(item => item.paciente_id === paciente.id);

        this.atendimentos.set(doPaciente);
        this.carregandoAtendimentos.set(false);

        if (doPaciente.length > 0) {
          this.selecionarAtendimento(this.atendimentoAtual() ?? doPaciente[0]);
        }
      },
      error: (erro) => {
        console.error('Erro ao carregar atendimentos do paciente: ', erro);
        this.erro.set('Não foi possível carregar os atendimentos deste paciente.');
        this.carregandoAtendimentos.set(false);
      }
    });
  }

  selecionarAtendimento(atendimento: AtendimentoResponse) {
    this.requisicaoHistorico?.unsubscribe();
    this.selecionado.set(atendimento);
    this.movimentacoes.set([]);
    this.erro.set('');
    this.carregandoHistorico.set(true);

    this.requisicaoHistorico = this.atendimentoService.listarMovimentacoes(atendimento.id).subscribe({
      next: (movimentacoes) => {
        this.movimentacoes.set(movimentacoes);
        this.carregandoHistorico.set(false);
      },
      error: (erro) => {
        console.error('Erro ao carregar movimentações: ', erro);
        this.erro.set('Não foi possível carregar o histórico.');
        this.carregandoHistorico.set(false);
      }
    });
  }

  formatarCpf(cpf: string): string {
    return cpf.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, '$1.$2.$3-$4');
  }

  calcularIdade(nascimento: string): string {
    const hoje = hojeEmSaoPaulo();
    const fezAniversario = hoje.slice(5) >= nascimento.slice(5);
    const anos = Number(hoje.slice(0, 4)) - Number(nascimento.slice(0, 4)) - (fezAniversario ? 0 : 1);

    if (anos < 1) {
      return 'menos de 1 ano';
    }

    return `${anos} ${anos === 1 ? 'ano' : 'anos'}`;
  }
}
