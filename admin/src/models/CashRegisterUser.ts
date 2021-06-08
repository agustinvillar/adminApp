import { CashAction } from "./cashAction";
import { CashMovement } from "./cashMovement";

export class CashRegisterUser {
    id?: string;
    openedAt: string;
    closedAt?: string;
    closed?: boolean;
    movements?: Array<CashMovement>;
    casheerActions?: Array<CashAction>;
    total?: number;
    year?: number;
    month?: number;


    constructor() {
    }
}