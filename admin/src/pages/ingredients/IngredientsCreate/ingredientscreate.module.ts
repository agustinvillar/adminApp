import { NgModule } from '@angular/core';
import { IonicPageModule } from 'ionic-angular';
import { SharedComponentsModule } from '../../../components/shared-components.module';
import { IngredientscreatePage } from './ingredientscreate';

@NgModule({
  declarations: [IngredientscreatePage],
  imports: [IonicPageModule.forChild(IngredientscreatePage), SharedComponentsModule],
  exports: [IngredientscreatePage]
})
export class CondimentosCreatePageModule { }
