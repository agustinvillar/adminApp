import { Injectable } from '@angular/core';
import moment from 'moment';
import firebase from 'firebase';
import { Events } from 'ionic-angular';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { SettingProvider } from '../../setting/setting';
/*
  Generated class for the ChatProvider provider.

  See https://angular.io/guide/dependency-injection for more info on providers
  and Angular DI.
*/
@Injectable()
export class GeneralProvider {
  private testingEnvironment;
  private dontShowServerDate = false;


  constructor(private http: HttpClient, public events: Events, public settingsProvider:SettingProvider) {
    this.testingEnvironment= this.settingsProvider.getTestingEnvironment();
  }

  getServerIncremental() {
    return new Promise<any>((resolve, reject) => {
      if(this.testingEnvironment && this.dontShowServerDate){
        resolve(Date.now);
      }else{
      this.http.post('http://menooapi.us-east-1.elasticbeanstalk.com/api/Utils/Incremental', '').subscribe(time => {
        resolve(time);
      }, error => {
        reject(error);
      });
    }
    });
}

  getServerTime() {
    if(this.testingEnvironment && this.dontShowServerDate ){
      return new Promise<any>((resolve, reject) => {
        resolve(moment())
      });
    }else{
      const url = 'http://menooapi.us-east-1.elasticbeanstalk.com/api/Utils/Date';
      const options = {
          headers: new HttpHeaders({ 'Content-Type': 'application/json' })
      };
      return this.http.get(url, options).toPromise();
    }
  }
}


