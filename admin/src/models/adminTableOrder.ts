
import { AdminOrder } from "./adminOrder";
import { AdminOrderStatus, AdminOrderType } from "../app/enums";
import { AdminCustomer } from "./adminCustomer";
import { User } from "./user";

export class AdminTableOrder extends AdminOrder{
    closed?:boolean;
    tableNumberId?:number;
    tableNumberToShow?:number;
    servicePerson?:User;
    timeOnTable?:string;
    guestQuantity?: number;
    cutlery?: number;
    artisticCutlery?:number;
    artisticCutleryNumber?:number;
    
    constructor() {
        super()
    }
  }