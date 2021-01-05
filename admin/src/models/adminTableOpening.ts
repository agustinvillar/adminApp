
import { AdminOrder } from "./adminOrder";
import { AdminOrderStatus, AdminOrderType } from "../app/enums";
import { AdminCustomer } from "./adminCustomer";
import { User } from "./user";

export class AdminTableOrder extends AdminOrder{

    tablenNumberId?:number;
    tableNumberToShow?:number;
    servicePerson?:User;
    timeOnTable?:string;
    
    constructor() {
        super()
    }
  }