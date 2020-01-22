import { NgModule } from '@angular/core';
import { MultiFileUploadComponent } from './multi-file-upload/multi-file-upload';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { FileUploadModule } from 'ng2-file-upload';
@NgModule({
    declarations: [MultiFileUploadComponent, MultiFileUploadComponent],
    imports: [
        CommonModule,
        FormsModule,
        FileUploadModule
    ],
    exports: [MultiFileUploadComponent]
})
export class ComponentsModule {}