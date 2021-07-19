import { NgModule } from '@angular/core';
import { IonicPageModule } from 'ionic-angular';
import { SharedComponentsModule } from '../../components/shared-components.module';
import { AdminOrderPage } from './adminOrder';


@NgModule({
  declarations: [
    AdminOrderPage,
  ],
  imports: [
    IonicPageModule.forChild(AdminOrderPage),
    SharedComponentsModule,
  ],
})
export class AdminOrderPageModule {}
