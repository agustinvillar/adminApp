import { SettingProvider } from '../../providers/setting/setting';
import { Component } from '@angular/core';
import { NavController, MenuController, Events } from 'ionic-angular';
import { ExtraProvider } from "../../providers/extra/extra";
import { StoreProvider } from "../../providers/store/store";
import { Extra } from "../../models/extra";
import { Store } from "../../models/store";
import { mercadoPago } from '../../app/app.module';
import Swal from 'sweetalert2';
import { UserProvider } from '../../providers/user/user';
import { LogProvider } from '../../providers/log/log';
import { GeneralProvider } from '../../providers/API/general/general';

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
  storeExtras: Array<Extra>;
  customExtras: Array<Extra>;
  restaurant: Store;
  extrasMostrar: Array<Extra>;
  isChecked: boolean = false;
  pinMenu: boolean;

  constructor(public nav: NavController, public extraProvider: ExtraProvider,
    public storeProvider: StoreProvider, public settingProvider: SettingProvider,
    public menu: MenuController, public events: Events, public userProvider:UserProvider,
    public logProvider: LogProvider, public generalProvider: GeneralProvider) {
    this.pinMenu = this.userProvider.getPinUnPin();
    this.events.subscribe("pinUnPin", value => {
      this.pinMenu = value;
    });

    this.restaurant = this.storeProvider.getCurrent();
    this.extras = [];
    this.extrasMostrar = [];
    this.storeExtras = [];
    this.customExtras = [];
    if (this.restaurant.extras !== undefined) {
      this.restaurant.extras.forEach((extra) => (
        extra.custom === true ? this.customExtras : this.storeExtras).push(extra)
      );
    }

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
      this.restaurant.extras = this.storeExtras;
      this.storeProvider.updateExtras(this.restaurant);
    } catch (error) {
      this.generalProvider.getServerIncremental().then(time =>{
        this.logProvider.addError({
          error: error,
          date: time,
          userId:this.userProvider.getCurrentUser().id,
          page:"ExtraPage",
          function:"submit L67",
          module:"adminApp"
        }).then(a =>{
          this.generalProvider.logErrors().then(res =>{
            if(res){
              return true;
            }
            else{
              return false;
            }
          });
          this.generalProvider.sendErrorViaEmail().then(res =>{
            if(res){
              return true;
            }
            else{
              return false;
            }
          });
        });
      });
      this.alert(error);
    }
  }
  includeChecked() {
    if (this.extrasMostrar.length > this.storeExtras.length) {
      for (let extra of this.extrasMostrar) {
        for (let extra2 of this.storeExtras) {
          if (extra.name == extra2.name) {
            extra.checked = extra2.checked;
            extra.price = extra2.price;
          }
        }
      }
    } else {
      this.extrasMostrar = this.storeExtras;
    }
  }
  saveChecked() {
    let extras = [];
    for (let extra of this.extrasMostrar) {
      if (extra.checked) { extras.push(extra); }
    }
    this.storeExtras = [...extras, ...this.customExtras];
    this.createAlertSucess();
  }

  createAlertSucess() {
    this.alert("Su configuracion ha sido guardada!");
  }
  alert(msg) {
    Swal({
      type: 'info',
      title: 'Alerta',
      html: msg + '<br><br><div class="swalButtonContainer"><button id="btnGiveOptionsAccept" type="button" role="button"" class="customSwalBtnRed">' + 'Aceptar' + '</button>',
      showCancelButton: false,
      showConfirmButton: false
    });
    let btn = document.getElementById("btnGiveOptionsAccept");
    btn.addEventListener("click", (e: Event) => {
      Swal.close();
    });
  }

  numberOnly(event) {
    return new RegExp(/[0-9]/).test(event.key);
  }
  validate() {
    let invalidNames = this.customExtras.filter(e => !this.validateName(e.name));
    if (invalidNames.length > 0)
      throw 'Por favor ingrese un nombre de extra correcto.';

    let allExtras = [...this.extrasMostrar.filter(e => { return e.checked }), ...this.customExtras];
    let invalidPrices = allExtras.filter(e => !this.validatePrice(e.price));
    if (invalidPrices.length > 0)
      throw invalidPrices.pop().name.toUpperCase() + ' no tiene un precio válido. Por favor ingrese un valor correcto.';
  }
  validateName(name: string) {
    if (name === undefined) { return false }
    name = name.trim();
    let pattern: RegExp = /^[a-zA-Z0-9 ]+$/;
    return pattern.test(name)
  }
  validatePrice(price: number) {
    return (price !== undefined && price > 0);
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

  // add item variation
  addOption() {
    this.customExtras.push({
      custom: true,
      checked: true,
      name: undefined,
      price: undefined
    });
  }

  // remove variation from list
  removeOption(index) {
    this.customExtras.splice(index, 1);
  }

  openMenu() {
    this.menu.open();
  }

}
