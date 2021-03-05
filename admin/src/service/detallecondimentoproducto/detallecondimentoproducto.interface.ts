export interface IDetalleCondimentoProductoRs {
    count: number;
    rows: IDetalleCondimentoProducto[];
}
export interface IDetalleCondimentoProductoResponse {
    success: boolean;
    message: string;
    response: {
        count: number;
        rows: IDetalleCondimentoProducto[];
    };
}
export interface IDetalleCondimentoProductoById {
    success: boolean;
    message: string;
    response: IDetalleCondimentoProducto;
}
export interface IDetalleCondimentoProducto {
    CreatedAt?: string;
    IdCategoria?: string;
    IdProducto?: string;
    DetalleCondimentoProductoId?: string;
    StoreIdAux?: string;
}


export class DetalleCodimentosProductos {
    static empy() {
        return {
            StoreIdAux: '',
            IdCategoria: '',
            IdProducto: '',
            createdAt: '',
        } as IDetalleCondimentoProducto;
    }
}
