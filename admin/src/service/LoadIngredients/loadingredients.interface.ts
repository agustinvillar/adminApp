export interface ILoadIngredientsRs {
    count: number;
    rows: ILoadIngredients[];
}
export interface ILoadIngredientsResponse {
    success: boolean;
    message: string;
    response: {
        count: number;
        rows: ILoadIngredients[];
    };
}
export interface ILoadIngredientsById {
    success: boolean;
    message: string;
    response: ILoadIngredients;
}
export interface ILoadIngredients {
    StoreId: number,
    Nombre?: string;
    Estado?: string;
    Descripcion?: string;
    CreatedAt?: string;
    CargaCondimentoId?:string;
}

export class LoadIngredients {
    static empy() {
        return {
            StoreId: 0,
            Nombre: '',
            Descripcion: '',
            createdAt: '',
        } as ILoadIngredients;
    }
}




