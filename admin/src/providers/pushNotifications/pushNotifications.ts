import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { AngularFirestore } from 'angularfire2/firestore';
import { Push } from '../../models/push';

/*
  Generated class for the SettingProvider provider.

  See https://angular.io/guide/dependency-injection for more info on providers
  and Angular DI.
*/


@Injectable()
export class PushNotificationProvider {
  constructor(public http: HttpClient, public afs: AngularFirestore) {
  }

  sendPush(title, content, userId){
    return this.afs.collection<Push>('pushNotifications').add({
        title:title,
        content:content,
        userId:userId
    });
  }

}
