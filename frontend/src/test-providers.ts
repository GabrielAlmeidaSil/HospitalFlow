import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { MessageService } from 'primeng/api';

export default [
  provideRouter([]),
  provideHttpClient(),
  provideHttpClientTesting(),
  MessageService
];
