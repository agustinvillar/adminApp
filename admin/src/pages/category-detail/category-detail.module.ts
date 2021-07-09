import { NgModule } from '@angular/core';
import { IonicPageModule } from 'ionic-angular';
import { SharedComponentsModule } from '../../components/shared-components.module';
import { CategoryDetailPage } from './category-detail';

@NgModule({
  declarations: [CategoryDetailPage],
  imports: [
    IonicPageModule.forChild(CategoryDetailPage),
    SharedComponentsModule,
  ],
})
export class CategoryDetailPageModule {}
