import { NgModule } from '@angular/core';
import { IonicPageModule } from 'ionic-angular';
import { BlacklistModal } from './blacklistModal';

@NgModule({
  declarations: [BlacklistModal],
  imports: [IonicPageModule.forChild(BlacklistModal)],
})
export class BlacklistModalModule {}
