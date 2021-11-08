import { NgModule } from '@angular/core';
import { IonicPageModule } from 'ionic-angular';
import { SharedComponentsModule } from '../../components/shared-components.module';
import { LoadingredientsPage } from './loadingredients';

@NgModule({
  declarations: [LoadingredientsPage],
  imports: [IonicPageModule.forChild(LoadingredientsPage), SharedComponentsModule],
  exports: [LoadingredientsPage]
})
export class LoadIngredientsPageModule {}
