import { NgModule } from '@angular/core';
import { ComponentsMultiFileUploadComponent } from './components-multi-file-upload/components-multi-file-upload';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { FileUploadModule } from 'ng2-file-upload';
@NgModule({
	declarations: [ComponentsMultiFileUploadComponent, ComponentsMultiFileUploadComponent],
	imports: [
		CommonModule,
		FormsModule,
		FileUploadModule
	],
	exports: [ComponentsMultiFileUploadComponent]
})
export class ComponentsModule {}
