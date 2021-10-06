export interface IFormasRs {
    count: number;
    rows: IFormas[];
}
export interface IFormasResponse {
    success: boolean;
    message: string;
    response: {
        count: number;
        rows: IFormas[];
    };
}
export interface IFormasById {
    success: boolean;
    message: string;
    response: IFormas;
}
export interface IFormas {
    FormaVentaId: string,
    StoreIdAux: string,
    FormaVentafkId: string;
    CondimentoId?: string;
    FormaId?: string;

}


export class Formas {
    static empy() {
        return {
            StoreIdAux: '',
            CondimentoId: '',
            FormaId: '',
        } as IFormas;
    }
}




