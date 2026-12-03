import { Component, OnInit } from '@angular/core';
import { TabsModule } from 'primeng/tabs';

@Component({
  selector: 'app-relatorios',
  imports: [TabsModule],
  templateUrl: './relatorios.html',
  styleUrl: './relatorios.scss',
})
export class Relatorios implements OnInit {

  tabs: { icon: string, title: string; value: string; content: string }[] = [];

  ngOnInit() {
      this.tabs = [
          { icon: 'pi pi-wave-pulse', title: 'Atendimentos', value: '0', content: 'Tab 1 Content' },
          { icon: 'pi pi-exclamation-triangle', title: 'Ocorrências', value: '1', content: 'Tab 2 Content' }
      ];
  }
}
