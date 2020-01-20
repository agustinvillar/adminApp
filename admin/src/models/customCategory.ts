import { CategoryStore } from "./categoryStore";

export class CustomCategory{
  id?: string;
  storeId: string;
  name: string;
  systemCategories: Array<CategoryStore>;
  thumbnail?: string;

  constructor() { }
}
