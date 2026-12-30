import { Component, inject, OnInit, signal } from '@angular/core';
import { FormControl, FormGroup, FormsModule, Validators, ReactiveFormsModule } from '@angular/forms';
import { finalize } from 'rxjs';

import { ButtonModule } from 'primeng/button';
import { IconFieldModule } from 'primeng/iconfield';
import { InputIconModule } from 'primeng/inputicon';
import { InputTextModule } from 'primeng/inputtext';
import { SelectModule } from 'primeng/select';
import { TableModule } from 'primeng/table';
import { DialogModule } from 'primeng/dialog';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { ConfirmationService } from 'primeng/api';

import { LeitoService } from '../../services/leito.service';
import { CriarLeitoRequest, FiltrosLeito, LeitoResponse, ResumoLeitosResponse, StatusLeito } from '../../models/leito.models';
import { Setor } from '../../../setores/services/setor';
import { SetorResponse } from '../../../setores/models/setor.models';
import { NotificacaoService } from '../../../../core/services/notificacao.service';
import { Auth } from '../../../../core/services/auth';
import { Indicadores } from '../../../../shared/components/indicadores/indicadores';
import { Esqueleto } from '../../../../shared/components/esqueleto/esqueleto';
import { EstadoVazio } from '../../../../shared/components/estado-vazio/estado-vazio';
import { ActivatedRoute } from '@angular/router';
import { DatePipe } from '@angular/common';
import { SelectButtonModule } from 'primeng/selectbutton';
import { MapaLeitos } from '../../components/mapa-leitos/mapa-leitos';
import { AparenciaStatusLeito, aparenciaLeito } from '../../models/leito-status';
import { AtendimentoService } from '../../../atendimentos/services/atendimento.service';
import { AtendimentoResponse } from '../../../atendimentos/models/atendimento.models';
import { TempoRelativoPipe } from '../../../../shared/pipes/tempo-relativo.pipe';

@Component({
  selector: 'app-leitos',
  imports: [
    FormsModule,
    ReactiveFormsModule,
    ButtonModule,
    IconFieldModule,
    InputIconModule,
    InputTextModule,
    SelectModule,
    TableModule,
    DialogModule,
    ConfirmDialogModule,
    Indicadores,
    Esqueleto,
    EstadoVazio,
    SelectButtonModule,
    MapaLeitos,
    DatePipe,
    TempoRelativoPipe
  ],
  providers: [ConfirmationService],
  templateUrl: './leitos.html',
  styleUrl: './leitos.scss',
})
export class Leitos implements OnInit {
  // SERVICES
  private leitoService = inject(LeitoService);
  private setorService = inject(Setor);
  private confirmationService = inject(ConfirmationService);
  private notificacao = inject(NotificacaoService);

  private atendimentoService = inject(AtendimentoService);
  private route = inject(ActivatedRoute);

  private authService = inject(Auth);
  ehVisitante = this.authService.ehVisitante();
  podeCadastrar = this.authService.podeCadastrar;

  // DADOS QUE VEM DA API/BANCO
  leitos = signal<LeitoResponse[]>([]);
  setores = signal<SetorResponse[]>([]);
  resumoCarregado = signal(false);
  resumo = signal<ResumoLeitosResponse>({
    total: 0,
    disponiveis: 0,
    ocupados: 0,
    higienizacao: 0,
    manutencao: 0
  });

  carregando = signal(false);
  erro = signal('');

  // VALORES DOS FILTROS
  busca = signal('');
  setorSelecionado = signal<number | null>(null);
  statusSelecionado = signal<StatusLeito | null>(null);
  situacaoSelecionada = signal<boolean | null>(null);

  // OPCOES SELECT
  statusOpcoes = [
    { nome: 'Todos', valor: null },
    { nome: 'Disponível', valor: 'disponivel' },
    { nome: 'Ocupado', valor: 'ocupado' },
    { nome: 'Higienização', valor: 'higienizacao' },
    { nome: 'Manutenção', valor: 'manutencao' }
  ];

