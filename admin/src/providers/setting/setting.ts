import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { AngularFirestore } from 'angularfire2/firestore';
import { adminstatus } from '../../models/adminstatus';
import { api } from '../../app/app.module';
import { Events } from 'ionic-angular';
import { TypeOfUser } from '../../models/typeOfUser';
import { City } from '../../models/city';
import firebase from 'firebase';

/*
  Generated class for the SettingProvider provider.

  See https://angular.io/guide/dependency-injection for more info on providers
  and Angular DI.
*/

export enum BillingAutorization {
  CHECKING = 0,
  NOT_CONNECTION = 1,
  AUTORIZATION_OK = 2,
  AUTORIZATION_DENIED = 3

}


@Injectable()
export class SettingProvider {
  private testingEnvironment: boolean;

  constructor(public http: HttpClient, public afs: AngularFirestore, public events: Events) {
  }
  checkBillingPermission(restaurant) {
    this.restoGavePermissions(restaurant).then(status => {
      this.events.publish('mercadopago', status);
    });
  }

  restoGavePermissions(restaurant): Promise<BillingAutorization> {
    return new Promise<BillingAutorization>(resolve => {
      this.http.get(api.url + 'api/MercadoPago/GetTokens', { params: { resto_id: restaurant } }).subscribe((res) => {
        return resolve(BillingAutorization.AUTORIZATION_OK);
      }, async error => {
        //500, token was not created
        if (error.status != 400)
          return resolve(BillingAutorization.NOT_CONNECTION);
        // status != 400 is connection problems
        else
          return resolve(BillingAutorization.AUTORIZATION_DENIED);
      });
    });
  }

  setTestingEnvironment(val){
    this.testingEnvironment = val;
  }
  getTestingEnvironment(){
    return this.testingEnvironment;
  }

  adminStatus(){
    this.adminStatus2().subscribe(doc =>{
      let adminstatus = doc.statusAdminResto;
      this.events.publish('restostatus', adminstatus);
    })
  }
  
  adminStatus2(){
    return this.afs.collection('settings').doc<adminstatus>('PlatformStatus').valueChanges();
  }
  getNeighborhood(city){
    let cities = [];
    let cit;
    const db = firebase.firestore();
    const collection = db.collection('cities');
    let query = collection.where('name', '==', city);
    return new Promise((resolve, reject) =>{
      query.get().then(snapshot =>{
        snapshot.forEach(doc =>{
          cit = doc.data();
          cit.id = doc.id;
          cities.push(cit);
        });
        resolve(cities);
      });
    });
  }
  getUserTypes(){
    return this.afs.collection('settings').doc<TypeOfUser>('typesOfRestoUsers').valueChanges();
  }
}
