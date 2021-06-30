import { NgModule } from '@angular/core';
import {
  MatDatepickerModule,
  MatFormFieldModule,
  MatProgressBarModule,
  MatSelectModule,
  MatSlideToggleModule,
} from '@angular/material';
import { IonicPageModule } from 'ionic-angular';
import { SharedComponentsModule } from '../../components/shared-components.module';
import { SearchPage } from './search';

@NgModule({
  declarations: [SearchPage],
  imports: [
    IonicPageModule.forChild(SearchPage),
    MatDatepickerModule,
    MatFormFieldModule,
    MatProgressBarModule,
    MatSelectModule,
    MatSlideToggleModule,
    SharedComponentsModule,
  ],
})
export class SearchPageModule {}
