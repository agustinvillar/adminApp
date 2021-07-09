import { NgModule } from '@angular/core';
import { IonicPageModule } from 'ionic-angular';
import { SharedComponentsModule } from '../../components/shared-components.module';
import { TablesPage } from './tables';

@NgModule({
  declarations: [TablesPage],
  imports: [IonicPageModule.forChild(TablesPage), SharedComponentsModule],
})
export class TablesPageModule {}
