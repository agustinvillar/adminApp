import { LoadingProvider } from './../loading/loading';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs/Observable';
import { AngularFireAuth } from 'angularfire2/auth';
import { StoreProvider } from "../store/store";
import { AngularFirestore, AngularFirestoreCollection } from "angularfire2/firestore";
import { User } from "../../models/user";
import { AUTH_ERROR_NO_PERMISSION, DEFAULT_AVATAR, API_URL } from "../constants";
import { ItemProvider } from "../item/item";
import { OrderProvider } from "../order/order";
import { BookingProvider } from "../booking/booking";
import { NotificationProvider } from "../notification/notification";
import { ReportProvider } from "../report/report";
import { CategoryProvider } from "../category/category";
import { NewCategoryProvider } from "../newCategory/newCategory";
import { CustomCategoryProvider } from "../customCategory/customCategory";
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
import { Events } from 'ionic-angular';
import { LogProvider } from '../log/log';
import { Store } from '../../models/store';
import { PushNotificationProvider } from '../pushNotifications/pushNotifications';
import { HttpHeaders } from '@angular/common/http';
import { JsonWebToken } from '../../models/jwt';
import { Storage } from '@ionic/storage';
import swal from 'sweetalert2';
import * as Enums from '../../app/enums';
import { TableOpeningFamily } from '../../models/tableOpeningFamily';
import { MessagesProvider } from '../messages/messages';
import { AdminOrdersProvider } from '../adminOrders/adminOrders';
import { AdminPaymentsProvider } from '../adminOrders/adminPayments';
import { MarketProvider } from '../market/market';
import { CashRegisterProvider } from '../cashRegister/cashRegister';
import { CommonCodeProvider } from '../common-code/common-code';
import { DeliveryBike } from '../../models/deliveryBike';


@Injectable()
export class UserProvider {
  private userCollection: AngularFirestoreCollection<User>;
  private authUser: firebase.User;
  private currentUser: User;
  users: Observable<User[]>;
  authenticated = new BehaviorSubject(null);
  secondaryApp: firebase.app.App;
  user: User
  pinUnPin: boolean;
  store: Store;
  storeId: string;
  typeOfRestaurant: Enums.typeOfRestaurant;

  constructor(
    public afAuth: AngularFireAuth, public afs: AngularFirestore,
    public storeProvider: StoreProvider, public generalProvider: GeneralProvider,
    public itemProvider: ItemProvider, public orderProvider: OrderProvider,
    public notiProvider: NotificationProvider, public reportProvider: ReportProvider,
    public categoryProvider: CategoryProvider, public tableProvider: TableProvider,
    public bookingProvider: BookingProvider, public newCategoryProvider: NewCategoryProvider,
    public notificationBadgesProvider: NotificationBadgesProvider, public tableMovementsProvider: TableMovementsProvider,
    public soundsProvider: SoundsProvider, public events: Events, public logProvider: LogProvider, public pushProvider: PushNotificationProvider,
    private loading: LoadingProvider, private http: HttpClient, private storage: Storage,
    public customCategoryProvider: CustomCategoryProvider, public messagesProvider: MessagesProvider,
    public adminOrderProvider: AdminOrdersProvider, public adminPaymentsProvider: AdminPaymentsProvider,
    public marketProvider: MarketProvider, public cashRegisterProvider: CashRegisterProvider,
    private commonProvider: CommonCodeProvider,
  ) {
    this.userCollection = this.afs.collection<User>('admins');
    this.users = this.userCollection.valueChanges();
    this.secondaryApp = firebase.initializeApp(firebaseConfig, "Secondary");
    this.store = this.storeProvider.getCurrent();
    this.logoutDotNet();
  }

  // login by email and pw
  login(email, password) {
    return Observable.create(observer => {
      this.authenticateInDotNet(email, password).then(token => {
        this.afAuth.auth.signInWithEmailAndPassword(email, password).then(authData => {
          this.initProviders(authData);
          this.currentUser = authData;
          observer.next();
        }).catch(e => {
          this.wrongPasswordSwal();
          this.loading.dismiss();
          this.storage.remove('token');
        });
      }).catch(error => {
        this.wrongPasswordSwal();
        this.loading.dismiss();
      });;
    });
  }


