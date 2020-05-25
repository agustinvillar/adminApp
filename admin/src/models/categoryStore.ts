import { Promotion } from "./promotion";
import { NewCategory } from "./newCategory";

export class CategoryStore {
  categoryId: string;
  storeId: string;
  name: string;
  thumbnail?: string;
  itemCount?: number;
  itemActiveCount?: number;
  promotions: Array<Promotion>;
  customCategory?: boolean;
  systemCategories?: Array<NewCategory>;
  fileName?:string;
  constructor() {
  }
}
