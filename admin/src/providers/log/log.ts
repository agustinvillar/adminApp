import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { ErrorLog } from '../../models/errorlog';
import { AngularFirestore } from 'angularfire2/firestore';

/*
  Generated class for the LogProvider provider.

  See https://angular.io/guide/dependency-injection for more info on providers
  and Angular DI.
*/
@Injectable()
export class LogProvider {

  constructor(public http: HttpClient, public afs: AngularFirestore) {
  }
  addError(error) {
    this.afs.collection<ErrorLog>('errorLog').add(error);
  }
}
