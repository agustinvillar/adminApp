import { AdminOrderStatus, AdminOrderType } from "../app/enums";
import { AdminCustomer } from "./adminCustomer";
import { AdminPayment } from "./adminPayment";
import { User } from "./user";
import { CartItem } from "./cart-item";

export class AdminOrder {
  id?: string;
  storeId: string;
  storeName:string;
  type:AdminOrderType;
  status: AdminOrderStatus;
  orderNumber: string;
  notes: string;
  adminCustomer: AdminCustomer;
  adminUser:User;
  timeOfCreation: string;
  timeOflastStatusChanged: string;
  payment?: AdminPayment;
  items: Array<CartItem>;

  constructor() {
  }
}
