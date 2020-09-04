import { Component } from '@angular/core';
import { MenuController, Events, NavController, ActionSheetController, ModalController } from 'ionic-angular';
import { UserProvider } from '../../providers/user/user';
import { CustomCategory } from '../../models/customCategory';
import { CustomCategoryProvider } from '../../providers/customCategory/customCategory';
import { ToastProvider } from '../../providers/toast/toast';
import { CategoryAdminPage } from '../categoryAdmin/categoryAdmin';
import { Subscription } from 'rxjs';
import Swal from 'sweetalert2';
import { StoreProvider } from '../../providers/store/store';
import { CategoryStore } from '../../models/categoryStore';
import { CustomCategoryPopOverPage } from '../customCategoryPopOver/customCategoryPopOver';
import { PopoverController } from 'ionic-angular';
import { ModalmessagesPage } from '../modalmessages/modalmessages';
import { Store } from '../../models/store';
import { CommonCodeProvider } from '../../providers/common-code/common-code';


@Component({
  selector: 'page-categories-admin',
  templateUrl: 'categoriesAdmin.html',
})
export class CategoriesAdminPage {
  allBadges: any;
  pinMenu: boolean;
  customCategories: Array<CustomCategory>;
  catsSub: Subscription;
  store: Store;
  messageBadge: number = 0;

  constructor(
    public userProvider:UserProvider, public menu: MenuController, public storeProvider: StoreProvider,
    public customCategoryProvider: CustomCategoryProvider, public toastProvider: ToastProvider,
    public nav: NavController, public actionSheetCtrl: ActionSheetController, public events: Events, 
    public popoverCtrl: PopoverController, private modalCtrl: ModalController, private commonCodeProvider: CommonCodeProvider
  ) {
    this.pinMenu = this.userProvider.getPinUnPin();
    this.events.subscribe("pinUnPin", value => {
      this.pinMenu = value;
    });  
    this.events.subscribe('badges', (allbadges) => {
      this.allBadges = allbadges;
    });
    this.allBadges = this.commonCodeProvider.getAllBadges();
    this.store = storeProvider.getCurrent();
    this.getNewMessages();
  }

  viewCat(customCategory) {
    this.nav.push(CategoryAdminPage, { customCategory: customCategory });
  }
  addCat() {
    this.nav.push(CategoryAdminPage);
  }

  hasItems(customCategory) {
    let categoryStore: CategoryStore = this.storeProvider.getCustomCategoryById(customCategory.id);
    if (categoryStore && categoryStore.itemCount > 0) {
      this.alert('La categoría no puede ser eliminada ya que tiene platos asignados.');
      return true;
    }
    return false;
  }

  deleteCategory(customCategory) {
    this.customCategoryProvider.remove(customCategory.id).then(() => {
      this.toastProvider.show('¡Categoría eliminada!');
    });
  }
  
  showOptions(customCategory) {
    let actionSheet = this.actionSheetCtrl.create({
      title: 'Acciones',
      buttons: [
        {
          text: 'Eliminar',
          role: 'destructive',
          handler: () => {
            if (!this.hasItems(customCategory)) { this.confirmDelete(customCategory); }
          }
        }, {
          text: 'Cancelar',
          role: 'cancel'
        }
      ]
    });
    actionSheet.present();
  }

  confirmDelete(customCategory) {
    let msg = '¿Está seguro que desea eliminar? Esta acción es irreversible.';
    Swal({
      type: 'warning',
        title: '¡Atención!',
        html: '<div class="swalButtonContainer">'
          + '<h6>' + msg + '</h6>'
          + '<button id="btnGiveOptionsAccept" type="button" role="button"" class="customSwalBtnRed">'
          + 'Confirmar' + '</button>'
          + '<button id="btnGiveOptionsCancel" type="button" role="button"" class="customSwalBtnGreen">'
          + 'Cancelar' + '</button>'
          + '</div>'
        ,
        showCancelButton: false,
        allowOutsideClick: false,
        showConfirmButton: false,
    });
    let btn = document.getElementById("btnGiveOptionsAccept");
    btn.addEventListener("click", (e: Event) => {
      this.deleteCategory(customCategory);
      Swal.close();
    });
    let btn2 = document.getElementById("btnGiveOptionsCancel");
    btn2.addEventListener("click", (e: Event) => {
      Swal.close();
    });
  }

  alert(msg) {
    Swal({
      type: 'info',
      title: 'Alerta',
      html: msg + '<br><br><div class="swalButtonContainer"><button id="btnGiveOptionsAccept" type="button" role="button"" class="customSwalBtnRed">' + 'Aceptar' + '</button>',
      showCancelButton: false,
      showConfirmButton: false
    });
    let btn = document.getElementById("btnGiveOptionsAccept");
    btn.addEventListener("click", () => {
      Swal.close();
    });
  }

  openMenu() {
    this.menu.open();
  }

  ngOnDestroy() {
    if(this.catsSub) this.catsSub.unsubscribe();
  }
  ionViewWillLeave(){
    if(this.catsSub) this.catsSub.unsubscribe();
  }

  ionViewWillEnter(){
    this.catsSub = this.customCategoryProvider.all().subscribe(cats => {
      this.customCategories = cats;
    });
  }

  presentPopover(myEvent, category) {
    let popover = this.popoverCtrl.create(CustomCategoryPopOverPage, { category: category, store: this.store });
    popover.present({
      ev: myEvent,
    })
    this.events.subscribe('CatDeleted', ()=>{
      popover.dismiss();
    })
  }

  getNewMessages(){
    this.commonCodeProvider.getNewMessages(this.store.id).subscribe(m=>{
      this.messageBadge = m.length;
    })
  }

  showMessages(){
    this.commonCodeProvider.getUnreadMessagesForStore(this.store.id).then(m=>{
      let messages: any = m
      messages.forEach(mess=>{
        this.commonCodeProvider.updateMessageRead(mess);
      });
    });
    this.messageBadge = 0;
    let modalMessages = this.modalCtrl.create(ModalmessagesPage, {storeId: this.store.id})
    modalMessages.present();
  }
}
