import { Promotion } from "./promotion";

export class Category {
  id?: string;
  storeId: string;
  name: string;
  storesWithCat?: string[];
  thumbnail?: string;
  itemCount?: number;
  promotions: Array<Promotion>;
  isActive?: boolean;

  constructor() {
  }
}
