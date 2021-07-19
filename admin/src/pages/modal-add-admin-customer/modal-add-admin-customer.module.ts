import { NgModule } from '@angular/core';
import { IonicPageModule } from 'ionic-angular';
import { ModalAddAdminCustomerPage } from './modal-add-admin-customer';

@NgModule({
  declarations: [ModalAddAdminCustomerPage],
  imports: [IonicPageModule.forChild(ModalAddAdminCustomerPage)],
})
export class ModalAddAdminCustomerModule {}