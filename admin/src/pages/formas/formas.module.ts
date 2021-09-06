import { NgModule } from '@angular/core';
import { IonicPageModule } from 'ionic-angular';
import { DragulaModule, DragulaService } from 'ng2-dragula';
import { SharedComponentsModule } from '../../components/shared-components.module';
import { FormasPage } from './formas';

@NgModule({
  declarations: [FormasPage],
  imports: [
    IonicPageModule.forChild(FormasPage),
    SharedComponentsModule,
    DragulaModule,
  ],
  providers: [DragulaService],
})
export class FormasPageModule {}
