import { Injectable } from '@angular/core';
import moment from 'moment';
import { Events } from 'ionic-angular';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { SettingProvider } from '../../setting/setting';
import { api } from '../../../app/app.module';
/*
  Generated class for the ChatProvider provider.

  See https://angular.io/guide/dependency-injection for more info on providers
  and Angular DI.
*/
@Injectable()
export class GeneralProvider {
  private testingEnvironment;
  private dontShowServerDate = false;


  constructor(private http: HttpClient, public events: Events, public settingsProvider: SettingProvider) {
    this.testingEnvironment = this.settingsProvider.getTestingEnvironment();
  }

  getServerIncremental() {
    return new Promise<any>((resolve, reject) => {
      if (this.testingEnvironment && this.dontShowServerDate) {
        resolve(Date.now);
      } else {
        this.http.post(api.url + '/api/Utils/Incremental', '').subscribe(time => {
          resolve(time);
        }, error => {
          reject(error);
        });
      }
    });
  }

  getServerTime() {
    if (this.testingEnvironment && this.dontShowServerDate) {
      return new Promise<any>((resolve, reject) => {
        resolve(moment())
      });
    } else {
      const url = api.url + '/api/Utils/Date';
      const options = {
        headers: new HttpHeaders({ 'Content-Type': 'application/json' })
      };
      return this.http.get(url, options).toPromise();
    }
  }
}


