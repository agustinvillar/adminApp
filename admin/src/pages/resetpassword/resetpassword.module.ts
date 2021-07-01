import { NgModule } from '@angular/core';
import { IonicPageModule } from 'ionic-angular';
import { SharedComponentsModule } from '../../components/shared-components.module';
import { ResetpasswordPage } from './resetpassword';

@NgModule({
  declarations: [ResetpasswordPage],
  imports: [
    IonicPageModule.forChild(ResetpasswordPage),
    SharedComponentsModule,
  ],
})
export class ResetpasswordPageModule {}
