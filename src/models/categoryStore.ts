import { NewCategory } from './newCategory';
import { Promotion } from './promotion';

export class CategoryStore {
  id?: string;
  categoryId: string;
  storeId: string;
  name: string;
  thumbnail?: string;
  itemCount?: number;
  promotions: Promotion;
  customCategory?: boolean;
  systemCategories?: Array<NewCategory>;
  pendingItems?: number;
  isActive?: boolean;
  takeAway?: boolean;
  table?: boolean;
  orderInList?: number;
  photo?: string;
  constructor() {}
}
