import { OfferCupon } from "./offerCupon";
import { MoroseDebt } from "./moroseDebt";

export class Customer {
  uid?: string;
  id?: string;
  email?: string;
  name?: string;
  phone?: string;
  photoUrl?: string;
  firstLogin?: boolean;
  hasTableOpened?: boolean;
  didTakeAway?: boolean;
  favorites?: Array<string>;
  offerCupons?: Array<OfferCupon>;
  lat?: number;
  long?: number;
  mailSubscriptionEnabled?: boolean;
  notificationsEnabled?: boolean;
  emailVerified?: boolean;
  currentFamilyOpened?:string;
  morose?:boolean;
  debt?:MoroseDebt;
  bookingAmount?:number;
  bookingNotAssisted?:number;
  bookingShowUpPercent?:number;
  blacklistedInStores?: Array<String>;
  constructor() {
  }
}
