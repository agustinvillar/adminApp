import { NgModule } from '@angular/core';
import { MatCardModule, MatFormFieldModule } from '@angular/material';
import { IonicPageModule } from 'ionic-angular';
import { SharedComponentsModule } from '../../components/shared-components.module';
import { ExtraPage } from './extra';

@NgModule({
  declarations: [ExtraPage],
  imports: [
    IonicPageModule.forChild(ExtraPage),
    MatCardModule,
    MatFormFieldModule,
    SharedComponentsModule,
  ],
})
export class ExtraPageModule {}
