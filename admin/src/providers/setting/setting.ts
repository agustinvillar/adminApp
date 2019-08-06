import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { AngularFirestore } from 'angularfire2/firestore';
import { adminstatus } from '../../models/adminstatus';
import { Events } from 'ionic-angular';

/*
  Generated class for the SettingProvider provider.

  See https://angular.io/guide/dependency-injection for more info on providers
  and Angular DI.
*/
@Injectable()
export class SettingProvider {

  constructor(public http: HttpClient, public afs: AngularFirestore, public events: Events) {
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
}
