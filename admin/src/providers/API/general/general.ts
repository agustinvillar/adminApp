import { Injectable } from '@angular/core';
import moment from 'moment';
import firebase from 'firebase';
import { Events } from 'ionic-angular';
import { HttpClient, HttpHeaders } from '@angular/common/http';
/*
  Generated class for the ChatProvider provider.

  See https://angular.io/guide/dependency-injection for more info on providers
  and Angular DI.
*/
@Injectable()
export class GeneralProvider {


  constructor(private http: HttpClient, public events: Events) {

  }
  
  getServerIncremental() {
    return new Promise<any>((resolve, reject) => {
      this.http.post('http://menooapi.us-east-1.elasticbeanstalk.com/api/Utils/Incremental', '').subscribe(time => {
        resolve(time);
      }, error => {
        reject(error);
      });
    });
  }
  getServerTime() {
    const url = 'http://menooapi.us-east-1.elasticbeanstalk.com/api/Utils/Date';
    const options = {
        headers: new HttpHeaders({ 'Content-Type': 'application/json' })
    };
    return this.http.get(url, options).toPromise();
  }
}


