import { NgModule } from '@angular/core';
import {
  MatButtonModule,
  MatCardModule,
  MatFormFieldModule,
  MatInputModule,
} from '@angular/material';
import { IonicPageModule } from 'ionic-angular';
import { SharedComponentsModule } from '../../components/shared-components.module';
import { ExtraPage } from './extra';

@NgModule({
  declarations: [ExtraPage],
  imports: [
    IonicPageModule.forChild(ExtraPage),
    MatButtonModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    SharedComponentsModule,
  ],
})
export class ExtraPageModule {}
