import { AdminOrder } from "./adminOrder";
import { User } from "./user";
import { PayMethod } from "./payMethod";
import { AdminCustomer } from "./adminCustomer";
import { DiscountType } from "../app/enums";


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
  partialPayment?: boolean;
  adminCustomer?: AdminCustomer;

  constructor() {
  }
}