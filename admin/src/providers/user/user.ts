import { Injectable } from '@angular/core';
import { Observable } from 'rxjs/Observable';
import { AngularFireAuth } from 'angularfire2/auth';
import { StoreProvider } from "../store/store";
import { AngularFirestore, AngularFirestoreCollection } from "angularfire2/firestore";
import { User } from "../../models/user";
import { AUTH_ERROR_NO_PERMISSION, DEFAULT_AVATAR } from "../constants";
import { ItemProvider } from "../item/item";
import { OrderProvider } from "../order/order";
import { BookingProvider } from "../booking/booking";
import { NotificationProvider } from "../notification/notification";
import { ReportProvider } from "../report/report";
import { CategoryProvider } from "../category/category";
import { NewCategoryProvider } from "../newCategory/newCategory";
import { TableProvider } from "../table/table";
import { TableMovementsProvider } from "../tableMovements/tableMovements";

import 'rxjs/add/operator/take';
import * as firebase from 'firebase/app';
import { BehaviorSubject } from "rxjs/BehaviorSubject";
import { NotificationBadgesProvider } from '../notificationBadges/notificationBadges';
import { Customer } from '../../models/customer';
import { MoroseDebt } from '../../models/moroseDebt';
import { firebaseConfig } from '../../app/app.module';
import { SoundsProvider } from '../sounds/sounds';
import { GeneralProvider } from '../API/general/general';

/*
 Generated class for the UserProvider provider.

 See https://angular.io/guide/dependency-injection for more info on providers
 and Angular DI.
 */
@Injectable()
export class UserProvider {
  private userCollection: AngularFirestoreCollection<User>;
  private authUser: firebase.User;
  private loggedIn: firebase.User;
  private loggedInUser: User;
  users: Observable<User[]>;
  authenticated = new BehaviorSubject(null);
  secondaryApp: firebase.app.App;

  constructor(public afAuth: AngularFireAuth, public afs: AngularFirestore, 
    public storeProvider: StoreProvider, public generalProvider:GeneralProvider,
    public itemProvider: ItemProvider, public orderProvider: OrderProvider,
    public notiProvider: NotificationProvider, public reportProvider: ReportProvider,
    public categoryProvider: CategoryProvider, public tableProvider: TableProvider,
    public bookingProvider: BookingProvider, public newCategoryProvider: NewCategoryProvider,
    public notificationBadgesProvider: NotificationBadgesProvider, public tableMovementsProvider: TableMovementsProvider,
    public soundsProvider:SoundsProvider) {

    this.userCollection = this.afs.collection<User>('admins');
    this.users = this.userCollection.valueChanges();
    this.secondaryApp = firebase.initializeApp(firebaseConfig, "Secondary");
  }

  // login by email and pw
  login(email, password) {
    return Observable.create(observer => {
      this.afAuth.auth.signInWithEmailAndPassword(email, password).then(authData => {
        console.log("aca es donde va a explotar ", authData);
        this.loggedIn = authData;
        this.initProviders(authData);
        observer.next();
      }).catch(error => {
        observer.error(error);
      });
    });
  }

  logout() {
    return this.afAuth.auth.signOut().then(() => this.authenticated.next(false));
  }

  // register user
  register(email, password, storeName) {

    return new Promise(resolve => {
      this.secondaryApp.auth().createUserWithEmailAndPassword(email, password).then(authData => {
        console.log("voy a grabar el store y el usuario... ", authData);
        // setup default data for store
        return this.generalProvider.getServerIncremental().then(time => {
          this.storeProvider.add({
            name: storeName,
            address: '',
            costPerPersonSign: '$',
            costPerPerson: 0,
            hasAvailability: true,
            hasActivePromotions: false,
            availability:true,
            isActive : false,
            isResto: false,
            isEditing: false,
            inProduction: false,
            isTakeAway: false,
            disableBookings: false,
            lat: -34.894064,
            long: -56.1684877,
            rating: 0,
            price: 0,
            commentNumber: 0,
            openTableMargin: 60,
            stay: 15,
            takeAwayMargin: 30,
            feedbackCount: 0,
            tables: [],
            promotions: [],
            services:[],
            storeFeedbacks: [],
            categoryStore: [],
            updatedAt: time
          }).then(store => {
            // add user to users collection
            this.add(authData.uid, {
              email: authData.email,
              name: authData.email,
              photoUrl: DEFAULT_AVATAR,
              storeId: store.id,
              storeName: storeName,
              firstLogin: true,
              isSuperUser: false,
              type: "Admin"
            });
            this.authUser = this.loggedIn;
            return resolve();
          });
        });
      });
    });
  }

