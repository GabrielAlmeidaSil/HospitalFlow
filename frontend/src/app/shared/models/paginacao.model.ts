export interface RespostaPaginada<T> {
    items: T[];
    total: number;
    pagina: number;
    tamanho_pagina: number;
    total_paginas: number;
}