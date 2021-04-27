import { Injectable } from '@angular/core';
import { AngularFirestore, AngularFirestoreCollection } from 'angularfire2/firestore';
import { Events } from 'ionic-angular';
import { BehaviorSubject } from 'rxjs';
import { Market } from '../../models/market';
import { Store } from '../../models/store';


@Injectable()
export class MarketProvider {
    market: Market;
    storesSubject: BehaviorSubject<Array<Store>> = new BehaviorSubject<Array<Store>>([]);
    storeCollection: AngularFirestoreCollection<Store>;

    constructor(public afs: AngularFirestore, public events: Events) {
    }

    init(marketId) {
        this.afs.firestore.doc('markets/' + marketId).get().then(storeSnap => {
            if (!storeSnap.exists) {
                this.events.publish('LogOut', 'El mercado asociado al usuario no existe');
                return;
            }
            this.storeCollection = this.afs.collection<Store>('stores',
                ref => ref.where('market.id', '==', marketId));
            this.subscribeToStores();
            this.afs.doc('markets/' + marketId).valueChanges().subscribe(res => {
                if (res) {
                    let market = res as Market;
                    market.id = marketId;
                    this.market = market;
                    // this.events.publish('GotStore', store);
                } else {
                    this.events.publish('LogOut', 'El mercado asociado al usuario no existe');
                }
            })
        });
    }

    subscribeToStores() {
        this.allMarketStores().subscribe(res => {
            this.storesSubject.next(res);
        })
    }

    allMarketStores() {
        return this.storeCollection.snapshotChanges().map(actions => {
            return actions.map(a => {
                const data = a.payload.doc.data() as Store;
                const id = a.payload.doc.id;
                return { id, ...data };
            });
        });
    }

    getMarket(){
        return this.market;
    }

}