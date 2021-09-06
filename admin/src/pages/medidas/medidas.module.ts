import { NgModule } from '@angular/core';
import { IonicPageModule } from 'ionic-angular';
import { SharedComponentsModule } from '../../components/shared-components.module';
import { MedidasPage } from './medidas';

@NgModule({
  declarations: [MedidasPage],
  imports: [IonicPageModule.forChild(MedidasPage), SharedComponentsModule],
})
export class MedidasPageModule {}
