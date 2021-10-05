import { NgModule } from '@angular/core';
import { IonicPageModule } from 'ionic-angular';
import { SharedComponentsModule } from '../../components/shared-components.module';
import { IngredientsPage } from './ingredients';

@NgModule({
  declarations: [IngredientsPage],
  imports: [IonicPageModule.forChild(IngredientsPage), SharedComponentsModule],
  exports: [IngredientsPage]
})
export class IngredientsPageModule { }
