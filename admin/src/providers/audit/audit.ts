import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import firebase from 'firebase';
import { AngularFirestore } from 'angularfire2/firestore';
import { Store } from '../../models/store';
import { User } from '../../models/user';
import { GeneralProvider } from '../API/general/general';
import { Category } from '../../models/category';
import * as Enums from '../../app/enums';
/*
  Generated class for the BatchesProvider provider.

  See https://angular.io/guide/dependency-injection for more info on providers
  and Angular DI.
*/
@Injectable()
export class AuditProvider {

    constructor(public http: HttpClient, public afs: AngularFirestore, private generalProvider: GeneralProvider) {

    }

    saveItemRecord(store: Store, prevItem: any, newItem: any, user: User, action: Enums.AuditActions, type: Enums.AuditType, originCategory?: any, destinyCategory?: any) {
        const record = {
            storeName: store.name,
            storeId: store.id,
            userName: user.name,
            userId: user.id,
            userRole: user.userType,
            userEmail: user.email,
            type: type,
            action: action,
            source: 'Admin',
            prevItem: prevItem,
            newItem: newItem,
            originCategory: originCategory ? originCategory : false,
            destinyCategory: destinyCategory ? destinyCategory : false,
            date: this.generalProvider.getCalculatedTime().format('YYYY-MM-DD HH:mm')
        }
        return this.afs.collection('audit').add(record);
    }

    saveCategoryRecord(store: Store, prevCategory: any, newCategory: any, user: User, action: Enums.AuditActions, type: Enums.AuditType) {
        const record = {
            storeName: store.name,
            storeId: store.id,
            userName: user.name,
            userId: user.id,
            userRole: user.userType,
            userEmail: user.email,
            type: type,
            action: action,
            source: 'Admin',
            prevCategory: prevCategory,
            newCategory: newCategory,
            date: this.generalProvider.getCalculatedTime().format('YYYY-MM-DD HH:mm')
        }
        return this.afs.collection('audit').add(record);
    }

    saveStoreRecord(prevStore: Store, newStore: Store, user: User) {
        const record = {
            storeName: newStore.name,
            storeId: newStore.id,
            userName: user.name,
            userId: user.id,
            userRole: user.userType,
            userEmail: user.email,
            type: Enums.AuditType.STORE,
            action: Enums.AuditActions.UPDATE,
            source: 'Admin',
            prevStore: {
                daysSchedule: prevStore.daysSchedule ? prevStore.daysSchedule : null,
                closedDaysCalendar: prevStore.closedDaysCalendar ? prevStore.closedDaysCalendar : null,
                availability: prevStore.availability,
            },
            newStore: {
                daysSchedule: newStore.daysSchedule ? newStore.daysSchedule : null,
                closedDaysCalendar: newStore.closedDaysCalendar ? newStore.closedDaysCalendar : null,
                availability: newStore.availability,
            },
            date: this.generalProvider.getCalculatedTime().format('YYYY-MM-DD HH:mm')
        }
        return this.afs.collection('audit').add(record);
    }

}