  wrongPasswordSwal() {
    swal({
      type: 'error',
      html: '<p>El usuario o la contraseña ingresados no son correctos</p>',
      showConfirmButton: true,
      title: 'Login Incorrecto'
    });
  }

  logout() {
    this.storage.remove('token');
    this.currentUser = null;
    this.authUser = null;
    return this.afAuth.auth.signOut().then(() => this.authenticated.next(false));
  }

  logoutDotNet() {
    this.events.subscribe('LogoutDotNet', () => {
      swal({ title: 'Sesión  Expirada', html: '<p>La sesión ha expirado</p>', type: 'info' });
      this.loading.dismiss();
      this.logout();
    });
  }

  // register user

  registerUser(name, email, password, store, photo, type) {
    if (!photo) { photo = DEFAULT_AVATAR; }
    return new Promise<any>((resolve, reject) => {
      this.registerUserDotNet(name, password, email, type).then(() => {
        this.secondaryApp.auth().createUserWithEmailAndPassword(email, password).then(authData => {
          this.add(authData.uid, {
            email: authData.email,
            name: name,
            photoUrl: photo,
            storeId: store.id,
            firstLogin: false,
            isSuperUser: false,
            userType: type
          });
          return resolve(null);
        }).catch(e => {
          swal({
            type: 'error',
            html: '<p>El mail ingresado ya está en uso o ha ocurrido un problema en el registro.</p>',
            showConfirmButton: true,
            title: 'Registro Incorrecto'
          });
          this.loading.dismiss();
          return resolve(null);
        });
      }).catch(e => {
        swal({
          type: 'error',
          html: '<p>El mail ingresado ya está en uso o ha ocurrido un problema en el registro.</p>',
          showConfirmButton: true,
          title: 'Registro Incorrecto'
        });
        this.loading.dismiss();
        return resolve(null);
      });;
    });
  }
  registerUserDotNet(name, password, email, userType: 'Admin' | 'Mozo' | 'Cajero') {
    return this.generalProvider.getJsonWebToken().then(token => {
      const url = API_URL + 'api/Login/CreateUser';
      const body = {
        UserName: name,
        Password: password,
        Email: email,
        UserType: userType == "Admin" ? 1 : userType == "Mozo" ? 4 : userType == "Cajero" ? 5 : -1,
      };
      const options = {
        headers: new HttpHeaders()
          .append('Content-Type', 'application/json')
          .append('Authorization', token)
      };
      return this.http.post<any>(url, body, options).toPromise();
    });
  }
  getCurrentUser() {
    this.currentUser.id = this.authUser.uid;
    return this.currentUser;
  }
  add(uid: string, user: User) {
    console.log('admins/' + uid);
    return this.afs.doc<User>('admins/' + uid).set(user);
  }

  update(user: User) {
    return firebase.firestore().collection('admins').where('email', '==', user.email).get().then((userSnap) => {
      userSnap.forEach(us => {
        return this.afs.doc<User>('admins/' + us.id).update({ 'name': user.name });
      });
    });
  }

  updateAssignedTables(user: User, shifts) {
    return this.afs.doc<User>('admins/' + user.id).update({ waiterShiftsDays: shifts });
  }

  removeTable(user, table) {
    const documentReference = this.afs.doc<User>('admins/' + user.id);
    // running the transaction
    return firebase.firestore().runTransaction(t => {
      return t.get(documentReference.ref)
        .then(doc => {
          let user = doc.data();
          if (user.assignedTables) {
            user.assignedTables = user.assignedTables.filter(t => {
              return t.numberId != table.numberId;
            })
          }
          t.update(documentReference.ref, {
            assignedTables: user.assignedTables
          });
        });
    });
  }

