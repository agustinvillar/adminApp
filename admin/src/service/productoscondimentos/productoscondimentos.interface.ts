export interface IProductosCondimentosRs {
    count: number;
    rows: IProductosCondimentos[];
}
export interface IProductosCondimentosResponse {
    success: boolean;
    message: string;
    response: {
        count: number;
        rows: IProductosCondimentos[];
    };
}
export interface IProductosCondimentosById {
    success: boolean;
    message: string;
    response: IProductosCondimentos;
}
export interface IProductosCondimentos {
    StoreId: number,
    Categoria?: string;
    Producto?: string;
    IdCategoria?: string;
    IdProducto?: string;
    CreatedAt?: string;
}

export class ProductosCondimentos {
    static empy() {
        return {
            StoreId: 0,
            Nombre: '',
            IdProducto: '',
            createdAt: '',
        } as IProductosCondimentos;
    }
}