  situacaoOpcoes = [
    { nome: 'Todos', valor: null },
    { nome: 'Ativos', valor: true },
    { nome: 'Inativos', valor: false }
  ];

  aparencia: Record<string, AparenciaStatusLeito> = aparenciaLeito;

  modoOpcoes = [
    { nome: 'Mapa', valor: 'mapa', icone: 'pi pi-th-large' },
    { nome: 'Tabela', valor: 'tabela', icone: 'pi pi-list' }
  ];

  private readonly modoKey = 'hospitalflow_leitos_modo';
  modo = signal(localStorage.getItem(this.modoKey) === 'tabela' ? 'tabela' : 'mapa');

  trocarModo(modo: string) {
    this.modo.set(modo);
    localStorage.setItem(this.modoKey, modo);
  }

  ocupantes = signal<Record<number, AtendimentoResponse>>({});
  leitoSelecionado = signal<LeitoResponse | null>(null);
  detalhesVisivel: boolean = false;

  abrirDetalhes(leito: LeitoResponse) {
    this.leitoSelecionado.set(leito);
    this.detalhesVisivel = true;
  }

  editarPeloMapa(leito: LeitoResponse) {
    this.detalhesVisivel = false;
    this.abrirEdicao(leito);
  }

  alterarSituacaoPeloMapa(leito: LeitoResponse) {
    this.detalhesVisivel = false;
    this.alterarSituacao(leito);
  }

  liberarPeloMapa(leito: LeitoResponse) {
    this.detalhesVisivel = false;
    this.liberar(leito);
  }

  manutencaoPeloMapa(leito: LeitoResponse) {
    this.detalhesVisivel = false;
    this.colocarEmManutencao(leito);
  }

  carregarOcupantes() {
    this.atendimentoService.listar({ aberto: true }).subscribe({
      next: (atendimentos) => {
        const ocupantes: Record<number, AtendimentoResponse> = {};

        for (const atendimento of atendimentos) {
          if (atendimento.leito_id !== null) {
            ocupantes[atendimento.leito_id] = atendimento;
          }
        }

        this.ocupantes.set(ocupantes);
      },
      error: (erro) => {
        console.error('Erro ao carregar ocupantes dos leitos: ', erro);
        this.notificacao.erroHttp(erro, 'Não foi possível carregar os pacientes dos leitos.');
      }
    });
  }

  // MODAL CRIAR/EDITAR LEITO
  visible: boolean = false;
  salvando = signal(false);
  leitoEmEdicao = signal<LeitoResponse | null>(null);

  formLeito = new FormGroup({
    codigo: new FormControl('', {
      nonNullable: true,
      validators: [
        Validators.required,
        Validators.minLength(2),
        Validators.maxLength(10)
      ]
    }),

    setor_id: new FormControl<number | null>(null, Validators.required)
  });

  // ID DO LEITO QUE ESTA SENDO ATIVADO/DESATIVADO/LIBERADO
  processandoId = signal<number | null>(null);

  ngOnInit(): void {
    const status = this.route.snapshot.queryParamMap.get('status');

    if (status && status in aparenciaLeito) {
      this.statusSelecionado.set(status as StatusLeito);
    }

    this.carregarSetores();
    this.atualizarDados();
  }

  // ATUALIZA CARDS E TABELA 
  atualizarDados() {
    this.carregarLeitos();
    this.carregarResumo();
    this.carregarOcupantes();
  }

