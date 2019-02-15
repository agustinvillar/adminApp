import { Component } from '@angular/core';
import { AlertController,NavController, NavParams } from 'ionic-angular';
import { ExtraProvider } from "../../providers/extra/extra";
import { StoreProvider } from "../../providers/store/store";
import { Extra } from "../../models/extra";
import { Store } from "../../models/store";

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

  constructor(public nav: NavController, public navParams: NavParams,
            public extraProvider: ExtraProvider, public alertCtrl: AlertController,public storeProvider: StoreProvider) {
              this.restaurant = this.storeProvider.getCurrent();
              this.extras = [];
              this.extrasMostrar = [];
              this.extrasRestaurante = [];
              this.extrasRestaurante = this.restaurant.extras;
              extraProvider.all().subscribe(snapshot => {
                this.extras= snapshot;
                this.extrasMostrar = this.extras.map(item=>({...item}));
                this.includeChecked();
              });

  }



  // extraChecked(extra: Extra){
  //   if(extra.checked){
  //     this.extrasRestaurante.push(extra);
  //   }else{
  //     this.extrasRestaurante.splice();
  //   }
  // }

  submit(){
    this.saveChecked();
    this.restaurant.extras = this.extrasRestaurante;
    this.storeProvider.update(this.restaurant);
    this.nav.pop();
  }
  includeChecked(){
    if(this.extrasMostrar.length > this.extrasRestaurante.length){
      for(let extra of this.extrasMostrar){
          for(let extra2 of this.extrasRestaurante){
              if(extra.name == extra2.name){
                extra.checked = extra2.checked;
                extra.price = extra2.price;
              }
          }
      }
    }else{
      this.extrasMostrar = this.extrasRestaurante;
    }
  }
  saveChecked(){
    this.extrasRestaurante = [];
      for(let extra of this.extrasMostrar){
            if(extra.checked){
              if(!extra.price){
                extra.price = 0;
              }
               this.extrasRestaurante.push(extra);
              }
      }
      this.createAlertSucess();
    }

 createAlertSucess(){
   let alert = this.alertCtrl.create({
     message: "Su configuracion ha sido guardada!",
     buttons: ['OK']
   });
   alert.present();
 }




}
