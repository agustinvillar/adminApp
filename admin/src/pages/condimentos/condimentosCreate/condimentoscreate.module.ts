import { NgModule } from '@angular/core';
import { IonicPageModule } from 'ionic-angular';
import { SharedComponentsModule } from '../../../components/shared-components.module';
import { CondimentoscreatePage } from './condimentoscreate';

@NgModule({
  declarations: [CondimentoscreatePage],
  imports: [IonicPageModule.forChild(CondimentoscreatePage), SharedComponentsModule],
  exports:[CondimentoscreatePage]
})
export class CondimentosCreatePageModule {}
