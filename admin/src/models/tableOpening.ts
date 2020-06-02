import { Order } from "./order";
import { OfferCupon } from "./offerCupon";
import { Extra } from "./extra";
export class TableOpening {
  id?: string;
  userId?: string;
  storeId?: string;
  userName?: string;
  openedAt?: string;
  closedAt?: string;
  closed?: boolean;
  totalToPay?: number;
  totalToPayWithPropina?:number;
  offerCupon?: OfferCupon;
  propina?: number;
  discountAmmount?: number;
  payMethod?: string;
  storeLogoImage?: string;
  confirmationCash?: boolean;
  cashPaymentConfirmed?: boolean;
  orders?: Array<Order>;
  tableNumber?: number;
  morose?:boolean;
  paymentId?:string;
  culteryPrice?:number;
  promotionalCode?:OfferCupon;
  tipAmount?:number;
  tipPercentage?:number;
}