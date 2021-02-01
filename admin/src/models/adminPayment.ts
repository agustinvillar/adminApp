import { AdminOrder } from "./adminOrder";
import { User } from "./user";
import { PayMethod } from "./payMethod";
import { AdminCustomer } from "./adminCustomer";


export class AdminPayment {
    id?: string;
    adminOrder:AdminOrder;
    subTotal:number;
    total:number;
    paymentDate:string;
    adminUser:User;
    tip:number;
    payMethod:PayMethod;
    partialPayment?:boolean;
    adminCustomer?: AdminCustomer;

    constructor() {
    }
  }