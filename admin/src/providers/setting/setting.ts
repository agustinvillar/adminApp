import { API_URL } from './../../app/app.module';
import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { AngularFirestore } from 'angularfire2/firestore';
import { adminstatus } from '../../models/adminstatus';
import { Events } from 'ionic-angular';
import { TypeOfUser } from '../../models/typeOfUser';

/*
  Generated class for the SettingProvider provider.

  See https://angular.io/guide/dependency-injection for more info on providers
  and Angular DI.
*/


@Injectable()
export class SettingProvider {
  private testingEnvironment: boolean;

  constructor(public http: HttpClient, public afs: AngularFirestore, public events: Events) {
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
