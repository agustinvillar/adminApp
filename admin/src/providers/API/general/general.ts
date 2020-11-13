import { API_URL } from './../../constants';
import { Injectable } from '@angular/core';
import moment from 'moment';
import { Events } from 'ionic-angular';
import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { JsonWebToken } from '../../../models/jwt';
import { Storage } from '@ionic/storage';
const applicationServerPublicKey = 'BP-LaBN4o-UdkLZ7WjzA_3bEwsux__ICO5Z-B9vL0WmFBOrwMTcbCgc3OqaWMNdZFWEcWA7HZJzXhbA-CHP49Kg';
const base64abc = [
	"A", "B", "C", "D", "E", "F", "G", "H", "I", "J", "K", "L", "M",
	"N", "O", "P", "Q", "R", "S", "T", "U", "V", "W", "X", "Y", "Z",
	"a", "b", "c", "d", "e", "f", "g", "h", "i", "j", "k", "l", "m",
	"n", "o", "p", "q", "r", "s", "t", "u", "v", "w", "x", "y", "z",
	"0", "1", "2", "3", "4", "5", "6", "7", "8", "9", "+", "/"
];
import { Observable } from 'rxjs';


@Injectable()
export class GeneralProvider {
  private dontShowServerDate = false;
  private serverTime: string;
  store: any;
  swRegistration = null;
  webpush = require('web-push');
  isSubscribed: boolean;
  vapidPublicKey: any;
  vapidPrivateKey: any;
  subscription: any;

  constructor(private http: HttpClient, public events: Events, private storage: Storage) {
    this.events.subscribe("StoreUpdated", (store) =>{
      this.store = store;
    })
  }

  setServerTime(time){
    this.serverTime = time;
  }

  getCalculatedTime() {
    return moment(this.serverTime, 'YYYY-MM-DD HH:mm:ss');
  }

  getServerTime() {
    const options = { headers: new HttpHeaders().append('Content-Type', 'application/json') };
    if (this.dontShowServerDate) {
      return new Promise<any>(resolve => { resolve(moment()) });
    } else {
      const url = API_URL + 'api/Utils/Date';
      return this.http.get(url, options).toPromise();
    }
  }

  getServerIncrementalAndDate(): Promise<any> {
    return this.getJsonWebToken().then(token => {
      const options = {
        headers: new HttpHeaders()
          .append("Content-Type", "application/json")
          .append("Authorization", token)
      };
      const url = API_URL + "api/Utils/CreateId";
      const body = {};
      return this.http.post(url, body, options).toPromise();
    });
  }
  getImage(qrUrl): Observable<Blob>{
    const url = "https://api.qrserver.com/v1/create-qr-code/?data=" + qrUrl + "&size=300x300";
    return this.http.get(url, {responseType: 'blob'})
  }
  
  getServerMoment(dateFormat = "DD-MM-YYYY HH:mm") {
    return this.getServerTime().then(time => {
      let now = moment(time, 'YYYY-MM-DD HH:mm');
      return moment(now.format(), moment.ISO_8601).format(dateFormat);
    });
  }

  getFinanceDataGraphics() {
    return this.getJsonWebToken().then( token =>{
    const url = API_URL + 'api/Payments/GetPaymentsToGraphicate'
    const options = {
      headers: new HttpHeaders().append('Content-Type','application/json' ).append('Authorization' , token),
      params: new HttpParams().append('storeid', this.store.id)
    };
    return this.http.get(url, options).toPromise();
  })
}
  getPaymentsList(counter){ 
    return this.getJsonWebToken().then( token =>{
      const url = API_URL  +  'api/Payments/ListOfPayments'
      const options = {
        headers: new HttpHeaders().append('Content-Type','application/json' ).append('Authorization' , token),
        params: new HttpParams()
        .append('count', counter)
        .append('storeId', this.store.id)
      }
      return this.http.get(url, options).toPromise();
    })
  }

  getJsonWebToken() {
    return new Promise<string>((resolve, reject) => {
      this.storage.ready().then(() => {
        this.storage.get('token').then(token => {

          if (!token)
            return this.events.publish('LogoutDotNet');

          const jwt = JSON.parse(token) as JsonWebToken;

          let isExpired = true;
          if (jwt && jwt.Expires)
            isExpired = moment(jwt.DateExpires).diff( this.getCalculatedTime(), 'seconds') <= 10

          if (isExpired) {
            const url = API_URL + 'api/Login/RefreshToken';
            const body = { "RefreshToken": jwt.RefreshToken, "AccessToken": jwt.AccessToken };
            const options = { headers: new HttpHeaders({ 'Content-Type': 'application/json' }) };
            this.http.post<JsonWebToken>(url, body, options).subscribe(response => {
              this.storage.set('token', JSON.stringify(response));
              return resolve(response.AccessToken);
            }, error => {
              return this.events.publish('LogoutDotNet');
            })
          } else {
            return resolve(jwt.AccessToken);
          }
        })
      });
    });
  }
  
