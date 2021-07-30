import { NgModule } from '@angular/core';
import { BackgroundMode } from '@ionic-native/background-mode';
import { BluetoothSerial } from '@ionic-native/bluetooth-serial';
import { Media } from '@ionic-native/media';
import { NativeAudio } from '@ionic-native/native-audio';
import { IonicPageModule } from 'ionic-angular';
import { DragulaModule, DragulaService } from 'ng2-dragula';
import { SharedComponentsModule } from '../../components/shared-components.module';
import { OrderPage } from './order';

@NgModule({
  declarations: [OrderPage],
  imports: [
    IonicPageModule.forChild(OrderPage),
    DragulaModule,
    SharedComponentsModule,
  ],
  providers: [BackgroundMode, BluetoothSerial, DragulaService, Media, NativeAudio],
})
export class OrderPageModule {}
