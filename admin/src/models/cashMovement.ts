import { CashMovementType } from "../app/enums";
import { PayMethod } from "./payMethod";

export class CashMovement {
    id?: string;
    time?: string;
    type?: CashMovementType;
    paymentRef?: string;
    amount?:number;
    payMethod?: PayMethod;

    constructor() {
    }

}