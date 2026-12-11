import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { SetorResponse } from '../models/setor.models';
import { environment } from '../../../../environments/environment';

@Injectable({
  providedIn: 'root',
})
export class Setor {
  private http = inject(HttpClient)

   private apiUrl = `${environment.apiUrl}/setores`;

  listarSetores() {
    return this.http.get<SetorResponse[]>(
      `${this.apiUrl}/`
    )
  }
}
