export class Table {
  id?: string;
  storeId: string;
  numberId: number;
  capacity: number;
  isBusy?: boolean;
  qrCode?: string;
  takeAwayMargin?: number;
  hasWaiter?:boolean;
  myTable?:boolean;
  hasMovement?:boolean;
  notification?:boolean;

  constructor() {
  }
}
