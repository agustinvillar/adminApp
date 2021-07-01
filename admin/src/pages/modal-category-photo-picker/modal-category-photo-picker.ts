import { Component } from '@angular/core';
import {
  IonicPage,
  NavController,
  NavParams,
  ViewController,
} from 'ionic-angular';
import { CustomCategory } from '../../models/customCategory';
import { CommonCodeProvider } from '../../providers/common-code/common-code';
import {
  category_images,
  CATEGORY_IMAGES_PATH,
} from '../../providers/constants';
import { CustomCategoryProvider } from '../../providers/customCategory/customCategory';
import { ERROR_PICK_IMAGE } from '../../providers/errors';
import { LoadingProvider } from '../../providers/loading/loading';

@IonicPage()
@Component({
  selector: 'page-modal-category-photo-picker',
  templateUrl: 'modal-category-photo-picker.html',
})
export class ModalCategoryPhotoPickerPage {
  imageArray = [];
  path = CATEGORY_IMAGES_PATH;
  selectedImageName: string;
  customCat: CustomCategory;

  constructor(
    public navCtrl: NavController,
    public navParams: NavParams,
    public viewCtrl: ViewController,
    private commonProvider: CommonCodeProvider,
    private customCatProvider: CustomCategoryProvider,
    private loadingProvider: LoadingProvider
  ) {
    this.cloneArrayAndSort();
    this.customCat = this.navParams.get('customCat');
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
        this.customCatProvider
          .update(this.customCat.id, this.customCat, false)
          .then((res) => {
            this.loadingProvider.dismiss();
            this.dismiss();
          });
      } else {
        this.loadingProvider.dismiss();
        this.dismiss();
      }
    } else {
      this.commonProvider.showErrorMsg(ERROR_PICK_IMAGE);
    }
  }

  dismiss() {
    this.viewCtrl.dismiss();
  }

  cloneArrayAndSort() {
    let aux = this.commonProvider.cloneArray(category_images);
    this.imageArray = aux;
  }

  setAllUnselected() {
    this.imageArray.forEach((img) => {
      img.selected = false;
    });
  }

  ionViewDidLoad() {}
}
