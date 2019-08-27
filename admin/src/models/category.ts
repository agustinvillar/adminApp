import { Promotion } from "./promotion";

export class Category {
  id?: string;
  storeId: string;
  name: string;
  thumbnail?: string;
  itemCount?: number;
  promotions: Array<Promotion>;

  constructor() {
  }
}
