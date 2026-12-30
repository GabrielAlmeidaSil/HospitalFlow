import { inject } from "@angular/core";
import { HttpErrorResponse, HttpInterceptorFn } from "@angular/common/http";
import { Router } from "@angular/router";
import { catchError, EMPTY, throwError } from "rxjs";
import { Auth } from "../services/auth";
import { NotificacaoService } from "../services/notificacao.service";

export const authInterceptor: HttpInterceptorFn = (req, next) => {
    const authService = inject(Auth)
    const router = inject(Router)
    const notificacao = inject(NotificacaoService)
    const token = authService.obterToken();

    if(!token) {
        return next(req);
    }

    const requisicaoAutenticada = req.clone({
        setHeaders: {
            Authorization: `Bearer ${token}`
        }
    });

    // NO LOGIN O 401 É SENHA ERRADA, NÃO SESSÃO EXPIRADA
    const ehLogin = req.url.includes('/auth/login') || req.url.includes('/auth/visitante');

    return next(requisicaoAutenticada).pipe(
        catchError((erro: HttpErrorResponse) => {
            if (erro.status !== 401 || ehLogin) {
                return throwError(() => erro);
            }

            // SÓ O PRIMEIRO 401 AVISA, OS OUTROS JÁ ENCONTRAM O TOKEN REMOVIDO
            if (authService.obterToken() === token) {
                authService.removerToken();
                notificacao.erro('Sua sessão expirou. Entre novamente.');
                router.navigate(['/login']);
            }

            return EMPTY;
        })
    );
}