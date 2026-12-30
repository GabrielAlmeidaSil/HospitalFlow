import { Component, inject, OnInit, OnDestroy, signal, effect, untracked } from '@angular/core';
import { DatePipe } from '@angular/common';
import { FormControl, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { IconFieldModule } from 'primeng/iconfield';
import { InputIconModule } from 'primeng/inputicon';
import { InputTextModule } from 'primeng/inputtext';
import { SelectModule } from 'primeng/select';
import { TableModule } from 'primeng/table';
import { DialogModule } from 'primeng/dialog';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { ConfirmationService } from 'primeng/api';
import { TabsModule } from 'primeng/tabs';

import {
  AlterarStatusAtendimentoRequest,
  AtendimentoResponse,
  FiltrosAtendimento,
  ResumoAtendimentosResponse,
  StatusAtendimento,
  MovimentacaoAtendimentoResponse
} from '../../models/atendimento.models';

import { AtendimentoService } from '../../services/atendimento.service';
import { Setor } from '../../../setores/services/setor';
import { SetorResponse } from '../../../setores/models/setor.models';
import { Paciente } from '../../../pacientes/services/paciente.service';
import { PacienteResponse } from '../../../pacientes/models/paciente.models';
import { LeitoService } from '../../../leitos/services/leito.service';
import { LeitoResponse } from '../../../leitos/models/leito.models';
import { HistoricoMovimentacoes } from '../../components/historico-movimentacoes/historico-movimentacoes';
import { Subject, Subscription, catchError, debounceTime, EMPTY, finalize, switchMap } from 'rxjs';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NotificacaoService } from '../../../../core/services/notificacao.service';
import { Auth } from '../../../../core/services/auth';
import { Indicadores } from '../../../../shared/components/indicadores/indicadores';
import { Esqueleto } from '../../../../shared/components/esqueleto/esqueleto';
import { EstadoVazio } from '../../../../shared/components/estado-vazio/estado-vazio';
import { ActivatedRoute, Router } from '@angular/router';

@Component({
  selector: 'app-atendimentos',
  imports: [
    FormsModule,
    ReactiveFormsModule,
    DatePipe,
    ButtonModule,
    IconFieldModule,
    InputIconModule,
    InputTextModule,
    SelectModule,
    TableModule,
    DialogModule,
    ConfirmDialogModule,
    TabsModule,
    HistoricoMovimentacoes,
    Indicadores,
    Esqueleto,
    EstadoVazio
  ],
  providers: [ConfirmationService],
  templateUrl: './atendimentos.html',
  styleUrl: './atendimentos.scss',
})
export class Atendimentos implements OnInit, OnDestroy {

  // SERVICES
  private atendimentoService = inject(AtendimentoService);
  private setorService = inject(Setor);
  private pacienteService = inject(Paciente);
  private leitoService = inject(LeitoService);
  private confirmationService = inject(ConfirmationService);
  private requisicaoHistorico?: Subscription;
  private notificacao = inject(NotificacaoService);

  private route = inject(ActivatedRoute);
  private router = inject(Router);

  private authService = inject(Auth);
  ehVisitante = this.authService.ehVisitante();
  podeCadastrar = this.authService.podeCadastrar;


  // DADOS
  atendimentos = signal<AtendimentoResponse[]>([]);
  setores = signal<SetorResponse[]>([]);
  pacientes = signal<PacienteResponse[]>([]);
  leitosDisponiveis = signal<LeitoResponse[]>([]);
  
  carregando = signal(false);


  // RESUMO
  resumoCarregado = signal(false);
  resumo = signal<ResumoAtendimentosResponse>({
    total: 0,
    em_atendimento: 0,
    observacao: 0,
    internados: 0,
    altas: 0
  });


  // FILTROS
  busca = signal('');
  statusSelecionado = signal<StatusAtendimento | null>(null);
  setorSelecionado = signal<number | null>(null);
  situacaoSelecionada = signal<boolean | null>(null);


  // OPÇÕES STATUS
  statusOpcoes: {
    nome: string;
    valor: StatusAtendimento | null;
  }[] = [
    {
      nome: 'Todos',
      valor: null
    },
    {
      nome: 'Em atendimento',
      valor: 'em_atendimento'
    },
    {
      nome: 'Em observação',
      valor: 'observacao'
    },
    {
      nome: 'Internado',
      valor: 'internado'
    },
    {
      nome: 'Alta',
      valor: 'alta'
    }
  ];


