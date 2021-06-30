import { NgModule } from '@angular/core';
import { AngularCropperjsModule } from 'angular-cropperjs';
import { IonicPageModule } from 'ionic-angular';
import { SharedComponentsModule } from '../../components/shared-components.module';
import { ImgCropperPage } from './img-cropper';

@NgModule({
  declarations: [ImgCropperPage],
  imports: [
    IonicPageModule.forChild(ImgCropperPage),
    AngularCropperjsModule,
    SharedComponentsModule,
  ],
})
export class ImgCropperPageModule {}
