
import { AdminOrder } from "./adminOrder";
import { AdminOrderStatus, AdminOrderType, DiscountType } from "../app/enums";
import { AdminCustomer } from "./adminCustomer";
import { User } from "./user";
import { AdminPayment } from "./adminPayment";
import { CartItem } from "./cart-item";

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
    partialPayment?:boolean;
    canClose?:boolean;
    
    constructor() {
        super()
    }
  }