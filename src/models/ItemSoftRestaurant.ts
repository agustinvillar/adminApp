
export class ItemSoftRestaurant {
  id?: string;
  orderId?: string;
  itemId?: string;
  name?: string;
  price?: number;
  quantity?: number;
  variations?: Array<ItemSoftRestaurant>;
  notes?: String;
  constructor() {
  }
}
