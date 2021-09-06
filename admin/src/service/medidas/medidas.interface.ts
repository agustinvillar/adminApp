export interface IMedidasRs {
    count: number;
    rows: IMedidas[];
}
export interface IMedidasResponse {
    success: boolean;
    message: string;
    response: {
        count: number;
        rows: IMedidas[];
    };
}
export interface IMedidasById {
    success: boolean;
    message: string;
    response: IMedidas;
}
export interface IMedidas {
    StoreId: string;
    MedidaId: string;
    StoreIdAux: string,
    Nombre?: string;
    Descripcion?: string;

}


export class Medidas {
    static empy() {
        return {
            StoreIdAux: '',
            Nombre: '',
            Descripcion: '',
        } as IMedidas;
    }
}




