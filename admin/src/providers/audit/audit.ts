import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import firebase from 'firebase';
import { AngularFirestore } from 'angularfire2/firestore';
import { Store } from '../../models/store';
import { User } from '../../models/user';
import { GeneralProvider } from '../API/general/general';
/*
  Generated class for the BatchesProvider provider.

  See https://angular.io/guide/dependency-injection for more info on providers
  and Angular DI.
*/
@Injectable()
export class AuditProvider {

    constructor(public http: HttpClient, public afs: AngularFirestore, private generalProvider: GeneralProvider) {

    }


    saveRecord(prevStore: Store, newStore: Store, user: User) {
        const record = {
            storeName: newStore.name,
            storeId: newStore.id,
            userName: user.name,
            userId: user.id,
            userRole: user.userType,
            userEmail: user.email,
            type: 'Store',
            action: 'Update',
            source: 'Admin',
            prevStore: {
                daysSchedule: prevStore.daysSchedule ? prevStore.daysSchedule : null,
                closedDaysCalendar: prevStore.closedDaysCalendar ? prevStore.closedDaysCalendar : null,
                availability: prevStore.availability,
            },
            newStore: {
                daysSchedule: newStore.daysSchedule ? newStore.daysSchedule : null,
                closedDaysCalendar: newStore.closedDaysCalendar ? newStore.closedDaysCalendar : null,,
                availability: newStore.availability,
            },
            date: this.generalProvider.getCalculatedTime().format('YYYY-MM-DD HH:mm')
        }
        return this.afs.collection('audit').add(record);
    }

}