  // BUSCA LEITO COM OS FILTROS
  carregarLeitos() {
    this.carregando.set(true);
    this.erro.set('');

    const filtros: FiltrosLeito = {};

    const busca = this.busca().trim();
    if (busca) {
      filtros.busca = busca;
    }

    const setorId = this.setorSelecionado();
    if (setorId !== null) {
      filtros.setor_id = setorId;
    }

    const status = this.statusSelecionado();
    if (status !== null) {
      filtros.status = status;
    }

    const situacao = this.situacaoSelecionada();
    if (situacao !== null) {
      filtros.ativo = situacao;
    }

    this.leitoService.listar(filtros).subscribe({
      next: (leitos) => {
        this.leitos.set(leitos);
        this.carregando.set(false);
      },
      error: (erro) => {
        console.error('Erro ao carregar leitos: ', erro);
        this.notificacao.erroHttp(erro, 'Não foi possível carregar os leitos.');
        this.carregando.set(false);
      }
    });
  }

  // BUSCA SETORES PARA OS SELECTS
  carregarSetores() {
    this.setorService.listarSetores().subscribe({
      next: (setores) => {
        this.setores.set(setores);
      },
      error: (erro) => {
        console.error('Erro ao carregar setores: ', erro);
        this.notificacao.erroHttp(erro, 'Não foi possível carregar os setores.');
      }
    });
  }

  // BUSCA AS INFORMAÇÕES DOS CARDS
  carregarResumo() {
    this.leitoService.resumo().subscribe({
      next: (resumo) => {
        this.resumo.set(resumo);
        this.resumoCarregado.set(true);
      },
      error: (erro) => {
        console.error('Erro ao carregar resumo dos leitos: ', erro);
        this.notificacao.erroHttp(erro, 'Não foi possível carregar o resumo dos leitos.');
        this.resumoCarregado.set(true);
      }
    });
  }

  // CALCULO PORCENTAGEM CARD
  calcularPercentuais(valor: number): number {
    const total = this.resumo().total;

    if (total === 0) {
      return 0;
    }

    return Math.round((valor / total) * 100);
  }

  // ABRE O MODAL VAZIO
  abrirCriacao() {
    this.leitoEmEdicao.set(null);
    this.formLeito.reset({ codigo: '', setor_id: null });
    this.formLeito.controls.setor_id.enable();
    this.visible = true;
  }

  // ABRE O MODAL PREENCHIDO
  abrirEdicao(leito: LeitoResponse) {
    this.leitoEmEdicao.set(leito);
    this.formLeito.reset({ codigo: leito.codigo, setor_id: leito.setor_id });

    // LEITO COM PACIENTE NÃO PODE MUDAR DE SETOR
    if (leito.status === 'ocupado') {
      this.formLeito.controls.setor_id.disable();
    } else {
      this.formLeito.controls.setor_id.enable();
    }

    this.visible = true;
  }

  // CRIA OU EDITA O LEITO
  salvar() {
    if (this.salvando()) return;

    if (this.formLeito.invalid) {
      this.formLeito.markAllAsTouched();
      return;
    }

    const { codigo, setor_id } = this.formLeito.getRawValue();
    if (setor_id === null) return;

    const dados: CriarLeitoRequest = { codigo: codigo.trim(), setor_id };
    const leito = this.leitoEmEdicao();

    const requisicao = leito
      ? this.leitoService.editar(leito.id, dados)
      : this.leitoService.criar(dados);

    this.salvando.set(true);

    requisicao.pipe(finalize(() => this.salvando.set(false))).subscribe({
      next: (salvo) => {
        this.visible = false;
        this.atualizarDados();

        this.notificacao.sucesso(`Leito ${salvo.codigo} ${leito ? 'atualizado' : 'criado'}.`);
      },
      error: (erro) => {
        console.error('Erro ao salvar leito: ', erro);
        this.notificacao.erroHttp(erro, 'Não foi possível salvar o leito.');
      }
    });
  }

