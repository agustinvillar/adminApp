import { CartItem } from "./cart-item";
import { Extra } from "./extra";

export class Order {
  id?: string;
  storeId?: string;
  userId?: string;
  total?: number;
  address?: string;
  status?: string;
  orderNumber?: string;
  madeAt?: string;
  createdAt?: number;
  orderType?: string;
  updatedAt?: number;
  tableOpeningId?: string;
  takeAwayHour?:string;
  items?: Array<CartItem>;
  isBooking?: boolean;
  orderDate?:string;
  orderDateSimple?:string;
  printed?: boolean = false;
  cancelMotive?: string;
  extras?: Array<Extra>;
}
