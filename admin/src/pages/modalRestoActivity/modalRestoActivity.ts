import { Component } from '@angular/core';
import { NavController, ViewController, NavParams, AlertController } from 'ionic-angular';
import { TableMovementsProvider } from "../../providers/tableMovements/tableMovements";
import { TableOpening } from "../../models/tableOpening";
import { OrderPage } from '../order/order';
import * as firebase from 'firebase';
import { AngularFirestore, AngularFirestoreCollection } from "angularfire2/firestore";




/*
 Generated class for the LoginPage page.

 See http://ionicframework.com/docs/v2/components/#navigation for more info on
 Ionic pages and navigation.
 */
@Component({
  selector: 'page-modalRestoActivity',
  templateUrl: 'modalRestoActivity.html',
})
export class ModalRestoActivityPage {
  tableOpening: TableOpening;
  timeInTable = "01:25";

  constructor(public nav: NavController, public viewCtrl: ViewController, public navParams: NavParams,
              public alertCtrl: AlertController, public tableMovementsProvider: TableMovementsProvider,
              public afs: AngularFirestore) {
    this.tableOpening = navParams.get('tableOpening');
  }

  // dismiss modal
  dismiss() {
    this.viewCtrl.dismiss();
  }

  sendWaiter(){
    this.tableOpening.waiterNeeded = false;
    this.afs.doc('tableOpenings/' + this.tableOpening.id).update({
      "waiterNeeded": false
    })
    let alert = this.alertCtrl.create({
      title: 'Mesa Atendida',
      subTitle: 'Mozo enviado a mesa',
      buttons: [
        {
          text: 'OK',
          handler: data => {
          }
        }
      ]
    });
    alert.present();
  }

  goToOrders(){
    let data = {  'goToOrders': true};
    this.viewCtrl.dismiss(data);
  }

}
