import { Routes } from '@angular/router';
import { Login } from './features/auth/pages/login/login';
import { authGuard } from './core/guards/auth.guard';
import { relatoriosGuard } from './core/guards/relatorios.guard';
import { MainLayout } from './layout/main-layout/main-layout';

export const routes: Routes = [
    {
        path: 'login',
        component: Login
    },
    {
        path: '',
        redirectTo: 'login',
        pathMatch: 'full'
    },
    {
        path: '',
        component: MainLayout,
        canActivate: [authGuard],
        children: [
            {
                path: 'dashboard',
                loadComponent: () => import('./features/dashboard/pages/dashboard/dashboard').then((m) => m.Dashboard)
            },
            {
                path: 'pacientes',
                loadComponent: () => import('./features/pacientes/pages/pacientes/pacientes').then((m) => m.Pacientes)
            },
            {
                path: 'leitos',
                loadComponent: () => import('./features/leitos/pages/leitos/leitos').then((m) => m.Leitos)
            },
            {
                path: 'ocorrencias',
                loadComponent: () => import('./features/ocorrencias/pages/ocorrencias/ocorrencias').then((m) => m.Ocorrencias)
            },
            {
                path: 'relatorios',
                canActivate: [relatoriosGuard],
                loadComponent: () => import('./features/relatorios/pages/relatorios/relatorios').then((m) => m.Relatorios)
            },
            {
                path: 'atendimentos',
                loadComponent: () => import('./features/atendimentos/pages/atendimentos/atendimentos').then((m) => m.Atendimentos)
            }
        ]
    }
];
