import { NgModule } from '@angular/core';
import { IonicPageModule } from 'ionic-angular';
import { SharedComponentsModule } from '../../../components/shared-components.module';
import { MedidascreatePage } from './medidascreate';

@NgModule({
  declarations: [MedidascreatePage],
  imports: [IonicPageModule.forChild(MedidascreatePage), SharedComponentsModule],
})
export class MedidasCreatePageModule {}
