import { SettingProvider } from '../../providers/setting/setting';
import { Component } from '@angular/core';
import { NavController, MenuController } from 'ionic-angular';
import { ExtraProvider } from "../../providers/extra/extra";
import { StoreProvider } from "../../providers/store/store";
import { Extra } from "../../models/extra";
import { Store } from "../../models/store";
import { mercadoPago } from '../../app/app.module';
import Swal from 'sweetalert2';

/*
  Generated class for the LoginPage page.

  See http://ionicframework.com/docs/v2/components/#navigation for more info on
  Ionic pages and navigation.
*/
@Component({
  selector: 'page-extras',
  templateUrl: 'extra.html',
})
export class ExtraPage {
  extras: Array<Extra>;
  extrasRestaurante: Array<Extra>;
  restaurant: Store;
  extrasMostrar: Array<Extra>;
  isChecked: boolean = false;

  constructor(public nav: NavController, public extraProvider: ExtraProvider,
    public storeProvider: StoreProvider, public settingProvider: SettingProvider,
    public menu: MenuController) {

    this.restaurant = this.storeProvider.getCurrent();
    this.extras = [];
    this.extrasMostrar = [];
    this.extrasRestaurante = [];
    this.extrasRestaurante = this.restaurant.extras;
    extraProvider.all().subscribe(snapshot => {
      this.extras = snapshot;
      this.extrasMostrar = this.extras.map(item => ({ ...item }));
      this.includeChecked();
    });
    this.settingProvider.checkBillingPermission(mercadoPago.store_id);

  }
  submit() {
    try {
      this.validate();
      this.saveChecked();
      this.restaurant.extras = this.extrasRestaurante;
      this.storeProvider.update(this.restaurant);
      this.nav.pop();
    } catch (error) {
      this.alert(error);
    }
  }
  includeChecked() {
    if (this.extrasMostrar.length > this.extrasRestaurante.length) {
      for (let extra of this.extrasMostrar) {
        for (let extra2 of this.extrasRestaurante) {
          if (extra.name == extra2.name) {
            extra.checked = extra2.checked;
            extra.price = extra2.price;
          }
        }
      }
    } else {
      this.extrasMostrar = this.extrasRestaurante;
    }
  }
  saveChecked() {
    this.extrasRestaurante = [];
    for (let extra of this.extrasMostrar) {
      if (extra.checked) {
        if (!extra.price) {
          extra.price = 0;
        }
        this.extrasRestaurante.push(extra);
      }
    }
    this.createAlertSucess();
  }

  createAlertSucess() {
    this.alert("Su configuracion ha sido guardada!");
  }
  alert(msg) {
    Swal({
      type: 'info',
      title: 'Alerta',
      html: msg,
      showCancelButton: false,
      showConfirmButton: true
    });
  }

  numberOnly(event) {
    return new RegExp(/[0-9]/).test(event.key);
  }
  validate() {
    let extras = this.extrasMostrar.filter(e => e.checked && (e.price == 0 || !e.price));

    if (extras.length > 0)
      throw extras.pop().name.toUpperCase() + ' no tiene un precio válido. Porfavor ingrese un valor correcto.';
  }
  minus(pos) {
    this.extrasMostrar[pos].price--;

    if (isNaN(this.extrasMostrar[pos].price))
      this.extrasMostrar[pos].price = 0;

    if (!isNaN(this.extrasMostrar[pos].price) && this.extrasMostrar[pos].price < 0)
      this.extrasMostrar[pos].price = 0;
  }
  plus(pos) {
    this.extrasMostrar[pos].price++;

    if (isNaN(this.extrasMostrar[pos].price))
      this.extrasMostrar[pos].price = 0;
  }
  formatNumber(event, pos) {
    let regex = new RegExp(/[1-9][0-9]*/);
    let res = regex.exec(event.target.value);
    this.extrasMostrar[pos].price = Number(res && res[0] ? regex.exec(event.target.value)[0] : 0);
  }

  openMenu(){
    this.menu.open();
  }
}
