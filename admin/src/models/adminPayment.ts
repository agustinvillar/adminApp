import { AdminOrder } from "./adminOrder";
import { User } from "./user";
import { PayMethod } from "./payMethod";
import { AdminCustomer } from "./adminCustomer";
import { AdminPaymentStatus, DiscountType } from "../app/enums";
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
  tip?: number;
  payMethod?: PayMethod;
  cutlery?: number;
  artisticCutlery?: number;
  discounts?: Array<AdminDiscounts>;
  items?: Array<CartItem>;
  adminCustomer?: AdminCustomer;
  status?: AdminPaymentStatus;
  invoice?: Invoice;
  note?:Invoice;
  isTicket?:boolean;
  deliveryFee?:number;

  constructor() {
  }
}

export class AdminDiscounts {
  name: string;
  type: DiscountType;
  number: number;
  total?: number;
}

export class Invoice {
  Date: string;
  Description: string;
  Numero: string;
  Serie: string;
  Total: number;
  UrlPdf: string;
  InvoiceId:number;
}