import { NewCategory } from './newCategory';

export class CustomCategory {
  id?: string;
  storeId: string;
  name: string;
  systemCategories: Array<NewCategory>;
  photo?: string;
  fileName?: string;
  resizedPhoto?: string;
  pending?: boolean;
  previous?: CustomCategory;
  isActive?: boolean;

  constructor() {}
}
