from sqlalchemy import select, or_, func, and_
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session, selectinload
from schemas.pacientes import CriarPaciente, AtualizarPaciente
from models.paciente import PacienteDB
from models.atendimento import AtendimentoDB
from exceptions import CpfPacienteJaExiste, PacienteNaoExiste, NaoInativarPacienteInternado
from math import ceil


def criar_paciente_service(db: Session, dados: CriarPaciente):
    comando = select(PacienteDB).where(
        PacienteDB.cpf == dados.cpf
    )

    cpf_existe = db.scalar(comando)

    if cpf_existe:
        raise CpfPacienteJaExiste()

    novo_paciente = PacienteDB(
        nome=dados.nome,
        cpf=dados.cpf,
        data_nascimento=dados.data_nascimento
    )

    db.add(novo_paciente)
    try:
        db.commit()
    except IntegrityError:
        # OUTRA PESSOA USOU O MESMO CPF AO MESMO TEMPO
        db.rollback()
        raise CpfPacienteJaExiste()

    db.refresh(novo_paciente)

    return novo_paciente


def listar_pacientes_service(
        db: Session, 
        busca: str | None = None, 
        ativo: bool | None = None,
        pagina: int = 1,
        tamanho_pagina: int = 10
    ):

    offset = (pagina - 1) * tamanho_pagina

    filtros = []

    if busca:
        filtros.append(
            or_(
                PacienteDB.nome.ilike(f"%{busca}%"),
                PacienteDB.cpf.ilike(f"%{busca}%")
            )
        )
    
    if ativo is not None:
        filtros.append(
            PacienteDB.ativo == ativo
        )

    comando_total = (
        select(func.count(PacienteDB.id))
        .where(*filtros)
    )

    total = db.scalar(comando_total)

    total_paginas = ceil(total / tamanho_pagina)


    comando = (
        select(PacienteDB, AtendimentoDB)
        .outerjoin(
            AtendimentoDB,
            and_(
                AtendimentoDB.paciente_id == PacienteDB.id,
                AtendimentoDB.data_saida.is_(None)
            )
        )
        .options(
            selectinload(AtendimentoDB.setor),
            selectinload(AtendimentoDB.leito)
        )
        .where(*filtros)
        .order_by(
            PacienteDB.nome.asc(),
            PacienteDB.id.asc()
        )
        .limit(tamanho_pagina)
        .offset(offset)
    )

    resultado = db.execute(comando).all()


    pacientes = []

    for paciente, atendimento in resultado:

        pacientes.append({
            "id": paciente.id,
            "nome": paciente.nome,
            "cpf": paciente.cpf,
            "data_nascimento": paciente.data_nascimento,
            "ativo": paciente.ativo,
            "atendimento_atual": atendimento
        })


    return {
        "items": pacientes,
        "total": total,
        "pagina": pagina,
        "tamanho_pagina": tamanho_pagina,
        "total_paginas": total_paginas
    }   






def atualizar_paciente_service(db: Session, paciente_id: int, dados: AtualizarPaciente):
    paciente = db.get(PacienteDB, paciente_id)

    if not paciente:
        raise PacienteNaoExiste()

    paciente_atualizacao = dados.model_dump(
        exclude_unset=True,
        exclude_none=True,
    )

    if "cpf" in paciente_atualizacao:
        comando = select(PacienteDB).where(
            PacienteDB.cpf == paciente_atualizacao["cpf"],
            PacienteDB.id != paciente_id
        )

        cpf_existe = db.scalar(comando)

        if cpf_existe:
            raise CpfPacienteJaExiste()


    for campo, valor in paciente_atualizacao.items():
        setattr(paciente, campo, valor)

    try:
        db.commit()
    except IntegrityError:
        # OUTRA PESSOA USOU O MESMO CPF AO MESMO TEMPO
        db.rollback()
        raise CpfPacienteJaExiste()

    db.refresh(paciente)

    return paciente


def alterar_situacao_paciente_service(db: Session, paciente_id: int, ativo: bool):
    paciente = db.get(PacienteDB, paciente_id, with_for_update=True)

    if not paciente:
        raise PacienteNaoExiste()

    # SÓ BLOQUEIA AO INATIVAR, E SE TIVER ATENDIMENTO ABERTO
    if not ativo:
        comando = select(AtendimentoDB).where(
            AtendimentoDB.paciente_id == paciente_id,
            AtendimentoDB.data_saida.is_(None)
        )

        atendimento_aberto = db.scalar(comando)

        if atendimento_aberto:
            raise NaoInativarPacienteInternado()

    paciente.ativo = ativo

    db.commit()
    db.refresh(paciente)

    return paciente


def resumo_pacientes_service(db: Session): 
    comando = select(
        func.count(PacienteDB.id).label("total"),

        func.count(PacienteDB.id)
        .filter(PacienteDB.ativo.is_(True))
        .label("ativos"),

        func.count(PacienteDB.id)
        .filter(PacienteDB.ativo.is_(False))
        .label("inativos")
    )

    return db.execute(comando).mappings().one()