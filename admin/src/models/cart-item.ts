import { Store } from "./store";
import { Promotion } from "./promotion";
import { DishOptions } from "./dishOptions";

export class CartItem {
  id?: string;
  store: Store;
  name: string;
  price: number;
  subTotal?: number;
  quantity: number;
  thumbnail: string;
  options?:Array<DishOptions>;
  promotion: Promotion;

  constructor() {
  }
}
