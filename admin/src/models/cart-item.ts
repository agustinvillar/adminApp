import { CategoryPromotions } from './categoryPromotions';
import { ItemVariableDetail } from './itemVariableDetail';

export class CartItem {
  id: string;
  name: string;
  price: number;
  categoryId?: string;
  storeId?: string;
  quantity: number;
  thumbnail?: string;
  itemIsTA?: boolean;
  options: Array<ItemVariableDetail>;
  priceTA?: number;
  priceWithDiscount?: number;
  priceWithDiscountTA?: number;
  priceWithDiscountMarket?: number;
  subTotal: number;
  total: number;
  promotions?: CategoryPromotions;
  softId?: string;
  guestComment?: string;
  isExtra?: boolean;
  comment?: string;

  constructor() {}
}
