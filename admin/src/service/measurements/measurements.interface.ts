export interface IMeasurementsRs {
    count: number;
    rows: IMeasurements[];
}
export interface IMeasurementsResponse {
    success: boolean;
    message: string;
    response: {
        count: number;
        rows: IMeasurements[];
    };
}
export interface IMeasurementsById {
    success: boolean;
    message: string;
    response: IMeasurements;
}
export interface IMeasurements {
    StoreId: string;
    MedidaId: string;
    StoreIdAux: string,
    Nombre?: string;
    Descripcion?: string;

}


export class Measurements {
    static empy() {
        return {
            StoreIdAux: '',
            Nombre: '',
            Descripcion: '',
        } as IMeasurements;
    }
}