  updateAdminName(restoId: string, newName: string) {
    return this.afs.collection('admins/', ref => ref.where('storeId', '==', restoId)).snapshotChanges().take(1)
      .subscribe(actions => {
        actions.forEach(action => {
          this.afs.doc('admins/' + action.payload.doc.id).update({
            storeName: newName
          })
        })
      })
  }

  resetUser() {
    return this.afs.doc<User>('admins/' + this.authUser.uid).update(this.currentUser);
  }

  delete(user: User) {
    return firebase.firestore().collection('admins').where('email', '==', user.email).get().then((userSnap) => {
      userSnap.forEach(us => {
        return this.afs.doc<User>('admins/' + us.id).delete();
      });
    });
  }

  getCurrent() {
    return this.afs.doc<User>('admins/' + this.authUser.uid).valueChanges();
  }

  setCurrent(user) {
    this.currentUser = user;
  }

  setNotFirstLogin(user: User) {
    user.firstLogin = false;
    return this.afs.doc<User>('admins/' + this.authUser.uid).update(user);
  }

  addBooking(userId, incremental) {
    const documentReference = this.afs.doc<User>('customers/' + userId);
    // running the transaction
    return firebase.firestore().runTransaction(t => {
      return t.get(documentReference.ref)
        .then(doc => {
          let user = doc.data();
          if (user.bookingAmount) {
            user.bookingAmount++;
          } else {
            user.bookingAmount = 1;
          }
          t.update(documentReference.ref, {
            updatedAt: incremental,
            bookingAmount: user.bookingAmount,
          });
        });
    });
  }

