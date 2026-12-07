from datetime import date, datetime, time, timedelta
from zoneinfo import ZoneInfo
from sqlalchemy import select, extract, func
from sqlalchemy.orm import Session
from models.atendimento import AtendimentoDB
from models.movimentacao_atendimento import MovimentacaoAtendimentoDB, TipoMovimentacao
from exceptions import PeriodoInvalido
from models.setor import SetorDB
from models.ocorrencia import OcorrenciaDB, PrioridadeOcorrencia


""" RELATÓRIO ATENDIMENTOS """
def _montar_periodo(
        data_inicio: date, data_fim: date
    ) -> tuple[datetime, datetime]:

        if data_inicio > data_fim:
            raise PeriodoInvalido()
    
        fuso = ZoneInfo("America/Sao_Paulo")
    
        inicio = datetime.combine(
            data_inicio,
            time.min,
            tzinfo=fuso
        )
    
        fim = datetime.combine(
            data_fim + timedelta(days=1),
            time.min,
            tzinfo=fuso
        )

        return inicio, fim


def resumo_relatorio_atendimentos_service(db: Session, data_inicio: date, data_fim: date):

    inicio, fim = _montar_periodo(data_inicio, data_fim)    

    comando = select(
        func.count(AtendimentoDB.id).filter(
            AtendimentoDB.data_entrada >= inicio,
            AtendimentoDB.data_entrada < fim
        ).label("entradas"),

        func.count(AtendimentoDB.id).filter(
            AtendimentoDB.data_saida >= inicio,
            AtendimentoDB.data_saida < fim
        ).label("altas"),

        func.avg(
            extract(
                "epoch",
                AtendimentoDB.data_saida - AtendimentoDB.data_entrada
            ) / 3600.0
        ).filter(
            AtendimentoDB.data_saida >= inicio,
            AtendimentoDB.data_saida < fim
        ).label("tempo_medio_permanencia_horas")
    )

    resultado = db.execute(comando).mappings().one()

    comando_transferencia  = select(
        func.count(MovimentacaoAtendimentoDB.id)
    ).where(
        MovimentacaoAtendimentoDB.tipo == TipoMovimentacao.transferencia,
        MovimentacaoAtendimentoDB.data_movimentacao >= inicio,
        MovimentacaoAtendimentoDB.data_movimentacao < fim
    )

    transferencia = db.scalar(comando_transferencia)


    return {
        "entradas": resultado["entradas"],
        "altas": resultado["altas"],
        "tempo_medio_permanencia_horas": resultado["tempo_medio_permanencia_horas"],
        "transferencias": transferencia
    }


def evolucao_atendimentos_service(
    db: Session,
    data_inicio: date,
    data_fim: date
):

    inicio, fim = _montar_periodo(data_inicio, data_fim)


    dia_entrada = func.date_trunc(
        "day",
        func.timezone(
            "America/Sao_Paulo",
            AtendimentoDB.data_entrada
        )
    )

    dia_saida = func.date_trunc(
        "day",
        func.timezone(
            "America/Sao_Paulo",
            AtendimentoDB.data_saida
        )
    )


    comando_entradas = (
        select(
            dia_entrada.label("dia"),
            func.count(AtendimentoDB.id).label("entradas")
        )
        .where(
            AtendimentoDB.data_entrada >= inicio,
            AtendimentoDB.data_entrada < fim
        )
        .group_by(dia_entrada)
        .order_by(dia_entrada.asc())
    )

    entradas = db.execute(comando_entradas).mappings().all()

    
    comando_altas = (
        select(
            dia_saida.label("dia"),
            func.count(AtendimentoDB.id).label("altas")
        )
        .where(
            AtendimentoDB.data_saida >= inicio,
            AtendimentoDB.data_saida < fim
        )
        .group_by(dia_saida)
        .order_by(dia_saida.asc())
    )

    altas = db.execute(comando_altas).mappings().all()

    
    entradas_por_dia = {
        item["dia"].date(): item["entradas"]
        for item in entradas
    }

    altas_por_dia = {
        item["dia"].date(): item["altas"]
        for item in altas
    }

    
    resultado = []

    dia_atual = data_inicio

    while dia_atual <= data_fim:

        resultado.append({
            "dia": dia_atual,
            "entradas": entradas_por_dia.get(dia_atual, 0),
            "altas": altas_por_dia.get(dia_atual, 0)
        })

        dia_atual += timedelta(days=1)

    return resultado


