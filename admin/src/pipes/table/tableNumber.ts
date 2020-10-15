import { Pipe, PipeTransform, Injectable } from '@angular/core';

@Pipe({
  name: 'tableNumberPipe',
})
@Injectable()
export class TableNumberPipe implements PipeTransform {

  transform(table): number {
    if (table.tableNumberToShow) return table.tableNumberToShow;
    else if (table.numberToShow) return table.numberToShow;
    else if (table.tableNumber ) return table.tableNumber; 
    else return table.tableNumberId;
  }
}
