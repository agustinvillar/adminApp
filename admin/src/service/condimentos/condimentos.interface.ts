export interface ICondimentosRs {
    count: number;
    rows: ICondimentos[];
}
export interface ICondimentosResponse {
    success: boolean;
    message: string;
    response: {
        count: number;
        rows: ICondimentos[];
    };
}
export interface ICondimentosById {
    success: boolean;
    message: string;
    response: ICondimentos;
}
export interface ICondimentos {
    StoreIdAux: string,
    Nombre?: string;
    Descripcion?: string;
    Cantidad?: number;
    CreatedAt?: string;
    StoreId?: number;
    CondimentoId?: string;
}


export class Condimentos {
    static empy() {
        return {
            StoreIdAux: '',
            StoreId: 0,
            Nombre: '',
            Descripcion: '',
            Cantidad: 0,
            createdAt: '',
            CondimentoId: '',
        } as ICondimentos;
    }
}




