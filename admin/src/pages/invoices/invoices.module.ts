import { NgModule } from '@angular/core';
import { MatTableModule } from '@angular/material';
import { MatPaginatorModule } from '@angular/material/paginator';
import { IonicPageModule } from 'ionic-angular';
import { SharedComponentsModule } from '../../components/shared-components.module';
import { InvoicesPage } from './invoices';

@NgModule({
  declarations: [InvoicesPage],
  imports: [
    IonicPageModule.forChild(InvoicesPage),
    MatTableModule,
    MatPaginatorModule,
    SharedComponentsModule,
  ],
})
export class InvoicesPageModule {}
