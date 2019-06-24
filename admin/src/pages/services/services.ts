import { Component } from '@angular/core';
import { NavController, NavParams, AlertController, Nav, Events, ToastController } from 'ionic-angular';
import { Services } from '../../models/services';
import { Store } from '../../models/store';
import { StoreProvider } from '../../providers/store/store';
import { ServicesProvider } from '../../providers/services/services';

/**
 * Generated class for the ServicesPage page.
 *
 * See https://ionicframework.com/docs/components/#navigation for more info on
 * Ionic pages and navigation.
 */
@Component({
  selector: 'page-services',
  templateUrl: 'services.html',
})
export class ServicesPage {

  services: Array<Services>;
  servicesRestaurante: Array<Services>;
  restaurant: Store;
  servicesMostrar: Array<Services>;
  notificationChange: boolean;
  isChecked: boolean = false;


  constructor(public nav: NavController, public navParams: NavParams, public storeProvider: StoreProvider, 
              public servicesProvider: ServicesProvider, public alertCtrl: AlertController, public events:Events,
              public toastCtrl: ToastController) {
    this.restaurant = this.storeProvider.getCurrent();
    this.services = [];
    this.servicesMostrar = [];
    this.servicesRestaurante = [];
    this.servicesRestaurante = this.restaurant.services;
    servicesProvider.all().subscribe(snapshot =>{
      this.services = snapshot;
      this.servicesMostrar = this.services.map(item =>({...item}));
      this.includeChecked();
    });
  }

  submit(){
    this.saveChecked();
    this.storeProvider.update(this.restaurant);
    if(this.notificationChange != this.restaurant.allowNotifications){
      this.events.publish('notiAllowChange');
    }
    let toast = this.toastCtrl.create({
      message: 'Cambios Guardados!',
      duration: 3000,
      position: 'middle'
    });
    toast.present();
  }
  saveChecked(){
    this.servicesRestaurante = [];
      for(let services of this.servicesMostrar){
            if(services.checked){
               this.servicesRestaurante.push(services);
              }
      }
      this.createAlertSucess();
    }
  includeChecked(){
    if(this.servicesMostrar.length > this.servicesMostrar.length){
      for(let extra of this.servicesMostrar){
          for(let extra2 of this.servicesRestaurante){
              if(extra.name == extra2.name){
                extra.checked = extra2.checked;
              }
          }
      }
    }else{
      this.servicesMostrar = this.servicesRestaurante;
    }
  }
  createAlertSucess(){
    let alert = this.alertCtrl.create({
      message: "Su configuracion ha sido guardada!",
      buttons: ['OK']
    });
    alert.present();
  }
}
