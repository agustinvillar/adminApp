import { AdminPayment } from "./adminPayment";
import * as Enums from '../app/enums';

export class CashMovement {
    id?: string;
    movement?: any;
    amount?:number;
    movementType?: Enums.MovementType;
    paymentMethod?:Enums.PaymentMethod;
    cashRegisterId?: string;
    userId?: string;
    date?:string;
    year?:number;
    month?:number;
    day?:number;
    dayOfWeek?:number;
    timeOfDay?:number;

    constructor() {
    }
}