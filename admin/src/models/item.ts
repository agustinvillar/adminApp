import { Variation } from "./variation";
import { Image } from "./image";
import { Size } from "./size";
import { Promotion } from "./promotion";
import { NewCategory } from "./newCategory";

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
  price?: number;
  stock?: number;
  soldCount?: number;
  rating?: number;
  thumbnail: string;
  softId?: string;
  images: Array<Image>;
  variations: Array<Variation>;
  sizes: Array<Size>;
  promotions: Array<Promotion>;
  isActive: boolean;
  constructor() {
  }
}
