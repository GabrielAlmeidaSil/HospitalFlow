import { Component, inject, signal, OnInit, effect, untracked } from '@angular/core';
import { DatePipe } from '@angular/common';
import { FormControl, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { finalize } from 'rxjs';
import { ButtonModule } from 'primeng/button';
import { IconFieldModule } from 'primeng/iconfield';
import { InputIconModule } from 'primeng/inputicon';
import { InputTextModule } from 'primeng/inputtext';
import { SelectModule } from 'primeng/select';
import { TableModule, TableLazyLoadEvent } from 'primeng/table';
import { DialogModule } from 'primeng/dialog';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { ConfirmationService } from 'primeng/api';
import { TextareaModule } from 'primeng/textarea';
import { OcorrenciasService } from '../../services/ocorrencias.service';
import { ResumoOcorrenciasResponse } from '../../models/ocorrencias.models';
import { StatusPrioridade } from '../../models/ocorrencias.models';
import { StatusOcorrencia } from '../../models/ocorrencias.models';
import { OcorrenciaResponse } from '../../models/ocorrencias.models';
import { FiltrosOcorrencia } from '../../models/ocorrencias.models';
import { Setor } from '../../../setores/services/setor';
import { SetorResponse } from '../../../setores/models/setor.models';
import { NotificacaoService } from '../../../../core/services/notificacao.service';
import { Auth } from '../../../../core/services/auth';
import { Indicadores } from '../../../../shared/components/indicadores/indicadores';
import { Esqueleto } from '../../../../shared/components/esqueleto/esqueleto';
import { EstadoVazio } from '../../../../shared/components/estado-vazio/estado-vazio';
import { ActivatedRoute, Router } from '@angular/router';

@Component({
  selector: 'app-ocorrencias',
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
    TextareaModule,
    Indicadores,
    Esqueleto,
    EstadoVazio
  ],
  providers: [ConfirmationService],
  templateUrl: './ocorrencias.html',
  styleUrl: './ocorrencias.scss',
})
export class Ocorrencias implements OnInit {

  private notificacao = inject(NotificacaoService)
  private confirmationService = inject(ConfirmationService)

  private route = inject(ActivatedRoute);
  private router = inject(Router);

  private authService = inject(Auth);
  ehVisitante = this.authService.ehVisitante();
  podeCadastrar = this.authService.podeCadastrar;
  usuario = this.authService.usuario;

  ocorrenciaService = inject(OcorrenciasService)
  setorService = inject(Setor)

  resumoOcorrencia = signal<ResumoOcorrenciasResponse>({
    abertas: 0,
    em_resolucao: 0,
    criticas_pendentes: 0,
    resolvidas_hoje: 0
  })

  resumoCarregado = signal(false)
  carregando = signal(false)
  pagina = signal(1)
  tamanhoPagina = signal(10)
  totalRegistro = signal(0)

  atualizarDados() {
    this.carregarTabela()
    this.carregarResumo()
  }

  ngOnInit(): void {
    this.carregarSetores()
    this.atualizarDados()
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
      this.abrirNova();
    }

