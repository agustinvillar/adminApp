
import { Injectable } from '@angular/core';
import { CartItem } from "../../models/cart-item";

@Injectable()

export class PricesProvider{

    /**
     * recalcultate subtotal item
     * @param item 
     * @returns 
     */
    recalculateSubtotal = (item: CartItem) => {
        let extraAmount = 0;
        if (!item.options) {
            return item.subTotal;
        } else {
            if (item.options.length > 0) {
                item.options.map(extra => extraAmount += extra.price);
            }
        }
        return item.subTotal - extraAmount;
    }

}