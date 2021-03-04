export interface ICargaCondimentosRs {
    count: number;
    rows: ICargaCondimentos[];
}
export interface ICargaCondimentosResponse {
    success: boolean;
    message: string;
    response: {
        count: number;
        rows: ICargaCondimentos[];
    };
}
export interface ICargaCondimentosById {
    success: boolean;
    message: string;
    response: ICargaCondimentos;
}
export interface ICargaCondimentos {
    StoreId: number,
    Nombre?: string;
    Estado?: string;
    Descripcion?: string;
    CreatedAt?: string;
    CargaCondimentoId?:string;
}

export class CargaCondimentos {
    static empy() {
        return {
            StoreId: 0,
            Nombre: '',
            Descripcion: '',
            createdAt: '',
        } as ICargaCondimentos;
    }
}




