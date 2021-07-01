import { NgModule } from '@angular/core';
import { IonicPageModule } from 'ionic-angular';
import { DragulaModule, DragulaService } from 'ng2-dragula';
import { MultiFileUploadComponentModule } from '../../components/multi-file-upload/multi-file-upload.module';
import { SharedComponentsModule } from '../../components/shared-components.module';
import { PhotoRestoUploadPage } from './photo-resto-upload';

@NgModule({
  declarations: [PhotoRestoUploadPage],
  imports: [
    IonicPageModule.forChild(PhotoRestoUploadPage),
    DragulaModule,
    MultiFileUploadComponentModule,
    SharedComponentsModule,
  ],
  providers: [DragulaService],
})
export class PhotoRestoUploadPageModule {}
