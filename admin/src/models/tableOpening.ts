import { Order } from "./order";
import { OfferCupon } from "./offerCupon";
export class TableOpening {
  id?: string;
  userId?: string;
  bookingId?: string;
  storeId?: string;
  userName?:string;
  tableNumber?: number;
  guestQuantity?: number;
  bookingObservations?:string
  createdAt?: number;
  openedAt?: string;
  closedAt?: string;
  closed?: boolean;
  orders?: Array<Order>;
  totalToPay?: number;
  offerCupon?: OfferCupon;
  propina?: number;
  subTotal?: number;
  discountAmmount?: number;
  waiterNeeded?: boolean;
  culteryPricePerHead?:number;
  morose?:boolean;
  confirmationCash?:boolean;
  cashPaymentConfirmed?:boolean;
  tableOpeningFamilyId?:string;
}
