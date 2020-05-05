import { Component } from '@angular/core';
import { NavController, NavParams, ViewController, Events } from 'ionic-angular';
import { OrderProvider } from '../../providers/order/order';
import { Order } from '../../models/order';
import { GeneralProvider } from '../../providers/API/general/general';
import swal from 'sweetalert2';
import { FormGroup, FormBuilder, FormControl, Validators } from '@angular/forms';
import { ModalPage } from '../abstracts/modal';
import * as Enums from '../../app/enums';
import { PageTypeInterface } from '../interfaces/pageType';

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
export class ModaltakeawaytimePage extends ModalPage implements PageTypeInterface{

  estimatedTime: string;
  estimatedForm: FormGroup;
  order: Order;

  constructor(public navCtrl: NavController, public navParams: NavParams, public viewCtrl: ViewController,
    public orderProvider: OrderProvider, public generalProvider: GeneralProvider,
    public formBuilder: FormBuilder, public events: Events) {
    super(viewCtrl, events)
    this.order = navParams.get('order');
    this.estimatedForm = formBuilder.group({
      estimated: new FormControl('', Validators.compose([Validators.required]))
    })
  }

  dismiss() {
    this.viewCtrl.dismiss();
  }


  validateForm() {
    let controls = this.estimatedForm.controls;
    if (this.estimatedForm.valid) {
      this.estimatedTime = controls.estimated.value;
    }
    else if (!controls.estimated.valid)
      throw 'Debe ingresar un tiempo estimado';
  }

  setEstimatedTime() {
    try {
      this.validateForm()
    }
    catch (error) {
      swal({
        type: 'error',
        title: 'Error',
        html: error +
          '<br><br><div class="swalButtonContainer"><button id="btnGiveOptionsAccept" type="button" role="button"" class="customSwalBtnRed">' + 'Aceptar' + '</button>',
        showCancelButton: false,
        showConfirmButton: false,
      });
      let btn3 = document.getElementById("btnGiveOptionsAccept");
      btn3.addEventListener("click", (e: Event) => {
        swal.close();
      });
      return;
    }
    this.generalProvider.getServerIncremental().then(incremental => {
      this.orderProvider.updateEstimatedTime(this.order, this.estimatedTime, incremental).then(() => {
        this.order.estimatedTimeTA = this.estimatedTime;
        this.viewCtrl.dismiss({ estimated: this.estimatedTime, order: this.order });
        swal({
          title: 'Pedido aceptado',
          type: "success",
        });
      }, error => {
        swal({
          title: 'Ha ocurrido un error, contacte con soporte',
          type: "error"
        });
      });
    });
  }

  getType() {
    return Enums.PageType.Modal
  }
}
