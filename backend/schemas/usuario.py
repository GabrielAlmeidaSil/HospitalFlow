from pydantic import BaseModel, Field, EmailStr, ConfigDict
from models.usuario import FuncaoUsuario

class CriarUsuario(BaseModel):
    nome: str = Field(min_length=3, max_length=100)
    email: EmailStr = Field(max_length=120)
    senha: str = Field(min_length=8, max_length=100)
    funcao: FuncaoUsuario = FuncaoUsuario.operador


class RespostaUsuario(BaseModel):
    id: int
    nome: str 
    email: str 
    funcao: FuncaoUsuario

    model_config = ConfigDict(from_attributes=True)


class LoginUsuario(BaseModel):
    email: EmailStr
    senha: str


class RespostaLogin(BaseModel):
    access_token: str
    token_type: str