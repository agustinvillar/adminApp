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
    StoreId: number,
    Nombre?: string;
    Descripcion?: string;
    Cantidad?: number;
    CreatedAt?: string;
    CondimentoId?: string;
}


export class Condimentos {
    static empy() {
        return {
            StoreId: 0,
            Nombre: '',
            Descripcion: '',
            Cantidad: 0,
            createdAt: '',
            CondimentoId: '',
        } as ICondimentos;
    }
}




