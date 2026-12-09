from typing import TypeVar, Generic
from pydantic import BaseModel

T = TypeVar("T")

class RespostaPaginada(BaseModel, Generic[T]):
    items: list[T]
    total: int
    pagina: int
    tamanho_pagina: int
    total_paginas: int