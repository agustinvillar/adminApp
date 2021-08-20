import { Injectable } from '@angular/core';
import firebase from 'firebase';
import { AngularFirestore } from 'angularfire2/firestore';
import { BehaviorSubject, Subscription } from 'rxjs';
import { CashRegister } from '../../models/cashRegister';
import { GeneralProvider } from '../API/general/general';
import { Events } from 'ionic-angular';
import moment from 'moment';
import { CashMovement } from '../../models/cashMovement';
import { MovementType, userType } from '../../app/enums';
import { AdminPayment } from '../../models/adminPayment';
import { Store } from '../../models/store';
import { CashRegisterGlobal } from '../../models/cashRegisterGlobal';

/*
  Generated class for the BatchesProvider provider.

  See https://angular.io/guide/dependency-injection for more info on providers
  and Angular DI.
*/
@Injectable()
export class CashRegisterProvider {
    currentCashRegister: CashRegister
    allCurrentCashRegister: Array<CashRegister>;
    public cashSubject: BehaviorSubject<CashRegister> = new BehaviorSubject(null);
    public allCashSubject: BehaviorSubject<Array<CashRegister>> = new BehaviorSubject([]);
    initiated: boolean = false;
    storeId: string;
    userId: string;
    userName: string;
    subscriptions: Array<Subscription>;

    constructor(public afs: AngularFirestore, private generalProvider: GeneralProvider,
        private events: Events) {

    }

    getInitiated() {
        return this.initiated;
    }

    getCurrentCashRegister() {
        return this.currentCashRegister;
    }

    async init(storeId, user) {
        if (user.userType == userType.admin || user.userType == userType.cahseer) {
            this.storeId = storeId;
            this.userId = user.id;
            this.userName = user.name;
            let time = await this.getTimeData();
            if (user.userType == userType.admin) {
                let store = await this.getStoreById(storeId);
                if (store.currentCashRegister) this.adminCashSubscription(time, store.currentCashRegister.id);
            }
            if (user.userType == userType.cahseer) this.casheerListen(time.year, time.month, true);
        }
    }

    adminCashSubscription(time, globalCashRef) {
        this.adminListen(globalCashRef);
        this.casheerListen(time.year, time.month)
    }

    async getTimeData() {
        let servertime = await this.generalProvider.getServerTime();
        let time = moment(servertime);
        let year = time.year();
        let month = time.month();
        return { year: year, month: month };
    }

    getStoreById(id) {
        let store;
        const db = firebase.firestore();
        const collection = db.doc('stores/' + id);

        return new Promise<Store>((resolve, reject) => {
            collection.get().then(doc => {
                store = doc.data() as Store;
                store.id = doc.id;
                resolve(store);
            });
        });
    }

    unsubscribeArray() {
        for (let sub of this.subscriptions) sub.unsubscribe();
    }

    casheerListen(year, month, event?) {
        this.afs.collection<CashRegister>('cashRegister/' + this.storeId + '/cashRegister/', ref => ref.where('year', '==', year).where('month', '==', month).where('closed', '==', false).where('casheer.id', '==', this.userId)).snapshotChanges().map(actions => {
            return actions.map(a => {
                const data = a.payload.doc.data() as CashRegister;
                const id = a.payload.doc.id;
                return { id, ...data };
            });
        }).subscribe(res => {
            if (event && !this.initiated && (!res || !res[0])) {
                this.events.publish('NoCashRegister');
            }
            this.initiated = true;
            this.currentCashRegister = res[0];
            this.cashSubject.next(res[0]);
        })
    }

    adminListen(cashId) {
        this.getGlobalCashRegisters(cashId).subscribe(res => {
            this.allCurrentCashRegister = res;
            this.allCashSubject.next(res);
        })
    }


    async createCashRegister(user, globalCashId) {
        let servtime = await this.generalProvider.getServerTime();
        let time = moment(servtime);
        let cashRegister = {
            openedAt: moment(servtime).format('YYYY-MM-DD HH:mm'),
            closed: false,
            year: time.year(),
            month: time.month(),
            day: time.date(),
            casheer: user,
            globalRegisterRef: globalCashId,
        }
        return cashRegister;
    }

    transactionOpenCashRegisterGlobal(user) {
        let cashRegisterRef;
        return firebase.firestore().runTransaction(async t => {
            const storeRef = this.afs.doc('stores/' + this.storeId).ref;
            const data = await storeRef.get();
            const store = data.data();
            if (store.currentCashRegister) throw { systemError: true, msg: 'ya existe' }
            cashRegisterRef = this.afs.collection<CashRegister>('cashRegisterGlobal/' + this.storeId + '/cashRegister/').ref.doc();
            let servtime = await this.generalProvider.getServerTime();
            let time = moment(servtime);
            let cashRegister = {
                id: cashRegisterRef.id,
                openingUser: user,
                closed: false,
                openedAt: moment(servtime).format('YYYY-MM-DD HH:mm'),
                year: time.year(),
                month: time.month(),
                day: time.date(),
            };
            return t.update(storeRef, {
                currentCashRegister: cashRegister,
            });
        }).then(async res => {
            let time = await this.getTimeData();
            this.adminCashSubscription(time, cashRegisterRef.id);
        });
    }

