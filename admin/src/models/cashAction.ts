import { CashActionType } from "../app/enums";
import { User } from "./user";


export class CashAction {
    time?: string;
    type?: CashActionType;
    description?: string;
    casheer?: User;

    constructor() {
    }

}