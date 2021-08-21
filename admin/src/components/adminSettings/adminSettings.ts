import { Component } from "@angular/core";
import { FormBuilder, FormControl, FormGroup } from "@angular/forms";
import { Events, ModalController } from "ionic-angular";
import { Subscription } from "rxjs";
import { Store } from "../../models/store";
import { ModalDeliveryBikesPage } from "../../pages/modal-delivery-bikes/modal-delivery-bikes";
import { CommonCodeProvider } from "../../providers/common-code/common-code";
import { ADMIN_PAGES } from "../../providers/pages";
import { StoreProvider } from "../../providers/store/store";

@Component({
  selector: 'adminSettings',
  templateUrl: 'adminSettings.html',
})
export class AdminSettingsComponent {
  settingsForm: FormGroup;
  store: Store;
  prevStore: Store;
  subscription: Subscription;

  constructor(
    public storeProvider: StoreProvider, public commonCodeProvider: CommonCodeProvider,
    private events: Events, private formBuilder: FormBuilder, private modalCtrl: ModalController,
  ) {

  }

  ngOnDestroy() {
    if (this.subscription) this.subscription.unsubscribe();
  }

  ngOnInit() {
    this.subscription = this.storeProvider.storeSubject.subscribe(store => {
      this.store = store;
      this.prevStore = this.commonCodeProvider.deepCopy(store);
    })

    this.events.subscribe('canLeaveAdminQuestion', async () => {
      let canLeave = await this.verifyChanges();
      this.events.publish('canLeaveAdmin', canLeave)
    });

    this.settingsForm = this.formBuilder.group({
      moduleCashRegister: new FormControl(this.store.moduleCashRegister),
      moduleManualOrders: new FormControl(this.store.moduleManualOrders),
      moduleDelivery: new FormControl(this.store.moduleDelivery),
      moduleManualTables: new FormControl(this.store.moduleManualTables),
    });
  }

  verifyChanges() {
    return this.prevStore.moduleCashRegister == this.store.moduleCashRegister &&
      this.prevStore.moduleManualOrders == this.store.moduleManualOrders &&
      this.prevStore.moduleDelivery == this.store.moduleDelivery &&
      this.prevStore.moduleManualTables == this.store.moduleManualTables;
  }

  manageBikes() {
    let modal = this.modalCtrl.create(ADMIN_PAGES.MODAL_DELIVERY_BIKES_PAGE);
    modal.present();
  }


}
