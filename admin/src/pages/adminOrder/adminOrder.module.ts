import { NgModule } from '@angular/core';
import { MatFormFieldModule, MatInputModule, MatTableModule } from '@angular/material';
import { IonicPageModule } from 'ionic-angular';
import { SharedComponentsModule } from '../../components/shared-components.module';
import { AdminOrderPage } from './adminOrder';


@NgModule({
  declarations: [AdminOrderPage],
  imports: [
    IonicPageModule.forChild(AdminOrderPage),
    MatFormFieldModule,
    MatInputModule,
    MatTableModule,
    SharedComponentsModule,
  ],
})
export class AdminOrderPageModule {}
