import { NgModule } from '@angular/core';
import { IonicPageModule } from 'ionic-angular';
import { SharedComponentsModule } from '../../components/shared-components.module';
import { BookingPage } from './booking';

@NgModule({
  declarations: [BookingPage],
  imports: [IonicPageModule.forChild(BookingPage), SharedComponentsModule],
})
export class BookingPageModule {}
