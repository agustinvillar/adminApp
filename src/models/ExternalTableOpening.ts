import { ItemSoftRestaurant } from "./ItemSoftRestaurant";

export class ExternalTableOpening {
  id?: string;
  storeId?: string;
  storeSoftId?: string;
  tableNumber?: number;
  guestQuantity?: number;
  swIntegratorName?: string;
  responseCode?: number;
  responseMessage?: string;
  closed?: boolean;
  createdAt: string;
  closedAt?: string;
  orders?: Array<ItemSoftRestaurant>;
  cancelledOrders?: string[];
  payment?: Array<any>;
}
