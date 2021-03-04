export interface ICargaDetallesRs {
    count: number;
    rows: ICargaDetalles[];
}
export interface ICargaDetallesResponse {
    success: boolean;
    message: string;
    response: {
        count: number;
        rows: ICargaDetalles[];
    };
}
export interface ICargaDetallesById {
    success: boolean;
    message: string;
    response: ICargaDetalles;
}
export interface ICargaDetalles {
    StoreId: number;
    Totalidad: number;
    CreatedAt?: string;
    CondimentoId?: string;
    CargaCondimentoId?: number;
    DetalleCargaCondimentoId: string;
}

export interface ICargaDetallesForm {
    Totalidad: number;
    CondimentoId?: string;
    ProductoCategoriaId?: string;
}

export interface IDetalleCondimentoProductoForm {
    Totalidad: number;
    CondimentoId?: string;
    ProductoCategoriaId?: string;
}

export class CargaDetalles {
    static empy() {
        return {
            DetalleCargaCondimentoId: '',
            StoreId: 0,
            Totalidad: 0,
            createdAt: '',
            CondimentoId: '',
            CargaCondimentoId: 0,
        } as ICargaDetalles;
    }
}




