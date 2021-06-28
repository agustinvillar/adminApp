import { CashMovement } from "./cashMovement";
import { User } from "./user";

export class CashRegister {
    id?: string;
    openedAt?:any;
    year?:number;
    month?:number;
    day?:number;
    casheer?:User;
    supervisor?:User;
    closed?:boolean;
    isClosing?:boolean;
    globalRegisterRef?:string;
  
    constructor() {
    }
  }