  resetPassword(email, password) {
    const url = API_URL + "api/Login/ResetPasswordFirebaseUser";
    const options = {
      headers: new HttpHeaders().append("Content-Type", "application/json")
    };
    const body = { Email: email, NewPassword: password };
    return this.http.post(url, body, options).toPromise();
  }

  resetNewPassword(currentpassword, newpassword){
    return this.getJsonWebToken().then(token =>{
      const url = API_URL + "api/Login/ChangePassword";
      const options = {
        headers: new HttpHeaders().append("Content-Type", "application/json").append('Authorization', token)
      };
      const body = { CurrentPassword: currentpassword, NewPassword: newpassword };
      return this.http.post(url, body, options).toPromise();
    });
  }

  getServerIncremental(): Promise<any> {
    return this.getJsonWebToken().then(token => {
      const options = { headers: new HttpHeaders().append('Content-Type', 'application/json').append('Authorization', token) };
      const url = API_URL + 'api/Utils/Incremental';
      const body = {};
      return this.http.post(url, body, options).toPromise();
    });
  }

  initializePush(){
    let servicew;
    if('serviceWorker' in navigator && 'PushManager' in window){
      navigator.serviceWorker.register('service-worker.js').then(swReg =>{
        if(swReg.installing){
          servicew = swReg.installing;
        }
        else if(swReg.waiting){
          servicew = swReg.waiting;
        }
        else if(swReg.active){
          servicew = swReg.active
        }
        this.swRegistration = swReg;
        if(servicew){
          if(servicew.state == 'activated'){
            this.initializeUI();
          }
          servicew.addEventListener('statechange', e=>{
            if(e.target.state == 'activated'){
              this.initializeUI();
            }
          })
        }
      }).catch(err =>{
        console.error('Service Worker Error', err);
      });
    }
    else{
      console.warn('Push Messaging is not supported');
    }
  }

  initializeUI(){
    this.swRegistration.pushManager.getSubscription().then(subscription=>{
      this.isSubscribed = !(subscription === null);
      if(this.isSubscribed){
        console.log('User IS Subscribed');
      }
      else{
        console.log('User IS NOT Subscribed');
        this.subscribeUser();
      }
    })
  }

  subscribeUser(){
    const applicationServerKey = this.urlB64ToUint8Array(applicationServerPublicKey);
    this.swRegistration.pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey: applicationServerKey
    }).then(subscription =>{
     this.subscription = JSON.stringify(subscription);
     console.log(this.subscription);
      this.isSubscribed = true;
      if(this.isSubscribed){
        this.sendWebPush('estas suscripto', this.subscription);
      }
    }).catch(err =>{
      console.log('Failed to subscribe the user: ', err);
    })
  }

  sendWebPush(payload, subscription){
    var sub = JSON.parse(subscription);
    let vapid = this.webpush.generateVAPIDKeys();
    const pushSubscription = {
      endpoint: sub['endpoint'],
      keys: {
        p256dh: sub['keys'].p256dh,
        auth: sub['keys'].auth
      }
    };

    const options = {
      gcmAPIKey: 'AAAAI3nr1Pk:APA91bHgmS_QBpfXbkVSR2IlJDc8T6nilKWfgWFLO-dnnuwk_bBd-SFMIN9SH-BeCPJWc61OqHqtrwbr7uD7fuBjjaaJlqXOz11D4tuO6MYNdOeYoGRBli4v3aNoIe93ETwDnhTTKStV',
      vapidDetails: {
        subject: 'mailto:jbauzan@menoo.com.uy',
        publicKey: vapid.publicKey,
        privateKey: vapid.privateKey
      }
    };
    this.webpush.sendNotification(
      pushSubscription,
      payload,
      options
    );
  }



  urlB64ToUint8Array(base64String) {
    const padding = '='.repeat((4 - base64String.length % 4) % 4);
    const base64 = (base64String + padding)
      .replace(/\-/g, '+')
      .replace(/_/g, '/');
  
    const rawData = window.atob(base64);
    const outputArray = new Uint8Array(rawData.length);
  
    for (let i = 0; i < rawData.length; ++i) {
      outputArray[i] = rawData.charCodeAt(i);
    }
    return outputArray;
  }
}


