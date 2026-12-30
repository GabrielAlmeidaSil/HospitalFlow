class EmailJaCadastrado(Exception):
    pass

class EmailOuSenhaInvalido(Exception):
    pass

class TokenInvalido(Exception):
    pass

class SetorJaExiste(Exception):
    pass

class CodigoLeitoJaExiste(Exception):
    pass

class SetorNaoEncontrado(Exception):
    pass

class SetorInativo(Exception):
    pass

class LeitoNaoEncontrado(Exception):
    pass

class LeitoOcupado(Exception):
    pass

class LeitoInativo(Exception):
    pass

class LeitoIndisponivel(Exception):
    pass

class LeitoNaoPertenceAoSetor(Exception):
    pass

class CpfPacienteJaExiste(Exception):
    pass

class PacienteNaoExiste(Exception):
    pass

class PacienteInativo(Exception):
    pass

class AtendimentoAtivoJaExiste(Exception):
    pass

class AtendimentoNaoEncontrado(Exception):
    pass

class AtendimentoEncerrado(Exception):
    pass

class OcorrenciaNaoEncontrada(Exception):
    pass

class OcorrenciaNaoEstaAberta(Exception):
    pass

class OcorrenciaNaoEstaEmResolucao(Exception):
    pass

class UsuarioNaoResponsavelPelaOcorrencia(Exception):
    pass

class PeriodoInvalido(Exception):
    pass

class AcessoNegado(Exception):
    pass

class VisitanteNaoEncontrado(Exception):
    pass

class NaoInativarPacienteInternado(Exception):
    pass

class LeitoNaoPodeSerLiberado(Exception):
    pass

class LeitoNaoPodeIrParaManutencao(Exception):
    pass

class MuitasTentativasLogin(Exception):
    pass

class LeitoOcupadoNaoMudaSetor(Exception):
    pass
