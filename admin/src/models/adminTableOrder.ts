
import { AdminOrder } from "./adminOrder";
import { User } from "./user";

export class AdminTableOrder extends AdminOrder{

    closed?:boolean;
    tableNumberId?:number;
    tableNumberToShow?:number;
    servicePerson?:User;
    timeOnTable?:string;
    guestQuantity?: number;
    partialPayment?:boolean;
    canClose?:boolean;
    totalCutlery?: number;
    totalArtisticCutlery?: number;
    
    constructor() {
        super()
    }
  }