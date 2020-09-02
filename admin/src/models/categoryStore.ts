import { Promotion } from "./promotion";
import { NewCategory } from "./newCategory";

export class CategoryStore {
  id?: string;
  categoryId: string;
  storeId: string;
  name: string;
  thumbnail?: string;
  itemCount?: number;
  promotions: Array<Promotion>;
  customCategory?: boolean;
  systemCategories?: Array<NewCategory>;
  pendingItems?:number;
  isActive?: boolean;
  constructor() {
  }
}
