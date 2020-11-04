import { NgModule } from '@angular/core';
import { DatePipe } from './date/date';
import { BooleanTextPipe } from './string/booleanText';
import { EmptyTextPipe } from './string/emptyText';
import { TableNumberPipe } from './table/tableNumber';
@NgModule({
	declarations: [ DatePipe, TableNumberPipe, BooleanTextPipe, EmptyTextPipe ],
	imports: [],
	exports: [ DatePipe, TableNumberPipe, BooleanTextPipe, EmptyTextPipe ]
})
export class PipesModule {}
