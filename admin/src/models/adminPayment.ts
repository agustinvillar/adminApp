import { AdminOrder } from "./adminOrder";
import { User } from "./user";
import { AdminOrderType } from "../app/enums";


export class AdminPayment {
    id?: string;
    adminOrder:AdminOrder;
    type:AdminOrderType;
    total:string;
    paymentDate:string;
    adminUser:User;

    constructor() {
    }
  }