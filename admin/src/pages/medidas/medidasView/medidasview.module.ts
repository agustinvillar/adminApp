import { NgModule } from '@angular/core';
import { IonicPageModule } from 'ionic-angular';
import { SharedComponentsModule } from '../../../components/shared-components.module';
import { MedidasviewPage } from './medidasview';

@NgModule({
  declarations: [MedidasviewPage],
  imports: [IonicPageModule.forChild(MedidasviewPage), SharedComponentsModule],
})
export class MedidasViewPageModule {}
