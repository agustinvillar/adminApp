import { NgModule } from '@angular/core';
import { IonicPageModule } from 'ionic-angular';
import { IonicSelectableModule } from 'ionic-selectable';
import { SharedComponentsModule } from '../../components/shared-components.module';
import { ItemDetailPage } from './item-detail';

@NgModule({
  declarations: [ItemDetailPage],
  imports: [
    IonicPageModule.forChild(ItemDetailPage),
    IonicSelectableModule,
    SharedComponentsModule,
  ],
})
export class ItemDetailPageModule {}
