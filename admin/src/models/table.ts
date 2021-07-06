import { User } from "./user";

export class Table {
  id?: string;
  storeId: string;
  numberId: number;
  numberToShow?:number;
  capacity?: number;
  isBusy?: boolean;
  qrCode?: string;
  takeAwayMargin?: number;
  hasWaiter?:boolean;
  myTable?:boolean;
  hasMovement?:boolean;
  notification?:boolean;
  openedManually?:boolean;

  constructor() {
  }
}
