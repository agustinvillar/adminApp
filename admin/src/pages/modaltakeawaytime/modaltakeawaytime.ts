import { Component } from '@angular/core';
import { IonicPage, NavController, NavParams, ViewController } from 'ionic-angular';
import { OrderProvider } from '../../providers/order/order';
import { Order } from '../../models/order';
import { GeneralProvider } from '../../providers/API/general/general';
import swal from 'sweetalert2';
import { ItemProvider } from '../../providers/item/item';

/**
 * Generated class for the ModaltakeawaytimePage page.
 *
 * See https://ionicframework.com/docs/components/#navigation for more info on
 * Ionic pages and navigation.
 */

@Component({
  selector: 'page-modaltakeawaytime',
  templateUrl: 'modaltakeawaytime.html',
})
export class ModaltakeawaytimePage {

  estimatedTime: number;
  order: Order;

  constructor(public navCtrl: NavController, public navParams: NavParams, public viewCtrl: ViewController, 
    public orderProvider: OrderProvider, public generalProvider: GeneralProvider) {
      this.order = navParams.get('order');
      console.log('orden', this.order);
  }

  dismiss(){
    this.viewCtrl.dismiss();
  }

  setEstimatedTime(){
    this.generalProvider.getServerIncremental().then(incremental=>{
      this.orderProvider.updateEstimatedTime(this.order, this.estimatedTime, incremental).then(()=>{
        this.viewCtrl.dismiss();
        swal({
          title: 'Tiempo agregado con Exito',
          type: "success",
        });
      },error=>{
        swal({
          title: 'Ha ocurrido un error, contacte con Soporte',
          type: "error"
        });
      });
    });
  }
}