  registerUser(name, email, password, store, photo, type) {
    if (!photo) {
      photo = DEFAULT_AVATAR;
    }
    return new Promise((resolve, reject) => {
      this.secondaryApp.auth().createUserWithEmailAndPassword(email, password).then(authData => {
        this.add(authData.uid, {
          email: authData.email,
          name: name,
          photoUrl: photo,
          storeId: store.id,
          firstLogin: false,
          isSuperUser: false,
          type: type
        });
        this.authUser = this.loggedIn;
        return resolve();
      }).catch(error => {
        return reject(error);
      });
    });
  }

  add(uid: string, user: User) {
    console.log('admins/' + uid);
    return this.afs.doc<User>('admins/' + uid).set(user);
  }

  update(user: User) {
    return this.afs.doc<User>('admins/' + user.id).update(user);
  }

  resetUser() {
    return this.afs.doc<User>('admins/' + this.authUser.uid).update(this.loggedInUser);
  }

  delete(user: User) {
    return this.afs.doc<User>('admins/' + user.id).delete();
  }

  getCurrent() {
    return this.afs.doc<User>('admins/' + this.authUser.uid).valueChanges();
  }
  setCurrent(user) {
    this.loggedInUser = user;
  }

  setNotFirstLogin(user: User) {
    user.firstLogin = false;
    return this.afs.doc<User>('admins/' + this.authUser.uid).update(user);
  }

  // init other service providers with user
  initProviders(authData: firebase.User) {
    // set current user
    this.authUser = authData;

    this.getCurrent().take(1).subscribe(user => {
      if (user) {
        if (!user.isSuperUser) {
          this.itemProvider.init(user.storeId);
          this.bookingProvider.init(user.storeId);
          this.orderProvider.init(user.storeId);
          this.notiProvider.init(user.storeId);
          this.notificationBadgesProvider.init(user.storeId);
          this.reportProvider.init(user.storeId);
          this.storeProvider.init(user.storeId, user.isSuperUser);
          this.categoryProvider.init(user.storeId);
          this.newCategoryProvider.init(user.storeId);
          this.tableProvider.init(user.storeId);
          this.tableProvider.init(user.storeId);
          this.tableMovementsProvider.init(user.storeId);
          this.authenticated.next(user);
          this.soundsProvider.init(user);
        }
        else {
          this.authenticated.next(user);
        }
      } else {
        this.authenticated.next(AUTH_ERROR_NO_PERMISSION);
      }
    });
  }

  initProvidersSuperUser(storeId) {
    // set current user
    // let storeName = this.storeProvider.init(storeId);

    this.itemProvider.init(storeId.id);
    this.bookingProvider.init(storeId.id);
    this.orderProvider.init(storeId.id);
    this.notiProvider.init(storeId.id);
    this.reportProvider.init(storeId.id);
    this.notificationBadgesProvider.init(storeId.id);
    this.categoryProvider.init(storeId.id);
    this.newCategoryProvider.init(storeId.id);
    this.tableProvider.init(storeId.id);
    this.tableMovementsProvider.init(storeId.id);
    this.storeProvider.init(storeId.id, true);
  }

  getWaiters(storeId) {
    return this.afs.collection<User>('admins',
      ref => ref.where('storeId', '==', storeId).where('type', '==', 'Mozo')).snapshotChanges().map(actions => {
        return actions.map(a => {
          const data = a.payload.doc.data() as User;
          const id = a.payload.doc.id;
          return { id, ...data };
        });
      });
  }
  getAdmin(storeId) {
    return this.afs.collection<User>('admins',
      ref => ref.where('storeId', '==', storeId).where('type', '==', 'Admin')).snapshotChanges().map(actions => {
        return actions.map(a => {
          const data = a.payload.doc.data() as User;
          const id = a.payload.doc.id;
          return { id, ...data };
        });
      });
  }
  getCajero(storeId) {
    return this.afs.collection<User>('admins',
      ref => ref.where('storeId', '==', storeId).where('type', '==', 'Cajero')).snapshotChanges().map(actions => {
        return actions.map(a => {
          const data = a.payload.doc.data() as User;
          const id = a.payload.doc.id;
          return { id, ...data };
        });
      });
  }
  setOnOffSound(value){
    this.soundsProvider.turnOnOff(value);
    return this.afs.doc<User>('admins/' + this.authUser.uid).update({
      activeSound: value,
    });
  }
  changeSound(value){
    this.changeSound(value);
    return this.afs.doc<User>('admins/' + this.authUser.uid).update({
      chosenSound: value,
    });
  }

  setAsMorosoeAndSetDebt(debt:MoroseDebt){
    const documentReference = this.afs.doc<Customer>('customers/' + debt.tableOp.userId);
    // running the transaction
       firebase.firestore().runTransaction(t => {
                      // returning the transaction function
        return t.get(documentReference.ref)
          .then(doc => {
             const user= doc.data();
            
             t.update(documentReference.ref, {
                morose:true,
                debt:debt,
              });
           });
    }).then(res => {
    },
    err => {
    console.error(err)}
    );
  }
}
