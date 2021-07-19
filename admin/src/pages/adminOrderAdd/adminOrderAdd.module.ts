import { NgModule } from '@angular/core';
import { IonicPageModule } from 'ionic-angular';
import { SharedComponentsModule } from '../../components/shared-components.module';
import { AdminOrderAddPage } from './adminOrderAdd';

@NgModule({
  declarations: [AdminOrderAddPage],
  imports: [
    IonicPageModule.forChild(AdminOrderAddPage),
    SharedComponentsModule,
  ],
})
export class AdminOrderAddModule {}
