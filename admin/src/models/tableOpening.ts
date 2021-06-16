import { Order } from "./order";
import { OfferCupon } from "./offerCupon";
import { Extra } from "./extra";
import { tableDiscounts } from "../app/enums";
export class TableOpening {
  id?: string;
  userId?: string;
  storeId?: string;
  userName?: string;
  userEmail?: string;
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
  payWithPOS?: boolean;
  orders?: Array<Order>;
  tableNumber?: number;
  tableNumberToShow?:number;
  morose?:boolean;
  paymentId?:string;
  culteryPrice?:number;
  tipAmount?:number;
  tipPercentage?:number;
  paidByOther?:boolean;
  payingForAll?:boolean;
  culteryPriceAmount?:number;
  cutleryPriceTotal?:number;
  surcharge?:number;
  discounts?:any;
  totalPaidByClient?:number;
  isPayingFlow?:boolean;
  tableFamilyId?:string;
  artisticCutlery?:number;
  artisticCutleryTotal?:number;
  artisticCutleryNumber?:number;
  totalToPayWithSurcharge?:number;
  bookingPreOrderSurcharge?:number;
  tableDiscounts?: Array<{
    name: string,
    type: tableDiscounts,
    number: number,
    calculated?:number,
}>;
}