import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HttpTestingController } from '@angular/common/http/testing';

import { MainLayout } from './main-layout';

describe('MainLayout', () => {
  let component: MainLayout;
  let fixture: ComponentFixture<MainLayout>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MainLayout],
    }).compileComponents();

    fixture = TestBed.createComponent(MainLayout);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('avisa quando não carrega o usuário e deixa tentar de novo', () => {
    const api = TestBed.inject(HttpTestingController);
    const buscarUsuario = () => api.expectOne((req) => req.url.endsWith('/auth/me'));

    buscarUsuario().flush({}, { status: 500, statusText: 'Server Error' });
    expect(component.erroUsuario()).toBe(true);

    component.carregarUsuario();
    buscarUsuario().flush({ id: 1, nome: 'Teste', email: 'teste@example.com', funcao: 'gestor' });
    expect(component.erroUsuario()).toBe(false);
  });
});
