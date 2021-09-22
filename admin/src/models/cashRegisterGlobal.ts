import { CashRegister } from "./cashRegister";
import { User } from "./user";

export class CashRegisterGlobal {
    id?: string;
    openingUser: User;
    closingUser?: User;
    openedAt?:any;
    year?:number;
    month?:number;
    day?:number;
    closed?: boolean;
    cashRegisters: Array<CashRegister>;

    constructor() {
    }
}