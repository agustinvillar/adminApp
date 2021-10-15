import { NgModule } from '@angular/core';
import { DatePipe } from './date/date';
import { RoundNumberPipe } from './number/roundNumber';
import { BooleanTextPipe } from './string/booleanText';
import { EmptyTextPipe } from './string/emptyText';
import { UpperCaseFirstPipe } from './string/upperCasePipe';
import { TableNumberPipe } from './table/tableNumber'
import { AddOrderPipe } from "./add-order/add-order.pipe";
@NgModule({
  declarations: [
    DatePipe,
    TableNumberPipe,
    BooleanTextPipe,
    EmptyTextPipe,
    RoundNumberPipe,
    UpperCaseFirstPipe,
    AddOrderPipe
  ],
  imports: [],
  exports: [
    DatePipe,
    TableNumberPipe,
    BooleanTextPipe,
    EmptyTextPipe,
    RoundNumberPipe,
    UpperCaseFirstPipe,
    AddOrderPipe
  ],
})
export class PipesModule {}
