from threading import Lock
from time import monotonic
from exceptions import MuitasTentativasLogin

LIMITE_TENTATIVAS = 5
JANELA_SEGUNDOS = 5 * 60

# FICA NA MEMÓRIA DA API, ENTÃO ZERA QUANDO ELA REINICIA
tentativas: dict[str, list[float]] = {}
trava = Lock()


def registrar_tentativa_login(email: str):
    email = email.lower()
    agora = monotonic()

    with trava:
        # TIRA AS TENTATIVAS QUE JÁ PASSARAM DO TEMPO
        for chave, horarios in list(tentativas.items()):
            recentes = [horario for horario in horarios if agora - horario < JANELA_SEGUNDOS]

            if recentes:
                tentativas[chave] = recentes
            else:
                del tentativas[chave]

        if len(tentativas.get(email, [])) >= LIMITE_TENTATIVAS:
            raise MuitasTentativasLogin()

        tentativas.setdefault(email, []).append(agora)


def limpar_tentativas_login(email: str):
    with trava:
        tentativas.pop(email.lower(), None)
