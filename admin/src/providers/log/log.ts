import { GeneralProvider } from './../API/general/general';
import { Injectable } from '@angular/core';
import { AngularFirestore } from "angularfire2/firestore";
import { ErrorLog } from '../../models/ErrorLog';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { API_URL } from '../constants';

/*
  Generated class for the CategoryProvider provider.

  See https://angular.io/guide/dependency-injection for more info on providers
  and Angular DI.
*/
@Injectable()
export class LogProvider {


  constructor(public afs: AngularFirestore, private http : HttpClient, private generalProvider : GeneralProvider) {
  }

  // get all categories
  addError(error) {
   return this.afs.collection<ErrorLog>('errorLog').add(error);
  }

  logErrors(error: ErrorLog) {
    this.generalProvider.getJsonWebToken().then(token => {
      const body = error;
      const options = { headers: new HttpHeaders().append('Content-Type', 'application/json').append('Authorization', token) };
      this.http.post(API_URL + 'api/Utils/ErrorLog', body, options).toPromise();
    });
  }

  sendErrorViaEmail(error : ErrorLog) {
    this.generalProvider.getJsonWebToken().then(token => {
        const body = {
          "To": ["soporte@menoo.com.uy"],
          "CC": [],
          "CCO": [],
          "Title": `Error en Pagina ${error.module}`,
          "Body": `<h1>Ocurrio un error: </h1><br><p>Error en: ${error.page}</p> <br> <p>Funcion: ${error.function}</p> <br> <p>Detalle: ${error.error}</p><br><p>Usuario: ${error.userId}</p>`,
          "IsHtml": true,
          "DisplayName": "MenooError"
        }
        const options = { headers: new HttpHeaders().append('Content-Type', 'application/json').append('Authorization', token) };
        this.http.post(API_URL + 'api/Messaging/Email', body, options).toPromise();
    });
  }
}
