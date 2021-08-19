import { AdminPayment } from "./adminPayment";
import * as Enums from '../app/enums';
import { PayMethod } from "./payMethod";
import { DeliveryBike } from "./deliveryBike";
import { User } from "./user";

export class CashMovement {
    id?: string;
    movement?: any;
    amount?: number;
    movementType?: Enums.MovementType;
    paymentMethod?: PayMethod;
    cashRegisterId?: string;
    globalRegisterRef?: string;
    userId?: string;
    casheerName?: string;
    date?: string;
    year?: number;
    month?: number;
    day?: number;
    dayOfWeek?: number;
    timeOfDay?: number;
    isDevolution?: boolean;
    description?: string;
    delivery?: DeliveryBike;
    servicePerson?: User;

    constructor() {
    }
}