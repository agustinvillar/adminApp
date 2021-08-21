import { NgModule } from '@angular/core';
import { IonicPageModule } from 'ionic-angular';
import { SharedComponentsModule } from '../../components/shared-components.module';
import { AdminOrderDetailPage } from './AdminOrderDetail';

@NgModule({
  declarations: [AdminOrderDetailPage],
  imports: [
    IonicPageModule.forChild(AdminOrderDetailPage),
    SharedComponentsModule,
  ],
})
export class AdminOrderDetailModule {}
