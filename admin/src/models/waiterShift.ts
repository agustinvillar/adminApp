export class WaiterShift {
    id?:number;
    timeStart: string;
    timeEnd: string;
    tables: Array<{
        numberId: number;
        numberToShow?: number;
    }>;
}