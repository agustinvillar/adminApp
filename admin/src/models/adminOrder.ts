import { AdminOrderStatus, AdminOrderType, DiscountType } from '../app/enums';
import { AdminCustomer } from './adminCustomer';
import { AdminInvoice } from "./adminInvoice";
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
  notes?: string;
  adminUser: User;
  openedAt: string;
  adminCustomer?: AdminCustomer;
  timeOfLastStatusChanged?: string;
  invoice?: AdminInvoice;
  invoiceList?: Array<AdminInvoice>;
  items: CartItem[];
  discounts?: Array<{
    name: string,
    type: DiscountType,
    number: number;
  }>;
  subTotal?: number;
  total?: number;
  totalDiscounts?: number;
  isDeleted?: boolean;

  constructor() { }
}
