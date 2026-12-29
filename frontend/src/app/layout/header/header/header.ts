import { Component, inject, OnInit } from '@angular/core';
import { MenuModule } from 'primeng/menu';
import { MenuItem } from 'primeng/api';
import { ButtonModule } from 'primeng/button';
import { DrawerModule } from 'primeng/drawer';
import { Sidebar } from '../../sidebar/sidebar/sidebar';
import { DatePipe } from '@angular/common';
import { Router } from '@angular/router';
import { Auth } from '../../../core/services/auth';

@Component({
  selector: 'app-header',
  imports: [MenuModule, ButtonModule, DrawerModule, Sidebar, DatePipe],
  templateUrl: './header.html',
  styleUrl: './header.scss',
})
export class Header implements OnInit {
    items: MenuItem[] | undefined;
    hoje = new Date();

    private authService = inject(Auth);
    private router = inject(Router);

    ngOnInit() {
        this.items = [
            { label: 'Sair', icon: 'pi pi-sign-out', command: () => this.sair() }
        ];
    }

    sair() {
        this.authService.removerToken();
        this.router.navigate(['/login']);
    }

    menuAberto: boolean = false;

    drawerPt = {
        content: { class: 'p-0' }
    };
}
