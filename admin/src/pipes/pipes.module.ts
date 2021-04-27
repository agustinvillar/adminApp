import { NgModule } from '@angular/core';
import { DatePipe } from './date/date';
import { BooleanTextPipe } from './string/booleanText';
import { EmptyTextPipe } from './string/emptyText';
import { TableNumberPipe } from './table/tableNumber';
import { RoundNumberPipe } from './number/roundNumber';
import { UpperCasePipe } from '@angular/common';
@NgModule({
	declarations: [ DatePipe, TableNumberPipe, BooleanTextPipe, EmptyTextPipe, RoundNumberPipe, UpperCasePipe ],
	imports: [],
	exports: [ DatePipe, TableNumberPipe, BooleanTextPipe, EmptyTextPipe, RoundNumberPipe, UpperCasePipe, ]
})
export class PipesModule {}
