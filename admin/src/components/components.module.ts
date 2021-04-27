import { NgModule } from '@angular/core';
import { MultiFileUploadComponent } from './multi-file-upload/multi-file-upload';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { FileUploadModule } from 'ng2-file-upload';
import { HeaderComponent } from './header/header';
import { IonicModule } from 'ionic-angular';
import { FinancialComponent } from './financial/financial';

@NgModule({
    declarations: [MultiFileUploadComponent, MultiFileUploadComponent,
    HeaderComponent],
    imports: [
        CommonModule,
        FormsModule,
        FileUploadModule,
        IonicModule,
    ],
    exports: [MultiFileUploadComponent,
    HeaderComponent, FinancialComponent]
})
export class ComponentsModule {}