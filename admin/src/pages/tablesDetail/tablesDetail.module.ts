import { NgModule } from '@angular/core';
import { IonicPageModule } from 'ionic-angular';
import { SharedComponentsModule } from '../../components/shared-components.module';
import { TablesDetailPage } from './tablesDetail';

@NgModule({
  declarations: [TablesDetailPage],
  imports: [IonicPageModule.forChild(TablesDetailPage), SharedComponentsModule],
})
export class TablesDetailPageModule {}
