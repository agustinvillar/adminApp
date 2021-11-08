import { NgModule } from '@angular/core';
import { IonicPageModule } from 'ionic-angular';
import { SharedComponentsModule } from '../../components/shared-components.module';
import { MeasurementsPage } from './measurements';

@NgModule({
  declarations: [MeasurementsPage],
  imports: [IonicPageModule.forChild(MeasurementsPage), SharedComponentsModule],
})
export class MeasurementsPageModule {}
