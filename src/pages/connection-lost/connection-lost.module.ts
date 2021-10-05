import { NgModule } from '@angular/core';
import { IonicPageModule } from 'ionic-angular';
import { SharedComponentsModule } from '../../components/shared-components.module';
import { ConnectionLostPage } from './connection-lost';

@NgModule({
  declarations: [ConnectionLostPage],
  imports: [
    IonicPageModule.forChild(ConnectionLostPage),
    SharedComponentsModule,
  ],
})
export class ConnectionLostPageModule {}
