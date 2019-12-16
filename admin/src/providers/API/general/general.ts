import { API } from './../../../app/app.module';
import { Injectable } from '@angular/core';
import moment from 'moment';
import { Events } from 'ionic-angular';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { SettingProvider } from '../../setting/setting';
import { LogProvider } from '../../log/log';
/*
  Generated class for the ChatProvider provider.

  See https://angular.io/guide/dependency-injection for more info on providers
  and Angular DI.
*/
@Injectable()
export class GeneralProvider {
  private testingEnvironment;
  private dontShowServerDate = false;
  private error: any;


  constructor(private http: HttpClient, public events: Events, public settingsProvider: SettingProvider,
    public logProvider: LogProvider) {
    this.testingEnvironment = this.settingsProvider.getTestingEnvironment();
  }

  getServerIncremental() {
    return new Promise<any>((resolve, reject) => {
      if (this.testingEnvironment && this.dontShowServerDate) {
        resolve(Date.now);
      } else {
        this.http.post('https://francisgerman.club/api/Utils/Incremental', '').subscribe(time => {
          resolve(time);
        }, error => {
          reject(error);
        });
      }
    });
  }

  sendErrorViaEmail(error){
    if(this.testingEnvironment ==  false){
      const body = {
          "To" : ["soporte@menoo.com.uy"],
          "CC" : [],
          "CCO" : [],
          "Title" : `Error en Pagina ${error.module}`,
          "Body" : `<h1>Ocurrio un error: </h1><br><p>Error en: ${error.page}</p> <br> <p>Funcion: ${error.function}</p> <br> <p>Detalle: ${error.error}</p><br><p>Usuario: ${error.userId}</p>`,
          "IsHtml" : true,
          "DisplayName" : "MenooError"
      }
      const options = {
        headers: new HttpHeaders({ 'Content-Type': 'application/json' })
      };
      return this.http.post('https://francisgerman.club/api/Messaging/Email', body, options).toPromise();
    }
    else{
      return;
    }
  }
  logErrors(error) {
    let err = [];
    err.push(error);
      const body = {
        Errores: err
      }
      const options = {
        headers: new HttpHeaders({ 'Content-Type': 'application/json' })
      };
      return this.http.post('https://francisgerman.club/api/Utils/ErrorLog', body, options).toPromise();
    }

  getServerTime() {
    if (this.testingEnvironment && this.dontShowServerDate) {
      return new Promise<any>((resolve, reject) => {
        resolve(moment())
      });
    } else {
      const url = API.Url + '/api/Utils/Date';
      const options = {
        headers: new HttpHeaders({ 'Content-Type': 'application/json' })
      };
      return this.http.get(url, options).toPromise();
    }
  }
}


