import { GeneralProvider } from './../API/general/general';
import { Injectable } from '@angular/core';
import { AngularFirestore } from "angularfire2/firestore";
import { ErrorLog } from '../../models/errorLog';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { API_URL } from '../constants';

@Injectable()
export class LogProvider {

  constructor(
    public afs: AngularFirestore, private http : HttpClient, private generalProvider : GeneralProvider
  ) {}

  logAdminError(page: string, functionCode: string, e: any) {
    const error: ErrorLog = {
      error: JSON.stringify(e),
      page: page,
      function: functionCode,
      module: "adminApp"
    }
    this.addError(error);
    this.logErrors(error);
    this.sendErrorViaEmail(error);
  }

  // get all categories
  async addError(error) {
    error.datetime = await this.generalProvider.getServerMoment('YYYY-MM-DD HH:mm');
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
          "To": ["soporte@menoo.com.uy", "avillar@menoo.com.uy"],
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
