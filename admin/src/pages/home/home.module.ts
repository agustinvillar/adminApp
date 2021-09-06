import { NgModule } from '@angular/core';
import { MatMenuModule } from '@angular/material';
import { IonicPageModule } from 'ionic-angular';
import { HomePage } from './home';

@NgModule({
  declarations: [HomePage],
  imports: [IonicPageModule.forChild(HomePage), MatMenuModule],
})
export class HomePageModule {}