  // ATIVAR E DESATIVAR PEDINDO CONFIRMAÇÃO
  alterarSituacao(leito: LeitoResponse) {
    if (!leito.ativo) {
      this.enviarAlteracaoSituacao(leito, true);
      return;
    }

    this.confirmationService.confirm({
      header: 'Desativar leito',
      message: `Deseja realmente desativar o leito ${leito.codigo}?`,
      icon: 'pi pi-exclamation-triangle',
      acceptLabel: 'Desativar',
      rejectLabel: 'Cancelar',
      acceptButtonProps: { severity: 'danger' },
      rejectButtonProps: { severity: 'secondary', outlined: true },
      accept: () => this.enviarAlteracaoSituacao(leito, false)
    });
  }

  // CHAMA A API E CONFIRMA SE DEU CERTO OU NAO
  private enviarAlteracaoSituacao(leito: LeitoResponse, ativo: boolean) {
    this.processandoId.set(leito.id);

    this.leitoService.alterarSituacao(leito.id, ativo)
      .pipe(finalize(() => this.processandoId.set(null)))
      .subscribe({
        next: (atualizado) => {
          this.atualizarDados();

          const acao = atualizado.ativo ? 'ativado' : 'desativado';

          this.notificacao.sucesso(`Leito ${atualizado.codigo} ${acao}.`);
        },
        error: (erro) => {
          console.error('Erro ao alterar situação do leito: ', erro);
          this.notificacao.erroHttp(erro, 'Não foi possível alterar a situação do leito.');
        }
      });
  }

  // LIBERA O LEITO DEPOIS DA HIGIENIZAÇÃO OU DA MANUTENÇÃO
  liberar(leito: LeitoResponse) {
    const etapa = leito.status === 'manutencao' ? 'manutenção' : 'higienização';

    this.confirmationService.confirm({
      header: 'Liberar leito',
      message: `A ${etapa} do leito ${leito.codigo} terminou? Ele vai ficar disponível para novos pacientes.`,
      icon: 'pi pi-check-circle',
      acceptLabel: 'Liberar',
      rejectLabel: 'Cancelar',
      acceptButtonProps: { severity: 'success' },
      rejectButtonProps: { severity: 'secondary', outlined: true },
      accept: () => this.enviarLiberacao(leito)
    });
  }

  private enviarLiberacao(leito: LeitoResponse) {
    this.processandoId.set(leito.id);

    this.leitoService.liberar(leito.id)
      .pipe(finalize(() => this.processandoId.set(null)))
      .subscribe({
        next: (liberado) => {
          this.atualizarDados();

          this.notificacao.sucesso(`Leito ${liberado.codigo} liberado.`);
        },
        error: (erro) => {
          console.error('Erro ao liberar leito: ', erro);
          this.notificacao.erroHttp(erro, 'Não foi possível liberar o leito.');
        }
      });
  }

  // TIRA O LEITO DE USO PARA CONSERTO
  podeIrParaManutencao(leito: LeitoResponse): boolean {
    return leito.ativo && (leito.status === 'disponivel' || leito.status === 'higienizacao');
  }

  colocarEmManutencao(leito: LeitoResponse) {
    this.confirmationService.confirm({
      header: 'Colocar em manutenção',
      message: `O leito ${leito.codigo} não vai receber pacientes até ser liberado. Deseja continuar?`,
      icon: 'pi pi-wrench',
      acceptLabel: 'Colocar em manutenção',
      rejectLabel: 'Cancelar',
      rejectButtonProps: { severity: 'secondary', outlined: true },
      accept: () => this.enviarManutencao(leito)
    });
  }

  private enviarManutencao(leito: LeitoResponse) {
    this.processandoId.set(leito.id);

    this.leitoService.colocarEmManutencao(leito.id)
      .pipe(finalize(() => this.processandoId.set(null)))
      .subscribe({
        next: (atualizado) => {
          this.atualizarDados();

          this.notificacao.sucesso(`Leito ${atualizado.codigo} em manutenção.`);
        },
        error: (erro) => {
          console.error('Erro ao colocar leito em manutenção: ', erro);
          this.notificacao.erroHttp(erro, 'Não foi possível colocar o leito em manutenção.');
        }
      });
  }
}
