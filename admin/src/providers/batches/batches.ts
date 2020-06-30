import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import firebase from 'firebase';
import { AngularFirestore } from 'angularfire2/firestore';
import { CategoryProvider } from '../category/category';

/*
  Generated class for the BatchesProvider provider.

  See https://angular.io/guide/dependency-injection for more info on providers
  and Angular DI.
*/
@Injectable()
export class BatchesProvider {

  constructor(public http: HttpClient, public afs: AngularFirestore, public categoryProvider: CategoryProvider) {

  }

}
