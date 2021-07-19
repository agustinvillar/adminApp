import { NgModule } from '@angular/core';
import { CalendarModule } from 'ion2-calendar';
import { IonicPageModule } from 'ionic-angular';
import { ModalCalendarPage } from './modal-calendar';

@NgModule({
  declarations: [ModalCalendarPage],
  imports: [IonicPageModule.forChild(ModalCalendarPage), CalendarModule],
})
export class ModalCalendarPageModule {}
