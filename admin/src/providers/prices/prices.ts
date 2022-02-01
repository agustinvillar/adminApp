
import { Injectable } from '@angular/core';
import { CartItem } from "../../models/cart-item";

@Injectable()

export class PricesProvider{

    /**
     * recalcultate total item
     * @param item 
     * @returns 
     */
     recalculateTotal = (item: CartItem) => {
        let extraAmount = 0;
        if (!item.options) {
            return item.total;
        } else {
            if (item.options.length > 0) {
                item.options.map(extra => extraAmount += extra.price * item.quantity);
            }
        }
        return item.total - extraAmount;
    }
    
    /**
     * get text options orders items
     * @param option 
     * @returns 
     */
    getQuantityOption(option){
        if(option.qty<=1){
            return 'Opción';
        }
        return option.qty + 'x';
    }

}