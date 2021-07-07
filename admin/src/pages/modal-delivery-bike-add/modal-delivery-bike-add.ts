import { AnimationKeyframesSequenceMetadata, Component } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';
import { NavController, NavParams, ViewController } from 'ionic-angular';
import { DeliveryBike } from '../../models/deliveryBike';
import { CommonCodeProvider } from '../../providers/common-code/common-code';
import { LoadingProvider } from '../../providers/loading/loading';
import { UserProvider } from '../../providers/user/user';

/**
 * Generated class for the ModalDeliveryBikeAddPage page.
 *
 * See https://ionicframework.com/docs/components/#navigation for more info on
 * Ionic pages and navigation.
 */

@Component({
  selector: 'page-modal-delivery-bike-add',
  templateUrl: 'modal-delivery-bike-add.html',
})
export class ModalDeliveryBikeAddPage {
  allBikes: Array<DeliveryBike>;
  adminForm: FormGroup;
  name: string;
  id: number;
  bike: string;

  constructor(public navCtrl: NavController, public navParams: NavParams,
    private formBuilder: FormBuilder, private userProvider: UserProvider,
    private commonProvider: CommonCodeProvider, private viewCtrl: ViewController,
    private loadingProvider: LoadingProvider) {
    this.allBikes = this.navParams.get("allBikes");
    this.adminForm = this.formBuilder.group({
      name: new FormControl(this.name, Validators.compose([Validators.required])),
      id: new FormControl(
        this.id,
        Validators.compose([
          Validators.pattern('^[0-9]*$')
        ])
      ),
      bike: new FormControl(this.bike, Validators.compose([Validators.required])),
    });
  }


  async save() {
    try {
      let controls = this.adminForm.controls;
      if (!this.adminForm.valid) {
        if (!controls.name.valid)
          throw { msg: 'Nombre no válido', internal: true };
        else if (!controls.id.valid)
          throw { msg: 'Identificador no válido', internal: true };
        else if (!controls.bike.valid)
          throw { msg: 'Moto no válida', internal: true };
      }
      let exists: any = false;
      if (this.allBikes) exists = this.allBikes.find(b => {
        return b.identification == controls.id.value;
      })
      if (exists)  throw { msg: 'Ya exite un delivery con ese identificador', internal: true };
      this.loadingProvider.present("agregando...");
      await this.userProvider.addNewDeliveryBike({
        identification: controls.id.value,
        bike: controls.bike.value,
        name: controls.name.value,
      })
      this.dismiss();
      this.loadingProvider.dismiss();
    } catch (err) {
      console.log(err);
      let msg;
      if (err.internal) msg = err.msg;
      else msg = 'Hubo un problema';
      this.commonProvider.showErrorMsg(msg);
      this.loadingProvider.dismiss();
    }
  }

  dismiss() {
    this.viewCtrl.dismiss();
  }

}
