import { TakeAwayOpening } from "./takeAwayOpening";
import { UserAddress } from "./user";

export interface DeliveryOpening extends TakeAwayOpening {
  address: UserAddress;
  deliveryHour: string;
}
