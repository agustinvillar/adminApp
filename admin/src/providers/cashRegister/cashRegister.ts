import { Injectable } from '@angular/core';
import firebase from 'firebase';
import { AngularFirestore } from 'angularfire2/firestore';
import { BehaviorSubject } from 'rxjs';
import { CashRegister } from '../../models/cashRegister';
import { GeneralProvider } from '../API/general/general';
import { Events } from 'ionic-angular';
import moment from 'moment';
import { CashMovement } from '../../models/cashMovement';
import { MovementType, userType } from '../../app/enums';
import { AdminPayment } from '../../models/adminPayment';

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
            let servertime = await this.generalProvider.getServerTime();
            let time = moment(servertime);
            let year = time.year();
            let month = time.month();
            if (user.userType == userType.admin) this.adminListen(year, month);
            if (user.userType == userType.cahseer) this.casheerListen(year, month);
        }
    }

    casheerListen(year, month) {
        this.afs.collection<CashRegister>('cashRegister/' + this.storeId + '/cashRegister/', ref => ref.where('year', '==', year).where('month', '==', month).where('closed', '==', false).where('casheer.id', '==', this.userId)).snapshotChanges().map(actions => {
            return actions.map(a => {
                const data = a.payload.doc.data() as CashRegister;
                const id = a.payload.doc.id;
                return { id, ...data };
            });
        }).subscribe(res => {
            if (!this.initiated && (!res || !res[0])) {
                this.events.publish('NoCashRegister');
            }
            this.initiated = true;
            this.currentCashRegister = res[0];
            this.cashSubject.next(res[0]);
        })
    }

    adminListen(year, month) {
        this.afs.collection<CashRegister>('cashRegister/' + this.storeId + '/cashRegister/', ref => ref.where('year', '==', year).where('month', '==', month).where('closed', '==', false)).snapshotChanges().map(actions => {
            return actions.map(a => {
                const data = a.payload.doc.data() as CashRegister;
                const id = a.payload.doc.id;
                return { id, ...data };
            });
        }).subscribe(res => {
            debugger;
            this.allCurrentCashRegister = res;
            this.allCashSubject.next(res);
        })
    }


    async createCashRegister(user) {
        let servtime = await this.generalProvider.getServerTime();
        let time = moment(servtime);
        let cashRegister = {
            openedAt: moment(servtime).format('YYYY-MM-DD HH:mm'),
            closed: false,
            year: time.year(),
            month: time.month(),
            day: time.date(),
            casheer: user,
        }
        return cashRegister;
    }

    transactionOpenCashRegisterGlobal(user) {
        return firebase.firestore().runTransaction(async t => {
            const storeRef = this.afs.doc('stores/' + this.storeId).ref;
            const data = await storeRef.get();
            const store = data.data();
            if (store.currentCashRegister) throw { systemError: true, msg: 'ya existe' }
            const cashRegisterRef = this.afs.collection<CashRegister>('cashRegisterGlobal/' + this.storeId + '/cashRegister/').ref.doc();
            let servtime = await this.generalProvider.getServerTime();
            let time = moment(servtime);
            let cashRegister = {
                id: cashRegisterRef.id,
                openingUser: user,
                closed: false,
                cashRegisters: [],
                openedAt: moment(servtime).format('YYYY-MM-DD HH:mm'),
                year: time.year(),
                month: time.month(),
                day: time.date(),
            };
            return t.update(storeRef, {
                currentCashRegister: cashRegister,
            });
        });
    }

    transactionCloseCashRegisterGlobal(user) {
        return firebase.firestore().runTransaction(async t => {
            const storeRef = this.afs.doc('stores/' + this.storeId).ref;
            const data = await storeRef.get();
            const store = data.data();
            if (!store.currentCashRegister) throw { systemError: true, msg: 'no existe' }
            store.currentCashRegister.closingUser = user;
            const cashRegisterRef = this.afs.doc<CashRegister>('cashRegisterGlobal/' + this.storeId + '/cashRegister/' + store.currentCashRegister.id).ref;
            await t.set(cashRegisterRef, store.currentCashRegister)
            return t.update(storeRef, {
                currentCashRegister: null,
            });
        });
    }


    transactionOpenCashRegister(cashRegister: CashRegister, total) {
        return firebase.firestore().runTransaction(async t => {
            const cashRegisterRef = this.afs.collection<CashRegister>('cashRegister/' + this.storeId + '/cashRegister/').ref.doc();
            cashRegister.id = cashRegisterRef.id;
            const cashMovementRef = this.afs.collection<CashMovement>('cashMovement/' + this.storeId + '/cashMovement/').ref.doc();
            let cashMovement = {
                amount: total,
                movementType: MovementType.DEPOSIT,
                cashRegisterId: cashRegister.id,
                userId: cashRegister.casheer.id,
                date: cashRegister.openedAt,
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


    createAdminPaymentMovement(cashRegisterId, payment: AdminPayment, userId, type) {
        let time = moment(payment.paymentDate);
        let date = moment(payment.paymentDate).format('YYYY-MM-DD HH:mm');
        let year = time.year();
        let month = time.month();
        let day = time.date();
        let dayOfWeek = time.weekday();
        let timeOfDay = time.format('HH:mm');
        this.createMovement(cashRegisterId, userId, payment.total, type, date, year, month, day, dayOfWeek, timeOfDay, payment.payMethod, payment)
    }

    createOnlineCashPaymentMovement() {

    }

    createMovement(cashRegisterId, userId, total, type, date, year, month, day, dayOfWeek, timeOfDay,
        method?, movement?) {
        let cashMovement = {
            movement: movement ? movement : null,
            amount: total,
            movementType: type,
            paymentMethod: method ? method : null,
            cashRegisterId: cashRegisterId,
            userId: userId,
            date: date,
            year: year,
            month: month,
            day: day,
            dayOfWeek: dayOfWeek,
            timeOfDay: timeOfDay,
        }
    }


    getAllCashMovementsForTheDay(storeId, cashRegisterId) {
        this.afs.collection<CashMovement>('cashMovement/' + storeId + '/cashMovement/', ref => ref.where('cashRegisterId', '==', cashRegisterId)).snapshotChanges().map(actions => {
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


    calculateRestoTotal(cashRegisterResto) {
        let total = 0;
        for (let cashUser of cashRegisterResto.cashRegisterUsers) {
            total += cashUser.total;
        }
        return total;
    }
}