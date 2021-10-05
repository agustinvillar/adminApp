export interface IFormsRs {
    count: number;
    rows: IForms[];
}
export interface IFormsResponse {
    success: boolean;
    message: string;
    response: {
        count: number;
        rows: IForms[];
    };
}
export interface IFormsById {
    success: boolean;
    message: string;
    response: IForms;
}
export interface IForms {
    FormaVentaId: string,
    StoreIdAux: string,
    FormaVentafkId: string;
    CondimentoId?: string;
    FormaId?: string;

}


export class Forms {
    static empy() {
        return {
            StoreIdAux: '',
            CondimentoId: '',
            FormaId: '',
        } as IForms;
    }
}




