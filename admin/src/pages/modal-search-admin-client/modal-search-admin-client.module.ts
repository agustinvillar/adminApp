import { NgModule } from '@angular/core';
import { MatFormFieldModule, MatInputModule } from '@angular/material';
import { IonicPageModule } from 'ionic-angular';
import { ModalSearchAdminClientPage } from './modal-search-admin-client';

@NgModule({
  declarations: [ModalSearchAdminClientPage],
  imports: [
    IonicPageModule.forChild(ModalSearchAdminClientPage),
    MatFormFieldModule,
    MatInputModule,
  ],
})
export class ModalSearchAdminClientModule {}