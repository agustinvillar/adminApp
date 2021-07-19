import { NgModule } from '@angular/core';
import { IonicPageModule } from 'ionic-angular';
import { SharedComponentsModule } from '../../components/shared-components.module';
import { PendingTablesPage } from './pendingTables';

@NgModule({
  declarations: [PendingTablesPage],
  imports: [
    IonicPageModule.forChild(PendingTablesPage),
    SharedComponentsModule,
  ],
})
export class PendingTablesPageModule {}
