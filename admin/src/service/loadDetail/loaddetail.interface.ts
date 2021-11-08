export interface ILoadDetailRs {
    count: number;
    rows: ILoadDetail[];
}
export interface ILoadDetailResponse {
    success: boolean;
    message: string;
    response: {
        count: number;
        rows: ILoadDetail[];
    };
}
export interface ILoadDetailById {
    success: boolean;
    message: string;
    response: ILoadDetail;
}
export interface ILoadDetail {
    StoreId: number;
    Totalidad: number;
    CreatedAt?: string;
    CondimentoId?: string;
    CargaCondimentoId?: number;
    DetalleCargaCondimentoId: string;
}

export interface ILoadDetailForm {
    Totalidad: number;
    CondimentoId?: string;
    ProductoCategoriaId?: string;
}

export interface IDetalleCondimentoProductoForm {
    Totalidad: number;
    CondimentoId?: string;
    ProductoCategoriaId?: string;
}

export class LoadDetail {
    static empy() {
        return {
            DetalleCargaCondimentoId: '',
            StoreId: 0,
            Totalidad: 0,
            createdAt: '',
            CondimentoId: '',
            CargaCondimentoId: 0,
        } as ILoadDetail;
    }
}




