export interface IIngredientsRs {
    count: number;
    rows: IIngredients[];
}
export interface IIngredientsResponse {
    success: boolean;
    message: string;
    response: {
        count: number;
        rows: IIngredients[];
    };
}
export interface IIngredientsById {
    success: boolean;
    message: string;
    response: IIngredients;
}
export interface IIngredients {
    StoreIdAux: string,
    Nombre?: string;
    Descripcion?: string;
    Cantidad?: number;
    CreatedAt?: string;
    StoreId?: number;
    CondimentoId?: string;
}


export class Ingredients {
    static empy() {
        return {
            StoreIdAux: '',
            StoreId: 0,
            Nombre: '',
            Descripcion: '',
            Cantidad: 0,
            createdAt: '',
            CondimentoId: '',
        } as IIngredients;
    }
}




