import { NgModule } from '@angular/core';
import { IonicPageModule } from 'ionic-angular';
import { IonicSelectableModule } from 'ionic-selectable';
import { SharedComponentsModule } from '../../components/shared-components.module';
import { CategoryAdminPage } from './categoryAdmin';

@NgModule({
  declarations: [CategoryAdminPage],
  imports: [
    IonicPageModule.forChild(CategoryAdminPage),
    IonicSelectableModule,
    SharedComponentsModule,
  ],
})
export class CategoryAdminPageModule {}
