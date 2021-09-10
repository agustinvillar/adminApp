import { Pipe, PipeTransform, Injectable } from '@angular/core';

@Pipe({
  name: 'addOrderPipe',
})
@Injectable()
export class AddOrderPipe implements PipeTransform {

  transform(orders: any, text: string): any {
    /* console.log(orders); */

    if(text == ''){
      return orders;
    }

    return orders.filter(item => {
      return item.name.toLowerCase().includes(text.toLowerCase());
    })
  }
}