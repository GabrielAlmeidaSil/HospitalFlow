import { Component, inject, signal, OnInit, effect, untracked } from '@angular/core';
import { FormControl, FormGroup, FormsModule, Validators, ReactiveFormsModule } from '@angular/forms';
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
import { Paciente } from '../../services/paciente.service';
import { CriarPacienteRequest, FiltrosPaciente, PacienteResponse, ResumoPacientesResponse, PacienteListagemResponse } from '../../models/paciente.models';
import { NotificacaoService } from '../../../../core/services/notificacao.service';
import { Auth } from '../../../../core/services/auth';
import { Indicadores } from '../../../../shared/components/indicadores/indicadores';
import { Esqueleto } from '../../../../shared/components/esqueleto/esqueleto';
import { EstadoVazio } from '../../../../shared/components/estado-vazio/estado-vazio';
import { ActivatedRoute, Router } from '@angular/router';
import { PerfilPaciente } from '../../components/perfil-paciente/perfil-paciente';

@Component({
  selector: 'app-pacientes',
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
    PerfilPaciente
  ],
  providers: [ConfirmationService],
  templateUrl: './pacientes.html',
  styleUrl: './pacientes.scss',
})
export class Pacientes implements OnInit {
  busca = signal('');
  carregando = signal(false);
  situacaoSelecionada = signal<boolean | null>(null);
  pacientes = signal<PacienteListagemResponse[]>([]);
  pagina = signal(1);
  tamanhoPagina = signal(10);
  totalRegistro = signal(0);

  //INJECAO DE SERVICES
  private pacienteService = inject(Paciente)
  private notificacao = inject(NotificacaoService)
  private confirmationService = inject(ConfirmationService)

  private route = inject(ActivatedRoute);
  private router = inject(Router);

  private authService = inject(Auth);
  ehVisitante = this.authService.ehVisitante();
  podeCadastrar = this.authService.podeCadastrar;


  //RESUMO CARDS
  resumoCarregado = signal(false);
  resumo = signal<ResumoPacientesResponse>({
    total: 0,
    ativos: 0,
    inativos: 0
  });

  
  //OPÇÕES DE SITUAÇÕES
  situacaoOpcoes: {
    nome: string;
    valor: boolean | null;
  }[] = [
    {
      nome: 'Todos',
      valor: null
    },
    {
      nome: 'Ativos',
      valor: true
    },
    {
      nome: 'Inativos',
      valor: false
    }
  ];


  ngOnInit(): void {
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
      this.abrirCriacao();
    }

