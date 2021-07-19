import * as Enums from '../app/enums';
import { UserAddress } from "./user";
import { CartItem } from './cart-item';
import { Extra } from './extra';

export class Order {
  id?: string;
  storeId?: string;
  userId?: string;
  total?: number;
  address?: string | UserAddress;
  status?: Enums.orderStatus;
  orderNumber?: string;
  madeAt?: string;
  createdAt?: number;
  orderType?: Enums.orderType;
  updatedAt?: number;
  tableOpeningFamilyId?: string;
  tableOpeningId?: string;
  estimatedTimeTA?: string;
  takeAwayHour?:string;
  deliveryHour?: string;
  alertShowed?: boolean;
  items?: Array<CartItem>;
  isBooking?: boolean;
  bookingId?: string;
  orderDate?: string;
  orderDateSimple?: string;
  printed?: boolean = false;
  cancelMotive?: string;
  extras?: Array<Extra>;
  cancelSource?: Enums.cancelSource;
  paymentId?: string;
  userName?: string;
  closed?: boolean;
  timerToCancel?: number;
  guestComment?: string;
  store: {
    id: string;
    name: string;
    logoImage?: string;
  };
  orderDiscounts?: any;
  userPhone?: string;
}
