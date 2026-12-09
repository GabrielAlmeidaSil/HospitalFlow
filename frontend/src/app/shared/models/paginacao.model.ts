export interface RespostaPaginada<T> {
    items: T[];
    total: number;
    pagina: number;
    tamanho_paginas: number;
    total_pagina: number;
}