    this.router.navigate([], { queryParams: {}, replaceUrl: true });
  }

  pacienteDoPerfil = signal<PacienteListagemResponse | null>(null);
  perfilVisivel = signal(false);

  abrirPerfil(paciente: PacienteListagemResponse) {
    this.pacienteDoPerfil.set(paciente);
    this.perfilVisivel.set(true);
  }

  editarPeloPerfil(paciente: PacienteListagemResponse) {
    this.perfilVisivel.set(false);
    this.abrirEdicao(paciente);
  }

  atualizarDados() {
    this.listarPacientes();
    this.carregarResumo();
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


  formatarCpf(cpf: string): string {
    return cpf.replace(
      /(\d{3})(\d{3})(\d{3})(\d{2})/,
      '$1.$2.$3-$4'
    );
  }

  //FORMATAR DATA PARA (DD-MM-YYYY)
  formatarData(data: string): string {
    const [ano, mes, dia] = data.split('-');

    return `${dia}/${mes}/${ano}`;
  }

  //FORMULARIO DE CRIAR NOVO PACIENTE
  pacienteEmEdicao = signal<PacienteResponse | null>(null);
  visible: boolean = false;
  salvando = signal(false);

  formPaciente = new FormGroup({
    nome: new FormControl('', {
      nonNullable: true,
      validators: [
        Validators.required,
        Validators.minLength(3),
        Validators.maxLength(120)
      ]
    }),

    cpf: new FormControl('', {
      nonNullable: true,
      validators: [
        Validators.required,
        Validators.minLength(11),
        Validators.maxLength(11),
        Validators.pattern(/^\d{11}$/)
      ]
    }),

    data_nascimento: new FormControl('', {
      nonNullable: true,
      validators: [
        Validators.required
      ]
    })
  })

  // ABRE O MODAL VAZIO
  abrirCriacao() {
    this.pacienteEmEdicao.set(null);
    this.formPaciente.reset({ nome: '', cpf: '', data_nascimento: '' });
    this.visible = true;
  }

  // ABRE O MODAL PREENCHIDO
  abrirEdicao(paciente: PacienteResponse) {
    this.pacienteEmEdicao.set(paciente);
    this.formPaciente.reset({ nome: paciente.nome, cpf: paciente.cpf, data_nascimento: paciente.data_nascimento });
    this.visible = true;
  }

  // CRIA OU EDITA O PACIENTE
  salvar() {
    if (this.salvando()) return;

    if (this.formPaciente.invalid) {
      this.formPaciente.markAllAsTouched();
      return;
    }

    const { nome, cpf, data_nascimento } = this.formPaciente.getRawValue();

    const dados: CriarPacienteRequest = { nome: nome.trim(), cpf, data_nascimento };
    const paciente = this.pacienteEmEdicao();

    const requisicao = paciente
      ? this.pacienteService.editar(paciente.id, dados)
      : this.pacienteService.criar(dados);

    this.salvando.set(true);

    requisicao.pipe(finalize(() => this.salvando.set(false))).subscribe({
      next: () => {
        this.visible = false;
        this.atualizarDados();

        this.notificacao.sucesso(paciente ? 'Paciente atualizado.' : 'Paciente cadastrado.');
      },
      error: (erro) => {
        console.error('Erro ao salvar paciente: ', erro);
        this.notificacao.erroHttp(erro, 'Não foi possível salvar o paciente.');
      }
    });
  }


  listarPacientes() {
    this.carregando.set(true);

    const filtros: FiltrosPaciente = {
      paginas: this.pagina(),
      total_pagina: this.tamanhoPagina()
    };

    const busca = this.busca().trim();

    if (busca) {
      filtros.busca = busca
    }

    const ativo = this.situacaoSelecionada();

    if (ativo !== null) {
      filtros.ativo = ativo;
    }

    this.pacienteService.listar(filtros).subscribe({
      next: (resultado) => {
        this.pacientes.set(resultado.items);
        this.totalRegistro.set(resultado.total);
        this.carregando.set(false);
      },

      error: (erro) => {
        console.error('Erro ao listar pacientes: ', erro);
        this.notificacao.erroHttp(erro, 'Não foi possível listar os pacientes.');
        this.carregando.set(false);
      }

    });
  }

  carregarPagina(evento: TableLazyLoadEvent) {
    const first = evento.first ?? 0;
    const rows = evento.rows ?? this.tamanhoPagina();

    const paginaCalculada = Math.floor( first / rows ) + 1;

    this.pagina.set(paginaCalculada);
    this.tamanhoPagina.set(rows);

    this.listarPacientes();
  }

  aplicarFiltros() {
    this.pagina.set(1);
    this.listarPacientes();
  }


  carregarResumo() {
    this.pacienteService.resumo().subscribe({
      next: (resumo) => {
        this.resumo.set(resumo)
        this.resumoCarregado.set(true)
      },

      error: (erro) => {
        console.error('Erro ao carregar resumo: ', erro)
        this.notificacao.erroHttp(erro, 'Não foi possível carregar o resumo de pacientes.')
        this.resumoCarregado.set(true)
      }

    });
  }


  // ID DO PACIENTE QUE ESTA SENDO ATIVADO/INATIVADO
  processandoId = signal<number | null>(null);

  // ATIVAR E INATIVAR PEDINDO CONFIRMAÇÃO
  alterarSituacao(paciente: PacienteResponse) {
    if (!paciente.ativo) {
      this.enviarAlteracaoSituacao(paciente, true);
      return;
    }

    this.confirmationService.confirm({
      header: 'Inativar paciente',
      message: `Deseja realmente inativar ${paciente.nome}?`,
      icon: 'pi pi-exclamation-triangle',
      acceptLabel: 'Inativar',
      rejectLabel: 'Cancelar',
      acceptButtonProps: { severity: 'danger' },
      rejectButtonProps: { severity: 'secondary', outlined: true },
      accept: () => this.enviarAlteracaoSituacao(paciente, false)
    });
  }

  private enviarAlteracaoSituacao(paciente: PacienteResponse, ativo: boolean) {
    this.processandoId.set(paciente.id);

    this.pacienteService.alterarSituacao(paciente.id, ativo)
      .pipe(finalize(() => this.processandoId.set(null)))
      .subscribe({
        next: () => {
          this.atualizarDados();

          this.notificacao.sucesso(ativo ? 'Paciente ativado.' : 'Paciente inativado.');
        },
        error: (erro) => {
          console.error('Erro ao alterar situação do paciente: ', erro);
          this.notificacao.erroHttp(erro, 'Não foi possível alterar a situação do paciente.');
        }
      });
  }
}
