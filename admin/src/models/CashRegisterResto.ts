import { CashAction } from "./cashAction";
import { CashMovement } from "./cashMovement";
import { CashRegisterUser } from "./CashRegisterUser";

export class CashRegisterResto {
    id?: string;
    cashRegisterUsers: Array<CashRegisterUser>;
    total?: number;

    constructor() {
    }
}