import { Component } from '@angular/core';
import { ModalController, NavController, NavParams, ViewController } from 'ionic-angular';
import { Subscription } from 'rxjs';
import { DeliveryBike } from '../../models/deliveryBike';
import { CommonCodeProvider } from '../../providers/common-code/common-code';
import { LoadingProvider } from '../../providers/loading/loading';
import { UserProvider } from '../../providers/user/user';
import { ModalDeliveryBikeAddPage } from '../modal-delivery-bike-add/modal-delivery-bike-add';

/**
 * Generated class for the ModalDeliveryBikesPage page.
 *
 * See https://ionicframework.com/docs/components/#navigation for more info on
 * Ionic pages and navigation.
 */
@Component({
  selector: 'page-modal-delivery-bikes',
  templateUrl: 'modal-delivery-bikes.html',
})
export class ModalDeliveryBikesPage {
  subscription: Subscription;
  bikes: Array<DeliveryBike>;
  selectedBike: DeliveryBike = null;

  constructor(public navCtrl: NavController, public navParams: NavParams, private viewCtrl: ViewController,
    private userProvider: UserProvider, private modalCtrl: ModalController,
    private loadingProvider: LoadingProvider, private commonProvider: CommonCodeProvider) {
    this.subscription = this.userProvider.getDeliveryBikes().subscribe(res => {
      this.bikes = res;
    });
  }

  selectBike(bike) {
    if (this.selectedBike && bike.identification == this.selectedBike.identification) this.selectedBike = null
    else this.selectedBike = bike;
  }

  add() {
    let modal = this.modalCtrl.create(ModalDeliveryBikeAddPage, {allBikes:this.bikes});
    modal.present();
  }

  async delete() {
    await this.loadingProvider.present('borrando...');
    if (this.selectedBike) this.userProvider.deleteDeliveryBike(this.selectedBike);
    else this.commonProvider.showErrorMsg("No hay una moto seleccionada para borrar");
    this.loadingProvider.dismiss();
  }

  dismiss() {
    if (this.subscription) this.subscription.unsubscribe();
    this.viewCtrl.dismiss();
  }


}