  // init other service providers with user
  initProviders(authData: firebase.User) {
    // set current user
    this.authUser = authData;
    this.getCurrent().take(1).subscribe(user => {
      if (user) {
        this.storeId = user.storeId;
        user.id = this.authUser.uid;
        this.pinUnPin = user.pinMenu;
        if (!user.isSuperUser) {
          if (user.userType == Enums.userType.MARKET) {
            this.marketProvider.init(user.marketId)
            this.authenticated.next(user);
          } else {
            this.soundsProvider.init(user, user.storeId);
            this.itemProvider.init(user.storeId);
            this.bookingProvider.init(user.storeId);
            this.orderProvider.init(user.storeId);
            this.notiProvider.init(user.storeId);
            this.notificationBadgesProvider.init(user.storeId);
            this.reportProvider.init(user.storeId);
            this.storeProvider.init(user.storeId, user.isSuperUser, user);
            this.categoryProvider.init(user.storeId);
            this.newCategoryProvider.init(user.storeId);
            this.customCategoryProvider.init(user.storeId);
            this.tableProvider.init(user.storeId);
            this.tableMovementsProvider.init(user.storeId);
            this.authenticated.next(user);
            this.messagesProvider.init(user.storeId);
            this.adminOrderProvider.init(user, user.storeId);
            this.adminPaymentsProvider.init(user.storeId);
            this.cashRegisterProvider.init(user.storeId, user);
            this.commonProvider.init(user.name);
          }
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
    this.storeId = storeId;
    this.soundsProvider.init(this.currentUser, storeId.id);
    this.itemProvider.init(storeId.id);
    this.bookingProvider.init(storeId.id);
    this.orderProvider.init(storeId.id);
    this.notiProvider.init(storeId.id);
    this.reportProvider.init(storeId.id);
    this.notificationBadgesProvider.init(storeId.id);
    this.categoryProvider.init(storeId.id);
    this.newCategoryProvider.init(storeId.id);
    this.customCategoryProvider.init(storeId.id);
    this.tableProvider.init(storeId.id);
    this.tableMovementsProvider.init(storeId.id);
    this.storeProvider.init(storeId.id, true, this.currentUser);
    this.messagesProvider.init(storeId.id);
    this.adminOrderProvider.init(this.getCurrentUser(), storeId.id);
    this.adminPaymentsProvider.init(storeId.id);
    this.commonProvider.init(this.currentUser.name);
  }

  isEmailUsed(email) {
    return this.afAuth.auth.fetchSignInMethodsForEmail(email);
  }

  getWaiters(storeId) {
    return this.afs.collection<User>('admins',
      ref => ref.where('storeId', '==', storeId).where('userType', '==', 'Mozo')).snapshotChanges().map(actions => {
        return actions.map(a => {
          const data = a.payload.doc.data() as User;
          const id = a.payload.doc.id;
          return { id, ...data };
        });
      });
  }

  getWaitersOnce(storeId) {
    let waiter;
    let waiters = [];
    let query = firebase.firestore().collection('admins').where('storeId', '==', storeId).where('userType', '==', 'Mozo');
    return new Promise<any[]>((resolve, reject) => {
      query.get().then(snapshot => {
        if (!snapshot.empty) {
          snapshot.forEach(doc => {
            waiter = doc.data();
            waiter.id = doc.id;
            waiters.push(waiter);
          });
        }
        resolve(waiters);
      });
    });
  }

  getAdmin(storeId) {
    return this.afs.collection<User>('admins',
      ref => ref.where('storeId', '==', storeId).where('userType', '==', 'Admin')).snapshotChanges().map(actions => {
        return actions.map(a => {
          const data = a.payload.doc.data() as User;
          const id = a.payload.doc.id;
          return { id, ...data };
        });
      });
  }
  getCajero(storeId) {
    return this.afs.collection<User>('admins',
      ref => ref.where('storeId', '==', storeId).where('userType', '==', 'Cajero')).snapshotChanges().map(actions => {
        return actions.map(a => {
          const data = a.payload.doc.data() as User;
          const id = a.payload.doc.id;
          return { id, ...data };
        });
      });
  }

  getAllUsers(storeId) {
    return this.afs.collection<User>('admins', ref => ref.where('storeId', '==', storeId)).snapshotChanges().map(actions => {
      return actions.map(a => {
        const data = a.payload.doc.data() as User;
        const id = a.payload.doc.id;
        return { id, ...data };
      });
    });
  }

  getCustomer(id) {
    return this.afs.doc<Customer>('customers/' + id).valueChanges();
  }

  getCustomerOnce(id) {
    let customer;
    const db = firebase.firestore();
    const doc = db.collection('customers').doc(id);
    return new Promise<User>((resolve, reject) => {
      doc.get().then(doc => {
        if (doc.data()) {
          customer = doc.data() as User;
          customer.id = doc.id;
          resolve(customer);
        } else {
          resolve(null);
        }
      });
    });
  }
  getCustomerByEmail(email) {
    let customer;
    const db = firebase.firestore();
    const collection = db.collection('customers').where('email', '==', email);
    return new Promise<User>((resolve, reject) => {
      collection.get().then(snapshot => {
        if (snapshot.empty) resolve(null);
        snapshot.forEach(doc => {
          customer = doc.data();
          customer.id = doc.id;
          resolve(customer);
        });
      });
    });
  }


  getCustomerByPhoneOrEmail(phone, email) {
    let customer;
    let customers = [];
    let customers_ids = [];
    const queryPhone = firebase.firestore().collection('customers').where('phone', '==', phone);
    const queryEmail = firebase.firestore().collection('customers').where('email', '==', email);
    return new Promise<Array<Customer>>((resolve, reject) => {
      queryPhone.get().then(snapshot => {
        snapshot.forEach(doc => {
          customer = doc.data();
          customer.id = doc.id;
          customers.push(customer);
          customers_ids.push(customer.id);
        });
        queryEmail.get().then(snapshot => {
          snapshot.forEach(doc => {
            if (customers_ids.indexOf(doc.id) === -1) {
              customer = doc.data();
              customer.id = doc.id;
              customers.push(customer);
            }
          });
          resolve(customers);
        });
      });
    });
  }
  updateCustomerBlacklist(customer: Customer) {
    return new Promise<any>((resolve, reject) => {
      resolve(this.afs.doc('customers/' + customer.id).update(
        { blacklistedInStores: customer.blacklistedInStores }
      ));
    });
  }
  setOnOffSound(value) {
    this.soundsProvider.turnOnOff(value);
    return this.afs.doc<User>('admins/' + this.authUser.uid).update({
      activeSound: value,
    });
  }
  changeSound(value) {
    this.changeSound(value);
    return this.afs.doc<User>('admins/' + this.authUser.uid).update({
      chosenSound: value,
    });
  }
  pinUnPinMenu(value) {
    this.events.publish("pinUnPin", value);
    this.pinUnPin = value;
    return this.afs.doc<User>('admins/' + this.authUser.uid).update({
      pinMenu: value,
    });
  }
  getPinUnPin() {
    return this.pinUnPin;
  }
  setAsMorosoeAndSetDebt(debt: MoroseDebt, storeName: string) {
    const documentReference = this.afs.doc<Customer>('customers/' + debt.tableOp.userId);
    // running the transaction
    firebase.firestore().runTransaction(t => {
      // returning the transaction function
      return t.get(documentReference.ref)
        .then(doc => {
          const user = doc.data();

          t.update(documentReference.ref, {
            morose: true,
            debt: debt,
          });
        });
    }).then(res => {
      this.pushProvider.sendPush("Deuda generada!", "El restaurante " + storeName + " ha marcado una mesa suya como abandonada. para poder seguir usando la aplicacion por favor salde su deuda", debt.tableOp.userId)
    },
      err => {
        console.error(err)
      }
    );
  }

  authenticateInDotNet(email: string, password: string) {
    return new Promise<string>((resolve, reject) => {
      const options = { headers: new HttpHeaders({ 'Content-Type': 'application/json' }) };
      const url = API_URL + 'api/Login/Authenticate';
      const body = { Email: email, Password: password };
      this.http.post<JsonWebToken>(url, body, options).subscribe(response => {
        this.storage.set('token', JSON.stringify(response));
        return resolve(response.AccessToken)
      }, error => {
        return reject(error);
      });
    });
  }

  batchRemoveCurrentFamilyFromUsers(tableFamily: TableOpeningFamily) {
    let batch = this.afs.firestore.batch();
    let userRef;
    for (let op of tableFamily.tableOpenings) {
      userRef = this.afs.doc<Customer>('customers/' + op.userId);
      batch.update(userRef.ref, {
        currentFamilyOpened: "",
      })
    }
    return batch.commit();
  }
  isSuperUser() {
    return this.currentUser.isSuperUser;
  }

  setTypeOfRestaurant(type: Enums.typeOfRestaurant) {
    this.typeOfRestaurant = type;
  }
  getTypeOfRestaurant() {
    return this.typeOfRestaurant;
  }

  deleteUser(email: string) {
    return this.generalProvider.getJsonWebToken().then(token => {
      const options = {
        headers: new HttpHeaders().append('Content-Type', 'application/json').append('Authorization', token),
        params: new HttpParams().append('email', email)
      };
      const url = API_URL + 'api/Login/DeleteUser';
      return this.http.delete<any>(url, options).toPromise();
    });
  }

  updateUserType(email, type) {
    return firebase.firestore().collection('admins').where('email', '==', email).get().then((user) => {
      user.forEach(us => {
        return this.afs.doc<User>('admins/' + us.id).update({ 'userType': type });
      });
    });
  }

  getDeliveryBikes() {
    return this.afs.collection('deliveryBikes/', ref => ref.where('storeId', '==', this.storeId)).snapshotChanges().map(actions => {
      return actions.map(a => {
        const data = a.payload.doc.data() as DeliveryBike;
        const id = a.payload.doc.id;
        return { id, ...data };
      });
    });
  }
  deleteDeliveryBike(bike) {
    return this.afs.doc('deliveryBikes/' + bike.id).delete();
  }

  addNewDeliveryBike(bike) {
    bike.storeId = this.storeId;
    return this.afs.collection('deliveryBikes').add(bike);
  }
}
