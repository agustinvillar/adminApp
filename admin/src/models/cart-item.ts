import { Store } from "./store";
import { Promotion } from "./promotion";
import { DishOption } from "./dishOption";

export class CartItem {
  id?: string;
  store: Store;
  name: string;
  price: number;
  subTotal?: number;
  quantity: number;
  thumbnail: string;
  options?:Array<DishOption>;
  promotion: Promotion;

  constructor() {
  }
}
