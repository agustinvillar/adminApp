import { AdminOrderStatus, AdminOrderType } from '../app/enums';
import { AdminCustomer } from './adminCustomer';

export class AdminOrder {
  id?: string;
  store: {
    id: string,
    name: string
  };
  type: AdminOrderType;
  adminCustomer: AdminCustomer;
  orderDate: string;
  status: AdminOrderStatus;
  total: number;

  constructor() {}
}
