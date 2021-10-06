import { NgModule } from '@angular/core';
import { IonicPageModule } from 'ionic-angular';
import { SharedComponentsModule } from '../../components/shared-components.module';
import { ModalAddAdminCustomerPage } from './modal-add-admin-customer';

@NgModule({
  declarations: [ModalAddAdminCustomerPage],
  imports: [
    IonicPageModule.forChild(ModalAddAdminCustomerPage),
    SharedComponentsModule,
  ],
})
export class ModalAddAdminCustomerModule {}