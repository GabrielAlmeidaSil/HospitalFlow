import { Injectable, inject } from '@angular/core';
import { MessageService } from 'primeng/api';
import { HttpErrorResponse } from '@angular/common/http';

@Injectable({
  providedIn: 'root',
})
export class NotificacaoService {

  private messageService = inject(MessageService)

  sucesso(mensagem: string) {
    this.messageService.add({
      severity: 'success',
      summary: 'Sucesso',
      detail: mensagem,
      life: 3000
    })
  }

  erro(mensagem: string) {
    this.messageService.add({
        severity: 'error',
        summary: 'Erro',
        detail: mensagem,
        life: 5000
    });
  }

  erroHttp(erro: HttpErrorResponse, mensagemPadrao = 'Não foi possível concluir a operação.') {

      if (erro.status === 0) {
          this.erro('Não foi possível conectar ao servidor.');
          return;
      }

      if (erro.status >= 500) {
          this.erro('Ocorreu um erro interno no servidor.');
          return;
      }

      if (erro.status === 422) {
          this.erro('Verifique os dados informados.');
          return;
      }

      const detalhe = erro.error?.detail;

      this.erro(
          typeof detalhe === 'string' && detalhe.trim()
              ? detalhe
              : mensagemPadrao
      );
  }

}