  // OPÇÕES SITUAÇÃO
  situacaoOpcoes: {
    nome: string;
    valor: boolean | null;
  }[] = [
    {
      nome: 'Todos',
      valor: null
    },
    {
      nome: 'Em aberto',
      valor: true
    },
    {
      nome: 'Encerrados',
      valor: false
    }
  ];


  // TEXTO STATUS
  nomeStatus: Record<StatusAtendimento, string> = {
    em_atendimento: 'Em atendimento',
    observacao: 'Em observação',
    internado: 'Internado',
    alta: 'Alta'
  };


  // OPÇÕES ALTERAR STATUS (SEM ALTA)
  statusAlteraveis: {
    nome: string;
    valor: AlterarStatusAtendimentoRequest['status'];
  }[] = [
    { nome: 'Em atendimento', valor: 'em_atendimento' },
    { nome: 'Em observação', valor: 'observacao' },
    { nome: 'Internado', valor: 'internado' }
  ];


  // ATENDIMENTO ESCOLHIDO NA TABELA
  atendimentoSelecionado = signal<AtendimentoResponse | null>(null);


  // MODAIS
  visibleNovo: boolean = false;
  visibleDetalhes: boolean = false;
  visibleStatus: boolean = false;
  visibleTransferencia: boolean = false;
  salvando = signal(false);


  // FORM NOVO ATENDIMENTO
  formNovo = new FormGroup({
    paciente_id: new FormControl<number | null>(null, Validators.required),
    setor_id: new FormControl<number | null>(null),
    leito_id: new FormControl<number | null>(null)
  });


  // FORM ALTERAR STATUS
  novoStatus = signal<AlterarStatusAtendimentoRequest['status'] | null>(null);


  // FORM TRANSFERÊNCIA
  formTransferencia = new FormGroup({
    setor_id: new FormControl<number | null>(null, Validators.required),
    leito_id: new FormControl<number | null>(null)
  });


  ngOnInit(): void {
    this.carregarSetores();
    this.atualizarDados();
  }

  private aoCarregarUsuario = effect(() => {
    if (this.authService.usuario()) {
      untracked(() => this.abrirPeloAtalho());
    }
  });

  private abrirPeloAtalho() {
    if (!this.route.snapshot.queryParamMap.has('novo')) {
      return;
    }

    if (this.podeCadastrar()) {
      this.abrirNovo();
    }

    this.router.navigate([], { queryParams: {}, replaceUrl: true });
  }

  ngOnDestroy(): void {
    this.requisicaoHistorico?.unsubscribe();
  }


  atualizarDados() {
    this.listarAtendimentos();
    this.carregarResumo();
  }


  carregarSetores() {

    this.setorService
      .listarSetores()
      .subscribe({

        next: (setores) => {
          this.setores.set(setores);
        },

        error: (erro) => {
          console.error('Erro ao carregar setores: ', erro);
          this.notificacao.erroHttp(erro, 'Não foi possível carregar os setores.');
        }

      });
  }


  listarAtendimentos() {

    this.carregando.set(true);

    const filtros: FiltrosAtendimento = {};


    // BUSCA
    const busca = this.busca().trim();

    if (busca) {
      filtros.busca = busca;
    }


    // STATUS
    const status = this.statusSelecionado();

    if (status !== null) {
      filtros.status = status;
    }


    // SETOR
    const setorId = this.setorSelecionado();

    if (setorId !== null) {
      filtros.setor_id = setorId;
    }


    // SITUAÇÃO
    const situacao = this.situacaoSelecionada();

    if (situacao !== null) {
      filtros.aberto = situacao;
    }


    // API
    this.atendimentoService
      .listar(filtros)
      .subscribe({

        next: (atendimentos) => {
          this.atendimentos.set(atendimentos);
          this.carregando.set(false);
        },

        error: (erro) => {
          console.error('Erro ao listar atendimentos: ', erro);
          this.notificacao.erroHttp(erro, 'Não foi possível listar os atendimentos.');
          this.carregando.set(false);
        }

      });
  }