    transactionCloseCashRegisterGlobal(user) {
        return firebase.firestore().runTransaction(async t => {
            const storeRef = this.afs.doc('stores/' + this.storeId).ref;
            const data = await storeRef.get();
            const store = data.data();
            if (!store.currentCashRegister) throw { systemError: true, msg: 'no existe' }
            store.currentCashRegister.closingUser = user;
            store.currentCashRegister.closedAt = this.generalProvider.getCalculatedTime().format('YYYY-MM-DD HH:mm');
            const cashRegisterRef = this.afs.doc<CashRegister>('cashRegisterGlobal/' + this.storeId + '/cashRegister/' + store.currentCashRegister.id).ref;
            await t.set(cashRegisterRef, store.currentCashRegister)
            return t.update(storeRef, {
                currentCashRegister: null,
            });
        }).then(res => {
            this.unsubscribeArray();
        })
    }


    transactionOpenCashRegister(cashRegister: CashRegister, total) {
        return firebase.firestore().runTransaction(async t => {
            const cashRegisterRef = this.afs.collection<CashRegister>('cashRegister/' + this.storeId + '/cashRegister/').ref.doc();
            cashRegister.id = cashRegisterRef.id;
            const cashMovementRef = this.afs.collection<CashMovement>('cashMovement/' + this.storeId + '/cashMovement/').ref.doc();
            let cashMovement = {
                amount: Number(total),
                movementType: MovementType.DEPOSIT,
                cashRegisterId: cashRegister.id,
                userId: cashRegister.casheer.id,
                date: cashRegister.openedAt,
                globalRegisterRef: cashRegister.globalRegisterRef,
                casheerName: cashRegister.casheer.name,
                description: 'Apertura de caja',
            }
            await t.set(cashRegisterRef, cashRegister);
            return t.set(cashMovementRef, cashMovement);
        });
    }


    transactionCloseCashRegister(cashRegister: CashRegister) {
        return firebase.firestore().runTransaction(async t => {
            let servtime = await this.generalProvider.getServerTime();
            let time = moment(servtime);
            const cashRegisterRef = this.afs.doc<CashRegister>('cashRegister/' + this.storeId + '/cashRegister/' + cashRegister.id).ref;
            return t.update(cashRegisterRef, {
                closed: true,
                closedAt: moment(servtime).format('YYYY-MM-DD HH:mm'),
            })
        });
    }

    isClosingCashRegister(cashRegisterId, closing) {
        return firebase.firestore().runTransaction(async t => {
            const cashRegisterRef = this.afs.doc<CashRegister>('cashRegister/' + this.storeId + '/cashRegister/' + cashRegisterId).ref;
            return t.update(cashRegisterRef, {
                isClosing: closing,
            })
        })
    }

    getAllCashMovementsForRegister(cashRegisterId) {
        return this.afs.collection<CashMovement>('cashMovement/' + this.storeId + '/cashMovement/', ref => ref.where('cashRegisterId', '==', cashRegisterId)).snapshotChanges().map(actions => {
            return actions.map(a => {
                const data = a.payload.doc.data() as CashMovement;
                const id = a.payload.doc.id;
                return { id, ...data };
            });
        })
    }

    getAllCashMovementsForDay(cashDayId) {
        return this.afs.collection<CashMovement>('cashMovement/' + this.storeId + '/cashMovement/', ref => ref.where('globalRegisterRef', '==', cashDayId)).snapshotChanges().map(actions => {
            return actions.map(a => {
                const data = a.payload.doc.data() as CashMovement;
                const id = a.payload.doc.id;
                return { id, ...data };
            });
        })
    }

    getCashMovementsByType(storeId, cashRegisterId, type) {
        this.afs.collection<CashMovement>('cashMovement/' + storeId + '/cashMovement/', ref => ref.where('cashRegisterId', '==', cashRegisterId).where('movementType', '==', type)).snapshotChanges().map(actions => {
            return actions.map(a => {
                const data = a.payload.doc.data() as CashMovement;
                const id = a.payload.doc.id;
                return { id, ...data };
            });
        })
    }

    getHistorical() {
        return this.afs.collection<CashMovement>('cashRegisterGlobal/' + this.storeId + '/cashRegister/').snapshotChanges().map(actions => {
            return actions.map(a => {
                const data = a.payload.doc.data() as CashRegisterGlobal;
                const id = a.payload.doc.id;
                return { id, ...data };
            });
        })
    }

    getGlobalCashRegisters(cashId) {
        return this.afs.collection<CashRegister>('cashRegister/' + this.storeId + '/cashRegister/', ref => ref.where('globalRegisterRef', '==', cashId)).snapshotChanges().map(actions => {
            return actions.map(a => {
                const data = a.payload.doc.data() as CashRegister;
                const id = a.payload.doc.id;
                return { id, ...data };
            });
        })
    }

    addBasicMovement(cashRegister, total, description, isDeposit, payMethod, delivery?, waiter?) {
        return firebase.firestore().runTransaction(async t => {
            debugger;
            const cashMovementRef = this.afs.collection<CashMovement>('cashMovement/' + this.storeId + '/cashMovement/').ref.doc();
            let cashMovement: CashMovement = {
                amount: total,
                movementType: isDeposit ? MovementType.DEPOSIT : MovementType.WITHDRAWAL,
                cashRegisterId: cashRegister.id,
                userId: cashRegister.casheer.id,
                date: this.generalProvider.getCalculatedTime().format('YYYY-MM-DD HH:mm'),
                description: description,
                globalRegisterRef: cashRegister.globalRegisterRef,
                casheerName: this.userName,
                isDevolution: !isDeposit,
                paymentMethod: payMethod,
            }
            if (delivery) cashMovement.delivery = delivery;
            if (waiter) cashMovement.servicePerson = waiter;
            return t.set(cashMovementRef, cashMovement);
        });
    }


    calculateRestoTotal(cashRegisterResto) {
        let total = 0;
        for (let cashUser of cashRegisterResto.cashRegisterUsers) {
            total += cashUser.total;
        }
        return total;
    }
}