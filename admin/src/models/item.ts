import { Variation } from "./variation";
import { Image } from "./image";
import { Size } from "./size";
import { Promotion } from "./promotion";

export class Item {
  id?: string;
  storeId: string;
  categoryId: string;
  priceModifiedHour?: string;
  category: string;
  description: string;
  name: string;
  price?: number;
  stock?: number;
  soldCount?: number;
  rating?: number;
  thumbnail: string;
  images: Array<Image>;
  variations: Array<Variation>;
  sizes: Array<Size>;
  promotions: Array<Promotion>;
  isActive: boolean;
  swManagerIdItem: number;
  constructor() {
  }
}
