import { NgModule } from '@angular/core';
import { IonicPageModule } from 'ionic-angular';
import { SharedComponentsModule } from '../../../components/shared-components.module';
import { MeasurementsviewPage } from './measurementsview';

@NgModule({
  declarations: [MeasurementsviewPage],
  imports: [IonicPageModule.forChild(MeasurementsviewPage), SharedComponentsModule],
})
export class MeasurementsViewPageModule {}
