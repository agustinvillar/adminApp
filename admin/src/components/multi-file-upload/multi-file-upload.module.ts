import { CUSTOM_ELEMENTS_SCHEMA, NgModule } from '@angular/core';
import { IonicModule } from 'ionic-angular';
import { FileUploadModule } from 'ng2-file-upload';
import { MultiFileUploadComponent } from './multi-file-upload';

@NgModule({
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  declarations: [MultiFileUploadComponent],
  imports: [IonicModule, FileUploadModule],
  exports: [MultiFileUploadComponent],
})
export class MultiFileUploadComponentModule {}
