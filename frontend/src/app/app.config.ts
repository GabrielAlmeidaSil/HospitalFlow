import { ApplicationConfig, LOCALE_ID, provideBrowserGlobalErrorListeners } from '@angular/core';
import { PreloadAllModules, provideRouter, withPreloading } from '@angular/router';
import { providePrimeNG } from 'primeng/config';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { definePreset } from '@primeuix/themes';
import Aura from '@primeuix/themes/aura';
import { routes } from './app.routes';
import { authInterceptor } from './core/interceptors/auth.interceptor';
import { MessageService } from 'primeng/api';
import { registerLocaleData } from '@angular/common';
import localePt from '@angular/common/locales/pt';

registerLocaleData(localePt);

const TemaHospitalFlow = definePreset(Aura, {
  semantic: {
    primary: {
      50: '#EEF5FE',
      100: '#D9E8FC',
      200: '#B5D2F9',
      300: '#82B3F3',
      400: '#458DEA',
      500: '#006CD7',
      600: '#005BBA',
      700: '#004A99',
      800: '#053C78',
      900: '#012059',
      950: '#011540'
    }
  }
});

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    MessageService,
    provideRouter(routes, withPreloading(PreloadAllModules)),
    provideHttpClient(
      withInterceptors([
        authInterceptor
      ])
    ),
    providePrimeNG({
      theme: {
        preset: TemaHospitalFlow,
        options: {
          darkModeSelector: false,
          cssLayer: {
            name: 'primeng',
            order: 'theme, base, primeng, components, utilities'
          }
        }
      }
    }),
    { provide: LOCALE_ID, useValue: 'pt-BR' },
  ]
};
