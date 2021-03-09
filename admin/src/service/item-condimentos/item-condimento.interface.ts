export interface IItemsCondimentosRs {
    count: number;
    rows: IItemsCondimentos[];
}
export interface IItemsCondimentosResponse {
    success: boolean;
    message: string;
    response: {
        count: number;
        rows: IItemsCondimentos[];
    };
}
export interface IItemsCondimentosById {
    success: boolean;
    message: string;
    response: IItemsCondimentos;
}
export interface IItemsCondimentos {
    StoreIdAux: string;
    StoreId: number,
    Categoria?: string;
    Producto?: string;
    IdCategoria?: string;
    IdProducto?: string;
    CreatedAt?: string;
    Estado?: string;
    CargaCondimentoId?: string;
    ProductoCategoriaId?: string;
}

export class ItemsCondimentos {
    static empy() {
        return {
            StoreIdAux: '',
            StoreId: 0,
            Nombre: '',
            IdProducto: '',
            createdAt: '',
        } as IItemsCondimentos;
    }
}




