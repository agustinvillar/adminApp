import { NgModule } from '@angular/core';
import { MatDatepickerModule, MatInputModule, MatSelectModule, MatTableModule } from '@angular/material';
import { IonicPageModule } from 'ionic-angular';
import { SharedComponentsModule } from '../../components/shared-components.module';
import { AdminOrderAddPage } from './adminOrderAdd';

@NgModule({
  declarations: [AdminOrderAddPage],
  imports: [
    IonicPageModule.forChild(AdminOrderAddPage),
    MatInputModule,
    MatTableModule,
    MatSelectModule,
    MatDatepickerModule,
    SharedComponentsModule,
  ],
})
export class AdminOrderAddModule {}
