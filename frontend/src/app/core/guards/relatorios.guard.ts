import { inject } from "@angular/core";
import { CanActivateFn, Router } from "@angular/router";
import { catchError, defaultIfEmpty, map, of } from "rxjs";
import { Auth } from "../services/auth";

export const relatoriosGuard: CanActivateFn = () => {
    const authService = inject(Auth)
    const router = inject(Router)

    const liberar = () => authService.podeVerRelatorios() || router.createUrlTree(['/dashboard']);

    if (authService.usuario()) {
        return liberar();
    }

    // ABRIU DIRETO PELA URL, AINDA NÃO SABE A FUNÇÃO DO USUÁRIO
    return authService.obter_usuario_atual().pipe(
        map((usuario) => {
            authService.usuario.set(usuario);

            return liberar();
        }),
        catchError(() => of(router.createUrlTree(['/dashboard']))),
        defaultIfEmpty(router.createUrlTree(['/login']))
    );
}
