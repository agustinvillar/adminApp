import { NgModule } from '@angular/core';
import { MatMenuModule } from '@angular/material';
import { IonicPageModule } from 'ionic-angular';
import { SharedComponentsModule } from '../../components/shared-components.module';
import { HomePage } from './home';

@NgModule({
  declarations: [HomePage],
  imports: [
    IonicPageModule.forChild(HomePage),
    MatMenuModule,
    SharedComponentsModule,
  ],
})
export class HomePageModule {}
