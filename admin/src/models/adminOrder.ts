import { AdminOrderStatus, AdminOrderType } from '../app/enums';
import { AdminCustomer } from './adminCustomer';
import { Item } from './item';

export class AdminOrder {
  id?: string;
  storeName: string;
  status: AdminOrderStatus;
  type: AdminOrderType;
  orderNumber: string;
  orderDate: string;
  notes: string;
  adminCustomer: AdminCustomer;
  timeOfCreation: string;
  timeOfLastStatusChanged: string;
  // payment?: AdminPayment;
  items: Item[];
  total: number;

  constructor() {}
}
