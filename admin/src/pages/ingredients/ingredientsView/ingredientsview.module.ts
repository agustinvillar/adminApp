import { NgModule } from '@angular/core';
import { IonicPageModule } from 'ionic-angular';
import { SharedComponentsModule } from '../../../components/shared-components.module';
import { IngredientsviewPage } from './ingredientsview';

@NgModule({
  declarations: [IngredientsviewPage],
  imports: [IonicPageModule.forChild(IngredientsviewPage), SharedComponentsModule],
  exports: [IngredientsviewPage]
})
export class IngredientsviewPageModule { }
