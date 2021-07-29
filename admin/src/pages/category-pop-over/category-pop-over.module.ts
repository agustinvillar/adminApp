import { NgModule } from '@angular/core';
import { IonicPageModule } from 'ionic-angular';
import { IonicSelectableModule } from 'ionic-selectable';
import { CategoryPopOverPage } from './category-pop-over';

@NgModule({
  declarations: [CategoryPopOverPage],
  imports: [
    IonicPageModule.forChild(CategoryPopOverPage),
    IonicSelectableModule,
  ],
})
export class CategoryPopOverPageModule {}
