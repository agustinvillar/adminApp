import { AdminOrderStatus, AdminOrderType } from '../app/enums';
import { AdminCustomer } from './adminCustomer';
import { AdminPayment } from "./adminPayment";
import { User } from "./user";
import { CartItem } from "./cart-item";
export class AdminOrder {
  id?: string;
  storeId: string;
  storeName: string;
  status: AdminOrderStatus;
  type: AdminOrderType;
  orderNumber: string;
  orderDate?: string;
  notes: string;
  adminCustomer: AdminCustomer;
  adminUser: User;
  openedAt: string;
  timeOfLastStatusChanged: string;
  payment?: AdminPayment;
  items: CartItem[];
  total?: number;
  isDeleted?: boolean;

  constructor() {}
}
