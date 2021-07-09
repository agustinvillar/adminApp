import { NgModule } from '@angular/core';
import { DatePipe } from './date/date';
import { RoundNumberPipe } from './number/roundNumber';
import { BooleanTextPipe } from './string/booleanText';
import { EmptyTextPipe } from './string/emptyText';
import { UpperCaseFirstPipe } from './string/upperCasePipe';
import { TableNumberPipe } from './table/tableNumber';
@NgModule({
  declarations: [
    DatePipe,
    TableNumberPipe,
    BooleanTextPipe,
    EmptyTextPipe,
    RoundNumberPipe,
    UpperCaseFirstPipe,
  ],
  imports: [],
  exports: [
    DatePipe,
    TableNumberPipe,
    BooleanTextPipe,
    EmptyTextPipe,
    RoundNumberPipe,
    UpperCaseFirstPipe,
  ],
})
export class PipesModule {}
