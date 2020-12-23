import { Component } from '@angular/core';
import { NavController, NavParams, ViewController } from 'ionic-angular';
import { category_images, CATEGORY_IMAGES_PATH } from '../../providers/constants';
import { CommonCodeProvider } from '../../providers/common-code/common-code';
import { CustomCategoryProvider } from '../../providers/customCategory/customCategory';
import { CustomCategory } from '../../models/customCategory';
import { LoadingProvider } from '../../providers/loading/loading';
import { ERROR_PICK_IMAGE } from '../../providers/errors';

/**
 * Generated class for the ModalCategoryPhotoPickerPage page.
 *
 * See https://ionicframework.com/docs/components/#navigation for more info on
 * Ionic pages and navigation.
 */
@Component({
  selector: 'page-modal-category-photo-picker',
  templateUrl: 'modal-category-photo-picker.html',
})
export class ModalCategoryPhotoPickerPage {
  imageArray = [];
  path = CATEGORY_IMAGES_PATH;
  selectedImageName: string;
  customCat: CustomCategory;

  constructor(public navCtrl: NavController, public navParams: NavParams,
    public viewCtrl: ViewController, private commonProvider: CommonCodeProvider,
    private customCatProvider: CustomCategoryProvider, private loadingProvider: LoadingProvider) {

    this.cloneArrayAndSort();
    this.customCat = this.navParams.get('customCat')
  }

  select(image) {
    this.setAllUnselected();
    image.selected = true;
    this.selectedImageName = image.fileName;
  }

  save() {
    if (this.selectedImageName) {
      this.loadingProvider.present('guardando foto...');
      this.customCat.fileName = this.selectedImageName;
      if (this.customCat.id) {
        this.customCatProvider.update(this.customCat.id, this.customCat, false).then(res => {
          this.loadingProvider.dismiss();
          this.dismiss();
        })
      } else {
        this.loadingProvider.dismiss();
          this.dismiss();
      }
    }else{
      this.commonProvider.showErrorMsg(ERROR_PICK_IMAGE);
    }
  }

  dismiss() {
    this.viewCtrl.dismiss();
  }

  cloneArrayAndSort() {
    let aux = this.commonProvider.cloneArray(category_images);
    aux = aux.sort(function(a, b) {
      if (a.fileName > b.fileName) { return 1 }
      if (a.fileName < b.fileName) { return -1 }
      return 0;
    });
    this.imageArray = aux;
  }

  setAllUnselected() {
    this.imageArray.forEach(img => {
      img.selected = false;
    })
  }

  ionViewDidLoad() {
  }
}
