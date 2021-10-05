import { NgModule } from '@angular/core';
import { IonicPageModule } from 'ionic-angular';
import { SharedComponentsModule } from '../../../components/shared-components.module';
import { LoadingredientscreatePage } from './loadingredientscreate';

@NgModule({
  declarations: [LoadingredientscreatePage],
  imports: [IonicPageModule.forChild(LoadingredientscreatePage), SharedComponentsModule],
  exports:[LoadingredientscreatePage]
})
export class LoadIngredientsCreatePageModule {}