  carregarResumo() {

    this.atendimentoService
      .resumo()
      .subscribe({

        next: (resumo) => {
          this.resumo.set(resumo);
          this.resumoCarregado.set(true);
        },

        error: (erro) => {
          console.error('Erro ao carregar resumo: ', erro);
          this.notificacao.erroHttp(erro, 'Não foi possível carregar o resumo de atendimentos.');
          this.resumoCarregado.set(true);
        }

      });
  }


  formatarCpf(cpf: string): string {
    return cpf.replace(
      /(\d{3})(\d{3})(\d{3})(\d{2})/,
      '$1.$2.$3-$4'
    );
  }


  calcularPercentual(valor: number): number {

    const total = this.resumo().total;

    if (total === 0) {
      return 0;
    }

    return Math.round(
      (valor / total) * 100
    );
  }


  carregarPacientesAtivos() {
    this.pacienteService.listar({ ativo: true, total_pagina: 100 }).subscribe({
      next: (pacientes) => {
        this.pacientes.set(pacientes.items);
      },
      error: (erro) => {
        console.error('Erro ao carregar pacientes: ', erro);
        this.notificacao.erroHttp(erro, 'Não foi possível carregar os pacientes ativos.');
      }
    });
  }


  // BUSCA NA API QUEM NÃO VEIO NOS PRIMEIROS 100
  private buscaPaciente = new Subject<string>();

  private aoBuscarPaciente = this.buscaPaciente.pipe(
    debounceTime(300),
    switchMap((busca) => {
      if (!busca) {
        return EMPTY;
      }

      return this.pacienteService.listar({ ativo: true, busca, total_pagina: 100 }).pipe(
        catchError((erro) => {
          console.error('Erro ao buscar pacientes: ', erro);
          this.notificacao.erroHttp(erro, 'Não foi possível buscar os pacientes.');

          return EMPTY;
        })
      );
    }),
    takeUntilDestroyed()
  ).subscribe((resultado) => {
    this.pacientes.update((atuais) => {
      const ids = new Set(atuais.map((paciente) => paciente.id));

      return [...atuais, ...resultado.items.filter((paciente) => !ids.has(paciente.id))];
    });
  });

  buscarPaciente(busca: string | null) {
    this.buscaPaciente.next((busca ?? '').trim());
  }


  carregarLeitosDisponiveis(setorId: number | null) {
    this.leitosDisponiveis.set([]);

    if (setorId === null) {
      return;
    }

    this.leitoService.listar({ setor_id: setorId, status: 'disponivel', ativo: true }).subscribe({
      next: (leitos) => {
        this.leitosDisponiveis.set(leitos);
      },
      error: (erro) => {
        console.error('Erro ao carregar leitos: ', erro);
        this.notificacao.erroHttp(erro, 'Não foi possível carregar os leitos disponíveis.');
      }
    });
  }


  // NOVO ATENDIMENTO
  abrirNovo() {
    this.formNovo.reset({ paciente_id: null, setor_id: null, leito_id: null });
    this.leitosDisponiveis.set([]);
    this.carregarPacientesAtivos();
    this.visibleNovo = true;
  }

  salvarNovo() {
    if (this.salvando()) return;

    if (this.formNovo.invalid) {
      this.formNovo.markAllAsTouched();
      return;
    }

    const { paciente_id, setor_id, leito_id } = this.formNovo.getRawValue();
    if (paciente_id === null) return;

    this.salvando.set(true);

    this.atendimentoService.criar({ paciente_id, setor_id, leito_id }).pipe(finalize(() => this.salvando.set(false))).subscribe({
      next: () => {
        this.visibleNovo = false;
        this.atualizarDados();

        this.notificacao.sucesso('Atendimento criado.');
      },
      error: (erro) => {
        console.error('Erro ao criar atendimento: ', erro);
        this.notificacao.erroHttp(erro, 'Não foi possível criar o atendimento.');
      }
    });
  }


  // DETALHES
  abrirDetalhes(atendimento: AtendimentoResponse) {
    this.resetarHistorico();
    this.atendimentoSelecionado.set(atendimento);
    this.visibleDetalhes = true;
  }


  // ALTERAR STATUS
  abrirAlterarStatus(atendimento: AtendimentoResponse) {
    this.atendimentoSelecionado.set(atendimento);
    this.novoStatus.set(atendimento.status === 'alta' ? null : atendimento.status);
    this.visibleStatus = true;
  }

