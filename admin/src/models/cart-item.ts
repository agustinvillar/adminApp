import { Store } from "./store";
import { Promotion } from "./promotion";
import { ItemVariableDetail } from "./itemVariableDetail";

export class CartItem {
  id?: string;
  store: Store;
  name: string;
  price: number;
  subTotal?: number;
  total?:number;
  quantity: number;
  thumbnail: string;
  options?:Array<ItemVariableDetail>;
  promotion: Promotion;
  guestComment?: string;

  constructor() {
  }
}
