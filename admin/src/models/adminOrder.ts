import { AdminOrderStatus, AdminOrderType, DiscountType } from '../app/enums';
import { AdminCustomer } from './adminCustomer';
import { AdminPayment } from "./adminPayment";
import { User } from "./user";
import { CartItem } from "./cart-item";
import { DeliveryBike } from './deliveryBike';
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
  payment?: AdminPayment;
  payments?: Array<AdminPayment>;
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
  delivery?:DeliveryBike;
  cashRegisterGlobal?:string;
  deliveryFee?:number;

  constructor() { }
}
