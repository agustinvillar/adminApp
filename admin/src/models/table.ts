export class Table {
  id?: string;
  storeId: string;
  numberId: number;
  capacity: number;
  isBusy?: boolean;
  qrCode?: string;
  takeAwayMargin?: number;
  hasWaiter?:boolean;
  hasMovement?:boolean;
  notification?:boolean;
  bookingDates?:Array<string>;

  constructor() {
  }
}
