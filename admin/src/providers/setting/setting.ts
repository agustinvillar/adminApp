import { Injectable } from '@angular/core';
import { AngularFirestore } from 'angularfire2/firestore';
import { adminstatus } from '../../models/adminstatus';
import { Events } from 'ionic-angular';
import { TypeOfUser } from '../../models/typeOfUser';
import { MOROSE_PENALTY } from "../constants";
import { Constants } from '../../models/constants';

/*
  Generated class for the SettingProvider provider.

  See https://angular.io/guide/dependency-injection for more info on providers
  and Angular DI.
*/


@Injectable()
export class SettingProvider {
  private testingEnvironment: boolean;
  private morosePenalty: number = MOROSE_PENALTY;
  private defaultStay:number;
  private takeAwayCancelTime:number;

  constructor(public afs: AngularFirestore, public events: Events) {
  }
  
  getConstantsOnce() {
    return this.afs.collection('settings').doc<Constants>('constants').valueChanges().take(1).subscribe(res => {
      if(res){
           this.defaultStay = res.defaultStay;
      if (res.morosePenalty) {
        this.morosePenalty = res.morosePenalty;
      }
      }
    });
  }

  getConstantMorosePenalty() {
    return this.morosePenalty;
  }

  getConstantDefaultStay(){
    return this.defaultStay;
  }

  setTestingEnvironment(val) {
    this.testingEnvironment = val;
  }
  getTestingEnvironment() {
    return this.testingEnvironment;
  }

  adminStatus() {
    this.adminStatus2().subscribe(doc => {
      let adminstatus = doc.statusAdminResto;
      this.events.publish('restostatus', adminstatus);
    })
  }

  adminStatus2() {
    return this.afs.collection('settings').doc<adminstatus>('PlatformStatus').valueChanges();
  }

  getUserTypes() {
    return this.afs.collection('settings').doc<TypeOfUser>('typesOfRestoUsers').valueChanges();
  }

}
