import { NgModule } from '@angular/core';
import { IonicPageModule } from 'ionic-angular';
import { SharedComponentsModule } from '../../../components/shared-components.module';
import { LoadingredientsviewPage } from './loadingredientsview';

@NgModule({
  declarations: [LoadingredientsviewPage],
  imports: [IonicPageModule.forChild(LoadingredientsviewPage), SharedComponentsModule],
  exports: [LoadingredientsviewPage]
})
export class CargaCondimentoViewPageModule {}
