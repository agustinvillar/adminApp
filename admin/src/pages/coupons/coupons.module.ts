import { NgModule } from '@angular/core';
import { IonicPageModule } from 'ionic-angular';
import { SharedComponentsModule } from '../../components/shared-components.module';
import { CouponsPage } from './coupons';

@NgModule({
  declarations: [CouponsPage],
  imports: [IonicPageModule.forChild(CouponsPage), SharedComponentsModule],
})
export class CouponsPageModule {}
