import { NgModule } from '@angular/core';
import { IonicPageModule } from 'ionic-angular';
import { SharedComponentsModule } from '../../components/shared-components.module';
import { CargaCondimentosPage } from './cargacondimentos';

@NgModule({
  declarations: [CargaCondimentosPage],
  imports: [IonicPageModule.forChild(CargaCondimentosPage), SharedComponentsModule],
  exports: [CargaCondimentosPage]
})
export class CargaCondimentoPageModule {}
