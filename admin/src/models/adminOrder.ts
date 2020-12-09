import { AdminOrderStatus, AdminOrderType } from '../app/enums';
import { AdminCustomer } from './adminCustomer';
import { Item } from './item';

export class AdminOrder {
  id?: string;
  orderNumber: string;
  orderDate: string;
  store: {
    id: string,
    name: string
  };
  type: AdminOrderType;
  adminCustomer: AdminCustomer;
  status: AdminOrderStatus;
  total: number;
  items: Item[];

  constructor() {}
}
