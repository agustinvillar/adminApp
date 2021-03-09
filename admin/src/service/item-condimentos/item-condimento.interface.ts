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
    ItemCondimentoId: string;
    StoreIdAux: string;
    Cantidad: number,
    CondimentoId?: string;
    ItemId?: string;
}

export class ItemsCondimentos {
    static empy() {
        return {
            StoreIdAux: '',
            Cantidad: 0,
            CondimentoId: '',
            ItemId: '',
        } as IItemsCondimentos;
    }
}




