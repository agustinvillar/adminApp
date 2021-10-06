import { Extra } from "./extra";
import { CartItem } from "./cart-item";
import { UserAddress } from "./user";


export class OrderFamily {
  id?: string;
  userId: string;
  total?: number;
  address: string | UserAddress;
  madeAt?: string;
  userName?:string;
  createdAt?: number;
  tableOpeningFamilyId?: string;
  takeAwayHour?: string;
  deliveryHour?: string;
  bookingId?:string;
  items:Array<CartItem>;
  orderType: string;
  orderDate?:string;
  storeId?:string;
  storeName?:string;
  printed?:boolean;
  extras?:Array<Extra>;
  incremental?:number;
}
