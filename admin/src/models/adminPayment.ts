import { AdminOrder } from "./adminOrder";
import { User } from "./user";
import { PayMethod } from "./payMethod";
import { AdminCustomer } from "./adminCustomer";
import { DiscountType } from "../app/enums";
import { CartItem } from "./cart-item";


export class AdminPayment {
  id?: string;
  adminOrder: AdminOrder;
  subTotal: number;
  total: number;
  totalCutlery?: number;
  totalArtisticCutlery?: number;
  totalDiscounts?: number;
  paymentDate: string;
  adminUser: User;
  tip: number;
  payMethod: PayMethod;
  cutlery?: number;
  artisticCutlery?: number;
  discounts?: Array<{
    name: string,
    type: DiscountType,
    number: number;
  }>;
  items?:Array<CartItem>;
  adminCustomer?: AdminCustomer;
  pending?:boolean;
  invoice?:any;

  constructor() {
  }
}