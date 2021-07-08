import { NgModule } from '@angular/core';
import { IonicPageModule } from 'ionic-angular';
import { NgxQRCodeModule } from 'ngx-qrcode3';
import { ModalViewQRPage } from './modalViewQR';

@NgModule({
  declarations: [ModalViewQRPage],
  imports: [IonicPageModule.forChild(ModalViewQRPage), NgxQRCodeModule],
})
export class ModalViewQRPageModule {}
