import { NgModule } from '@angular/core';
import { AngularCropperjsModule } from 'angular-cropperjs';
import { IonicPageModule } from 'ionic-angular';
import { ImgCropperPage } from './img-cropper';

@NgModule({
  declarations: [ImgCropperPage],
  imports: [IonicPageModule.forChild(ImgCropperPage), AngularCropperjsModule],
})
export class ImgCropperPageModule {}