    this.router.navigate([], { queryParams: {}, replaceUrl: true });
  }

  //FILTROS
  busca = signal('')
  setorSelecionado = signal<number | null>(null)
  prioridadeSelecionada = signal<StatusPrioridade | null>(null)
  statusSelecionado = signal<StatusOcorrencia | null>(null)
  setores = signal<SetorResponse[]>([])

  prioridadeOpcoes: { nome: string; valor: StatusPrioridade | null }[] = [
    { nome: 'Todas', valor: null },
    { nome: 'Baixa', valor: 'baixa' },
    { nome: 'Média', valor: 'media' },
    { nome: 'Alta', valor: 'alta' },
    { nome: 'Crítica', valor: 'critica' }
  ]

  statusOpcoes: { nome: string; valor: StatusOcorrencia | null }[] = [
    { nome: 'Todos', valor: null },
    { nome: 'Aberta', valor: 'aberta' },
    { nome: 'Em resolução', valor: 'em_resolucao' },
    { nome: 'Resolvida', valor: 'resolvida' }
  ]


  //OCORRENCIAS
  ocorrencias = signal<OcorrenciaResponse[]>([])

  carregarTabela() {
    this.carregando.set(true)

    const filtros: FiltrosOcorrencia = {
      pagina: this.pagina(),
      tamanho_pagina: this.tamanhoPagina()
    }

    const busca = this.busca().trim();
    const setor = this.setorSelecionado();
    const prioridade = this.prioridadeSelecionada();
    const status = this.statusSelecionado();

    if (busca) {
      filtros.busca = busca;
    }

    if (setor !== null) {
      filtros.setor_id = setor;
    }

    if (prioridade !== null) {
      filtros.prioridade = prioridade;
    }

    if (status !== null) {
      filtros.status = status;
    }

    this.ocorrenciaService.listar(filtros).subscribe({
      next: (ocorrencias) => {
        this.ocorrencias.set(ocorrencias.items);
        this.totalRegistro.set(ocorrencias.total);
        this.carregando.set(false);
      },

      error: (erro) => {
        console.error('Erro ao carregar tabela: ', erro)
        this.notificacao.erroHttp(erro, 'Não foi possível carregar as ocorrências.')
        this.carregando.set(false)
      }
    })
  }


  carregarPagina(evento: TableLazyLoadEvent) {
    const first = evento.first ?? 0;
    const rows = evento.rows ?? this.tamanhoPagina();

    this.pagina.set(Math.floor(first / rows) + 1);
    this.tamanhoPagina.set(rows);

    this.carregarTabela();
  }


  aplicarFiltros() {
    this.pagina.set(1);
    this.carregarTabela();
  }


  carregarResumo() {
    this.ocorrenciaService.resumo().subscribe({
       next: (resumo_ocorrencias) => {
        this.resumoOcorrencia.set(resumo_ocorrencias)
        this.resumoCarregado.set(true)
       },

       error: (erro) => {
        console.error("Erro ao carregar resumo de ocorrencias: ", erro)
        this.notificacao.erroHttp(erro, 'Não foi possível carregar o resumo de ocorrências.')
        this.resumoCarregado.set(true)
       }
    })
  }


  carregarSetores() {
    this.setorService.listarSetores().subscribe({
      next: (setores) => {
        this.setores.set(setores)
      },

      error: (erro) => {
        console.error("Erro ao carregar setores: ", erro)
        this.notificacao.erroHttp(erro, 'Não foi possível carregar os setores.')
      }
    })
  }


  //NOVA OCORRENCIA
  visibleNova: boolean = false
  salvando = signal(false)

  prioridadesNova: { nome: string; valor: StatusPrioridade }[] = [
    { nome: 'Baixa', valor: 'baixa' },
    { nome: 'Média', valor: 'media' },
    { nome: 'Alta', valor: 'alta' },
    { nome: 'Crítica', valor: 'critica' }
  ]

  formNova = new FormGroup({
    titulo: new FormControl('', [Validators.required, Validators.minLength(5), Validators.maxLength(120)]),
    descricao: new FormControl('', [Validators.required, Validators.minLength(10), Validators.maxLength(2000)]),
    prioridade: new FormControl<StatusPrioridade | null>(null, Validators.required),
    setor_id: new FormControl<number | null>(null, Validators.required)
  })

  abrirNova() {
    this.formNova.reset({ titulo: '', descricao: '', prioridade: null, setor_id: null })
    this.visibleNova = true
  }

  salvarNova() {
    if (this.salvando()) return

    if (this.formNova.invalid) {
      this.formNova.markAllAsTouched()
      return
    }

    const { titulo, descricao, prioridade, setor_id } = this.formNova.getRawValue()
    if (!titulo || !descricao || prioridade === null || setor_id === null) return

    this.salvando.set(true)

    this.ocorrenciaService.criar({ titulo, descricao, prioridade, setor_id }).pipe(finalize(() => this.salvando.set(false))).subscribe({
      next: () => {
        this.visibleNova = false
        this.atualizarDados()

        this.notificacao.sucesso('Ocorrência criada.')
      },

      error: (erro) => {
        console.error("Erro ao criar ocorrencia: ", erro)
        this.notificacao.erroHttp(erro, 'Não foi possível criar a ocorrência.')
      }
    })
  }


  //OCORRENCIA ESCOLHIDA NA TABELA
  ocorrenciaSelecionada = signal<OcorrenciaResponse | null>(null)


  //DETALHES
  visibleDetalhes: boolean = false

  abrirDetalhes(ocorrencia: OcorrenciaResponse) {
    this.ocorrenciaSelecionada.set(ocorrencia)
    this.visibleDetalhes = true
  }


  //ASSUMIR
  processandoId = signal<number | null>(null)

  assumirOcorrencia(ocorrencia: OcorrenciaResponse) {
    this.confirmationService.confirm({
      header: 'Assumir ocorrência',
      message: `Deseja assumir a ocorrência "${ocorrencia.titulo}"? Você vai ficar como responsável.`,
      icon: 'pi pi-user-plus',
      acceptLabel: 'Assumir',
      rejectLabel: 'Cancelar',
      rejectButtonProps: { severity: 'secondary', outlined: true },
      accept: () => this.enviarAssumir(ocorrencia)
    })
  }

  private enviarAssumir(ocorrencia: OcorrenciaResponse) {
    this.processandoId.set(ocorrencia.id)

    this.ocorrenciaService.assumir(ocorrencia.id).pipe(finalize(() => this.processandoId.set(null))).subscribe({
      next: () => {
        this.atualizarDados()

        this.notificacao.sucesso('Você assumiu a ocorrência.')
      },

      error: (erro) => {
        console.error("Erro ao assumir ocorrencia: ", erro)
        this.notificacao.erroHttp(erro, 'Não foi possível assumir a ocorrência.')
      }
    })
  }


  //DEVOLVER
  podeDevolver(ocorrencia: OcorrenciaResponse): boolean {
    const usuario = this.usuario()

    if (ocorrencia.status !== 'em_resolucao' || !usuario) return false

    return ocorrencia.responsavel?.id === usuario.id || this.authService.podeDevolverDeOutro()
  }

  devolverOcorrencia(ocorrencia: OcorrenciaResponse) {
    const responsavel = ocorrencia.responsavel?.id === this.usuario()?.id ? 'Você' : ocorrencia.responsavel?.nome

    this.confirmationService.confirm({
      header: 'Devolver ocorrência',
      message: `Deseja devolver a ocorrência "${ocorrencia.titulo}"? ${responsavel} deixa de ser responsável e ela volta para as abertas.`,
      icon: 'pi pi-undo',
      acceptLabel: 'Devolver',
      rejectLabel: 'Cancelar',
      rejectButtonProps: { severity: 'secondary', outlined: true },
      accept: () => this.enviarDevolucao(ocorrencia)
    })
  }

  private enviarDevolucao(ocorrencia: OcorrenciaResponse) {
    this.processandoId.set(ocorrencia.id)

    this.ocorrenciaService.devolver(ocorrencia.id).pipe(finalize(() => this.processandoId.set(null))).subscribe({
      next: () => {
        this.atualizarDados()

        this.notificacao.sucesso('Ocorrência devolvida.')
      },

      error: (erro) => {
        console.error("Erro ao devolver ocorrencia: ", erro)
        this.notificacao.erroHttp(erro, 'Não foi possível devolver a ocorrência.')
      }
    })
  }


  //RESOLVER
  visibleResolver: boolean = false

  formResolver = new FormGroup({
    descricao_resolucao: new FormControl('', [Validators.required, Validators.minLength(10), Validators.maxLength(2000)])
  })

  abrirResolver(ocorrencia: OcorrenciaResponse) {
    this.ocorrenciaSelecionada.set(ocorrencia)
    this.formResolver.reset({ descricao_resolucao: '' })
    this.visibleResolver = true
  }

  salvarResolver() {
    if (this.salvando()) return

    if (this.formResolver.invalid) {
      this.formResolver.markAllAsTouched()
      return
    }

    const ocorrencia = this.ocorrenciaSelecionada()
    const { descricao_resolucao } = this.formResolver.getRawValue()
    if (ocorrencia === null || !descricao_resolucao) return

    this.salvando.set(true)

    this.ocorrenciaService.resolver(ocorrencia.id, { descricao_resolucao }).pipe(finalize(() => this.salvando.set(false))).subscribe({
      next: () => {
        this.visibleResolver = false
        this.atualizarDados()

        this.notificacao.sucesso('Ocorrência resolvida.')
      },

      error: (erro) => {
        console.error("Erro ao resolver ocorrencia: ", erro)
        this.notificacao.erroHttp(erro, 'Não foi possível resolver a ocorrência.')
      }
    })
  }

}
