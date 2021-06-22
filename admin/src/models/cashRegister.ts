import { CashMovement } from "./cashMovement";
import { User } from "./user";

export class CashRegister {
    id?: string;
    delivery_movements?:Array<CashMovement>;
    menoo_movements?:Array<CashMovement>;
    takeAway_movements?:Array<CashMovement>;
    table_movements?:Array<CashMovement>;
    openedAt?:any;
    year?:number;
    month?:number;
    day?:number;
    casheer?:User;
    supervisor?:User;
    closed?:boolean;
  
    constructor() {
    }
  }