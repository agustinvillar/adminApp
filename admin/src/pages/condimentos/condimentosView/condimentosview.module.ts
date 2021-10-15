import { NgModule } from '@angular/core';
import { IonicPageModule } from 'ionic-angular';
import { SharedComponentsModule } from '../../../components/shared-components.module';
import { CondimentosviewPage } from './condimentosview';

@NgModule({
  declarations: [CondimentosviewPage],
  imports: [IonicPageModule.forChild(CondimentosviewPage), SharedComponentsModule],
  exports:[CondimentosviewPage]
})
export class CondimentosviewPageModule {}
