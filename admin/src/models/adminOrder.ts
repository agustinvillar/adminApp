import { AdminOrderType } from '../app/enums';

export class AdminOrder {
  id?: string;
  storeId?: string;
  type: AdminOrderType;

  constructor() {
  }
}
