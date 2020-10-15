import { NgModule } from '@angular/core';
import { DatePipe } from './date/date';
import { TableNumberPipe } from './table/tableNumber';
@NgModule({
	declarations: [DatePipe, TableNumberPipe],
	imports: [],
	exports: [DatePipe, TableNumberPipe]
})
export class PipesModule {}
