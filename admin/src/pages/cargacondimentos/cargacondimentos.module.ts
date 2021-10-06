import { NgModule } from '@angular/core';
import { IonicPageModule } from 'ionic-angular';
import { SharedComponentsModule } from '../../components/shared-components.module';
import { CargaCondimentoscreatePage } from './cargacondimentosCreate/cargacondimentoscreate';

@NgModule({
  declarations: [CargaCondimentoscreatePage],
  imports: [IonicPageModule.forChild(CargaCondimentoscreatePage), SharedComponentsModule],
  exports:[CargaCondimentoscreatePage]
})
export class CargaCondimentoPageModule {}
