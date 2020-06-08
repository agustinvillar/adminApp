import { Component } from '@angular/core';
import { NavController, ModalController, Events, MenuController, Loading, LoadingController } from 'ionic-angular';
import { Store } from '../../models/store';
import { StoreProvider } from '../../providers/store/store';
import { TableOpeningFamily } from '../../models/tableOpeningFamily';
import { TableMovementsProvider } from '../../providers/tableMovements/tableMovements';
import { ModalRestoActivityPage } from '../modalRestoActivity/modalRestoActivity';
import { OrderPage } from '../order/order';
import { TableOpening } from '../../models/tableOpening';
import { UserProvider } from '../../providers/user/user';
import { BookingProvider } from '../../providers/booking/booking';
import { Bookings } from '../../models/bookings';
import { ModalcaducedbookingPage } from '../modalcaducedbooking/modalcaducedbooking';

/**
 * Generated class for the PreviewRestoModalPage page.
 *
 * See https://ionicframework.com/docs/components/#navigation for more info on
 * Ionic pages and navigation.
 */

@Component({
  selector: 'page-pendingTables',
  templateUrl: 'pendingTables.html',
})
export class PendingTablesPage {

  public store: Store;
  public pendingTables;
  caducedBookings: any;
  pinMenu: boolean;
  allBadges: any;
  totalCaduced: number;
  debtType: string;
  loading: Loading;

  constructor(public navCtrl: NavController,
    public storeProvider: StoreProvider, public tableMovementsProvider: TableMovementsProvider,
    public modalCtrl: ModalController, public events: Events, public menu: MenuController, public loadingCtrl: LoadingController,
    public userProvider: UserProvider, private bookingProvider: BookingProvider) {
    this.events.subscribe('badges', (allbadges) => {
      this.allBadges = allbadges;
    });
    this.pinMenu = this.userProvider.getPinUnPin();
    this.events.subscribe("pinUnPin", value => {
      this.pinMenu = value;
    });
    this.store = this.storeProvider.getCurrent();
    this.loading = this.loadingCtrl.create({
      content: 'Cargando mesas ...',
    });
    this.loading.present();
    this.filterTheCorrectPendings();
    this.filterCaducedBookings();
    console.log(this.caducedBookings);
  }

  async filterTheCorrectPendings() {
    this.storeProvider.getPendingTables().subscribe(res => {
      this.pendingTables = res;
    })
    this.loading.dismiss();
  }

  async filterCaducedBookings(){
    this.bookingProvider.getCaducedBookings().then(res =>{
      this.caducedBookings = res;
    })
    this.loading.dismiss();
  }

  getCaducedBookingTotal(book){
    let totalCaduced = 0;
    for(let caduced of this.caducedBookings){
      if(caduced.bookingNumber == book.bookingNumber){
        for(let orders of caduced.orders){
          for(let item of orders.items){
            totalCaduced += item.total
          }
        }
      }
    }
    if(totalCaduced == 0){
      return 'No realizo ordenes';
    }
    return 'Total $' + totalCaduced;
  }

  async viewMovement(movement: TableOpeningFamily) {
    let modal = this.modalCtrl.create(ModalRestoActivityPage, { pending: movement, fromPending: true });
    modal.onDidDismiss(data => {
      if (data != null) {
        if (data.goToOrders == true) {
          this.navCtrl.setRoot(OrderPage, { 'order': data.order });
        }
      }
    });
    modal.present();
  }

  viewCaducedBooking(booking: Bookings){
    let modal = this.modalCtrl.create(ModalcaducedbookingPage, { book: booking, total: this.getCaducedBookingTotal(booking) });
    modal.present();
  }

  openMenu() {
    this.menu.open();
  }
}
