import { Injectable } from "@angular/core";
import { AngularFirestore } from "angularfire2/firestore";
import firebase from "firebase";
import { Events } from "ionic-angular";
import moment from "moment";
import { BehaviorSubject } from "rxjs";
import { CashActionType } from "../../app/enums";
import { CashRegisterResto } from "../../models/CashRegisterResto";
import { CashRegisterUser } from "../../models/CashRegisterUser";
import { GeneralProvider } from "../API/general/general";

@Injectable()
export class CashRegisterProvider {
    currentCashRegisterResto: CashRegisterResto;
    currentCashRegisterUser: CashRegisterUser;
    public cashRestoSubject: BehaviorSubject<CashRegisterResto> = new BehaviorSubject(null);
    public cashUserSubject: BehaviorSubject<CashRegisterUser> = new BehaviorSubject(null);
    initiated: boolean = false;
    storeId: string;

    constructor(public afs: AngularFirestore, private generalProvider: GeneralProvider,
        private events: Events) {

    }

    getInitiated() {
        return this.initiated;
    }

    getCurrentCashRegisterResto() {
        return this.currentCashRegisterResto;
    }
    getCurrentCashRegisterUser() {
        return this.currentCashRegisterUser;
    }

    async init(storeId) {
        this.storeId = storeId;
        let servertime = await this.generalProvider.getServerTime();
        let time = moment(servertime);
        let year = time.year();
        let month = time.month() - 1;
        this.listenToCurrentCashRegister(storeId, year, month);
    }

    listenToCurrentCashRegister(storeId, year, month) {
        this.afs.collection<CashRegisterResto>('cashRegisterResto/' + storeId + '/cashRegister/', ref => ref.where('year', '==', year).where('month', '==', month).where('closed', '==', false)).snapshotChanges().map(actions => {
            return actions.map(a => {
                const data = a.payload.doc.data() as CashRegisterResto;
                const id = a.payload.doc.id;
                return { id, ...data };
            });
        }).subscribe(res => {
            this.initiated = true;
            this.currentCashRegisterResto = res[0];
            this.cashRestoSubject.next(res[0]);
        })
        this.afs.collection<CashRegisterUser>('cashRegisterUser/' + storeId + '/cashRegister/', ref => ref.where('year', '==', year).where('month', '==', month).where('closed', '==', false)).snapshotChanges().map(actions => {
            return actions.map(a => {
                const data = a.payload.doc.data() as CashRegisterUser;
                const id = a.payload.doc.id;
                return { id, ...data };
            });
        }).subscribe(res => {
            if (!this.initiated && (!res || !res[0])) {
                this.events.publish('NoCashRegister');
            }
            this.initiated = true;
            this.currentCashRegisterUser = res[0];
            this.cashUserSubject.next(res[0]);
        })
    }

    async createCashRegisterUser(total, user) {
        let servtime = await this.generalProvider.getServerTime();
        let time = moment(servtime);
        let cashRegister = {
            openedAt: moment(servtime).format('YYYY-MM-DD HH:mm'),
            closed: false,
            movements: [],
            casheerActions: [],
            total: total,
            initialAmount: total,
            year: time.year(),
            month: time.month() - 1,
        }
        let action = {
            time: moment(servtime).format('YYYY-MM-DD HH:mm'),
            type: CashActionType.OPENING,
            description: 'Apertura de caja',
            casheer: user,
        }
        cashRegister.casheerActions.push(action);
        return cashRegister;
    }


    transactionOpenUserCashRegister(cashRegisterUser) {
        return firebase.firestore().runTransaction(async t => {
            const cashRegisterUserRef = this.afs.collection<CashRegisterUser>('cashRegisterUser/' + this.storeId + '/cashRegister/').ref.doc();
            cashRegisterUser.id = cashRegisterUserRef.id;
            const storeRef = this.afs.doc('stores/' + this.storeId).ref;
            const data = await storeRef.get();
            const store = data.data();
            let cashRegisterStoreRef;
            let cashRegisterResto;
            if (store.currentCashRegister) {
                cashRegisterStoreRef = this.afs.doc<CashRegisterResto>('cashRegisterResto/' + this.storeId + '/cashRegister/' + store.currentCashRegister).ref;
                let cashRegisterRestoData = await cashRegisterStoreRef.get();
                cashRegisterResto = cashRegisterRestoData.data();
                cashRegisterResto.cashRegisterUsers.push(cashRegisterUser);
                cashRegisterResto.total += cashRegisterUser.total;
                await t.update(cashRegisterStoreRef, {
                    cashRegisterUsers: cashRegisterResto.cashRegisterUsers,
                    total: cashRegisterResto.total,
                })
            } else {
                cashRegisterStoreRef = this.afs.collection<CashRegisterResto>('cashRegisterResto/' + this.storeId + '/cashRegister/').ref.doc();
                store.currentCashRegister = cashRegisterStoreRef.id;
                cashRegisterResto = { cashRegisterUsers: [cashRegisterUser], total: cashRegisterUser.total };
                await t.set(cashRegisterStoreRef, cashRegisterResto)
            }
            await t.update(storeRef, {
                currentCashRegister: store.currentCashRegister
            })
            await t.set(cashRegisterUserRef, cashRegisterUser);
        });
    }


    transactionCloseCashRegister(cashRegisterUser) {
        return firebase.firestore().runTransaction(async t => {
            const cashRegisterUserRef = this.afs.doc<CashRegisterUser>('cashRegisterUser/' + this.storeId + '/cashRegister/' + cashRegisterUser.id).ref;
            const storeRef = this.afs.doc('stores/' + this.storeId).ref;
            const data = await storeRef.get();
            const store = data.data();
            let cashRegisterStoreRef = this.afs.doc<CashRegisterResto>('cashRegisterResto/' + this.storeId + '/cashRegister/' + store.currentCashRegister).ref
            let cashRegisterRestoData = await cashRegisterStoreRef.get();
            let cashRegisterResto = cashRegisterRestoData.data();
            let user = cashRegisterResto.cashRegisterUsers.find(cu => {
                return cu.id == cashRegisterUser.id;
            })
            user.closedAt = this.generalProvider.getCalculatedTime().format('YYYY-MM-DD HH:mm');
            user.closed = true;
            user.movements = cashRegisterUser.movements;
            await t.update(cashRegisterStoreRef, {
                cashRegisterUsers: cashRegisterResto.cashRegisterUsers,
                total: this.calculateRestoTotal(cashRegisterResto),
            })
            await t.update(storeRef, {
                currentCashRegister: store.currentCashRegister
            })
            await t.update(cashRegisterUserRef, {
                closed: user.closed,
                closedAt: user.closedAt,
                movements: user.movements,
            });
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