import { NgModule } from '@angular/core';
import { IonicPageModule } from 'ionic-angular';
import { SharedComponentsModule } from '../../components/shared-components.module';
import { CategoriesAdminPage } from './categoriesAdmin';

@NgModule({
  declarations: [CategoriesAdminPage],
  imports: [
    IonicPageModule.forChild(CategoriesAdminPage),
    SharedComponentsModule,
  ],
})
export class CategoriesAdminPageModule {}