  salvarStatus() {
    if (this.salvando()) return;

    const atendimento = this.atendimentoSelecionado();
    const status = this.novoStatus();
    if (atendimento === null || status === null) return;

    this.salvando.set(true);

    this.atendimentoService.alterarStatus(atendimento.id, { status }).pipe(finalize(() => this.salvando.set(false))).subscribe({
      next: () => {
        this.visibleStatus = false;
        this.atualizarDados();

        this.notificacao.sucesso('Status alterado.');
      },
      error: (erro) => {
        console.error('Erro ao alterar status: ', erro);
        this.notificacao.erroHttp(erro, 'Não foi possível alterar o status.');
      }
    });
  }


  // TRANSFERÊNCIA
  abrirTransferencia(atendimento: AtendimentoResponse) {
    this.atendimentoSelecionado.set(atendimento);
    this.formTransferencia.reset({ setor_id: null, leito_id: null });
    this.leitosDisponiveis.set([]);
    this.visibleTransferencia = true;
  }

  salvarTransferencia() {
    if (this.salvando()) return;

    if (this.formTransferencia.invalid) {
      this.formTransferencia.markAllAsTouched();
      return;
    }

    const atendimento = this.atendimentoSelecionado();
    const { setor_id, leito_id } = this.formTransferencia.getRawValue();
    if (atendimento === null || setor_id === null) return;

    this.salvando.set(true);

    this.atendimentoService.transferir(atendimento.id, { setor_id, leito_id }).pipe(finalize(() => this.salvando.set(false))).subscribe({
      next: () => {
        this.visibleTransferencia = false;
        this.atualizarDados();

        this.notificacao.sucesso('Paciente transferido.');
      },
      error: (erro) => {
        console.error('Erro ao transferir paciente: ', erro);
        this.notificacao.erroHttp(erro, 'Não foi possível transferir o paciente.');
      }
    });
  }


  // ALTA
  darAlta(atendimento: AtendimentoResponse) {
    this.confirmationService.confirm({
      header: 'Dar alta',
      message: `Deseja realmente dar alta para ${atendimento.paciente.nome}?`,
      icon: 'pi pi-exclamation-triangle',
      acceptLabel: 'Dar alta',
      rejectLabel: 'Cancelar',
      acceptButtonProps: { severity: 'success' },
      rejectButtonProps: { severity: 'secondary', outlined: true },
      accept: () => {
        this.atendimentoService.darAlta(atendimento.id).subscribe({
          next: () => {
            this.atualizarDados();

            this.notificacao.sucesso(`Alta registrada para ${atendimento.paciente.nome}.`);
          },
          error: (erro) => {
            console.error('Erro ao dar alta: ', erro);
            this.notificacao.erroHttp(erro, 'Não foi possível dar alta.');
          }
        });
      }
    });
  }


  //MOVIMENTACOES
  movimentacoes = signal<MovimentacaoAtendimentoResponse[]>([]);
  carregandoHistorico = signal(false);
  erroHistorico = signal('');
  abaDetalhes = signal<'geral' | 'historico'>('geral')

  carregarMovimentacoes(atendimentoId: number) {

    this.requisicaoHistorico?.unsubscribe();
    this.movimentacoes.set([])
    this.erroHistorico.set('')
    this.carregandoHistorico.set(true)

    this.requisicaoHistorico =
      this.atendimentoService.listarMovimentacoes(atendimentoId).subscribe({
      next: (historicoMovimentacoes) => {
        this.movimentacoes.set(historicoMovimentacoes)
        this.carregandoHistorico.set(false)
      },

      error: (erro) => {
        console.error('Erro ao carregar movimentações: ', erro)
        this.erroHistorico.set(
          'Não foi possível carregar o histórico.'
        )

        this.carregandoHistorico.set(false)
      }
    })
  }


  trocarAbasDetalhes(aba: string | number | undefined) {

    if (aba !== 'geral' && aba !== 'historico') {
      return;
    }

    this.abaDetalhes.set(aba);

    if (aba == 'historico') {
      const atendimento = this.atendimentoSelecionado();

      if (atendimento) {
        this.carregarMovimentacoes(atendimento.id);
      }
    }
  }

  
  resetarHistorico() {
    this.requisicaoHistorico?.unsubscribe();
    this.abaDetalhes.set('geral')
    this.movimentacoes.set([]);
    this.erroHistorico.set('')
    this.carregandoHistorico.set(false);
  }
}