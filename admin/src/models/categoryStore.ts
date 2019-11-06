import { Promotion } from "./promotion";

export class CategoryStore {
  categoryId: string;
  storeId: string;
  name: string;
  thumbnail?: string;
  itemCount?: number;
  itemActiveCount?: number;
  promotions: Array<Promotion>;
  constructor() {
  }
}
