import { NgModule } from '@angular/core';
import { MatInputModule } from '@angular/material';
import { IonicModule } from 'ionic-angular';
import { AdminCustomerFormComponent } from './adminCustomerForm';

@NgModule({
    declarations: [
        AdminCustomerFormComponent,
    ],
    imports: [
        IonicModule,
        MatInputModule,
    ],
    exports: [AdminCustomerFormComponent],
})
export class AdminCustomerFormComponentModule { }