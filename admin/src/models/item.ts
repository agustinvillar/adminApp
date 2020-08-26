import { Image } from "./image";
import { Promotion } from "./promotion";
import { NewCategory } from "./newCategory";
import { ItemVariable } from "./itemVariable";

export class Item {
  id?: string;
  storeId: string;
  categoryId: string;
  category: string;
  categoryFilters?: Array<NewCategory>;
  customCategory?: boolean;
  priceModifiedHour?: string;
  description: string;
  name: string;
  recommended?: boolean;
  price?: number;
  priceTA?: number;
  stock?: number;
  soldCount?: number;
  rating?: number;
  thumbnail: string;
  softId?: string;
  images: Array<Image>;
  promotions: Array<Promotion>;
  isActive: boolean;
  options?:Array<ItemVariable>;
  pendingAproval?:boolean;
  constructor() {
  }
}