def transferencia_por_setor(
    db: Session,
    data_inicio: date,
    data_fim: date
):

    inicio, fim = _montar_periodo(data_inicio, data_fim)

    comando = (
        select(
            SetorDB.id.label("setor_id"),
            SetorDB.nome.label("setor"),
            func.count(
                MovimentacaoAtendimentoDB.id
            ).label("total")
        )
        .select_from(MovimentacaoAtendimentoDB)
        .join(
            SetorDB,
            MovimentacaoAtendimentoDB.setor_destino_id == SetorDB.id
        )
        .where(
            MovimentacaoAtendimentoDB.tipo == TipoMovimentacao.transferencia,
            MovimentacaoAtendimentoDB.data_movimentacao >= inicio,
            MovimentacaoAtendimentoDB.data_movimentacao < fim
        )
        .group_by(
            SetorDB.id,
            SetorDB.nome
        )
        .order_by(
            func.count(MovimentacaoAtendimentoDB.id).desc(),
            SetorDB.nome.asc(),
            SetorDB.id.asc()
        )
    )

    return db.execute(comando).mappings().all()


""" RELATÓRIO OCORRÊNCIAS """
def relatorio_ocorrencias_service(
    db: Session,
    data_inicio: date,
    data_fim: date
):

    inicio, fim = _montar_periodo(data_inicio, data_fim)

    # RESUMO DAS OCORRÊNCIAS

    comando_resumo = select(

        func.count(OcorrenciaDB.id).filter(
            OcorrenciaDB.data_abertura >= inicio,
            OcorrenciaDB.data_abertura < fim
        ).label("registradas"),

        func.count(OcorrenciaDB.id).filter(
            OcorrenciaDB.data_resolucao >= inicio,
            OcorrenciaDB.data_resolucao < fim
        ).label("resolvidas"),

        func.avg(
            extract(
                "epoch",
                OcorrenciaDB.data_resolucao -
                OcorrenciaDB.data_abertura
            ) / 3600.0
        ).filter(
            OcorrenciaDB.data_resolucao >= inicio,
            OcorrenciaDB.data_resolucao < fim
        ).label("tempo_medio_resolucao_horas"),

        func.count(OcorrenciaDB.id).filter(
            OcorrenciaDB.data_abertura >= inicio,
            OcorrenciaDB.data_abertura < fim,
            OcorrenciaDB.prioridade == PrioridadeOcorrencia.critica
        ).label("criticas_registradas")

    )

    resumo = db.execute(comando_resumo).mappings().one()


    # OCORRÊNCIAS POR PRIORIDADE

    comando_prioridade = (
        select(
            OcorrenciaDB.prioridade.label("prioridade"),
            func.count(OcorrenciaDB.id).label("total")
        )
        .where(
            OcorrenciaDB.data_abertura >= inicio,
            OcorrenciaDB.data_abertura < fim
        )
        .group_by(OcorrenciaDB.prioridade)
    )

    prioridades = db.execute(
        comando_prioridade
    ).mappings().all()

    prioridades_dict = {
        item["prioridade"]: item["total"]
        for item in prioridades
    }

    por_prioridade = [
        {
            "prioridade": prioridade,
            "total": prioridades_dict.get(prioridade, 0)
        }
        for prioridade in PrioridadeOcorrencia
    ]


    # OCORRÊNCIAS POR SETOR

    comando_setores = (
        select(
            SetorDB.id.label("setor_id"),
            SetorDB.nome.label("setor"),
            func.count(OcorrenciaDB.id).label("total")
        )
        .select_from(OcorrenciaDB)
        .join(
            SetorDB,
            OcorrenciaDB.setor_id == SetorDB.id
        )
        .where(
            OcorrenciaDB.data_abertura >= inicio,
            OcorrenciaDB.data_abertura < fim
        )
        .group_by(
            SetorDB.id,
            SetorDB.nome
        )
        .order_by(
            func.count(OcorrenciaDB.id).desc(),
            SetorDB.nome.asc(),
            SetorDB.id.asc()
        )
    )

    por_setor = db.execute(
        comando_setores
    ).mappings().all()


    return {
        "resumo": dict(resumo),
        "por_prioridade": por_prioridade,
        "por_setor": por_setor
    }