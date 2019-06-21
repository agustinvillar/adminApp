import { Component } from '@angular/core';
import { NavController, NavParams } from 'ionic-angular';
import { FormBuilder, Validators } from "@angular/forms";
import { ItemProvider } from "../../providers/item/item";
import { CategoryStoreProvider } from "../../providers/categoryStore/categoryStore";
import { StoreProvider } from "../../providers/store/store";
import { Item } from "../../models/item";
import { NewCategory } from "../../models/newCategory";
import { CategoryStore } from "../../models/categoryStore";
import * as firebase from 'firebase'

/*
 Generated class for the LoginPage page.

 See http://ionicframework.com/docs/v2/components/#navigation for more info on
 Ionic pages and navigation.
 */
@Component({
  selector: 'page-item-detail',
  templateUrl: 'item-detail.html',
})
export class ItemDetailPage {
  isEditing = false;
  item: Item;
  categoryStore: CategoryStore;
  itemForm: any;
  sizeForm = [];
  promotionForm = [];
  variationForm = [];
  submitAttempt = false;
  currentNewCat: any;
  isFromCategoryCreated = false;

  totalCategories: Array<NewCategory>;

  constructor(public nav: NavController, public navParams: NavParams, public formBuilder: FormBuilder,
              public itemProvider: ItemProvider, public categoryStoreProvider: CategoryStoreProvider,
              public storeProvider: StoreProvider) {
    // define form validator
    this.itemForm = formBuilder.group({
      name: ['', Validators.compose([Validators.required])],
      description: ['', Validators.compose([Validators.required])],
      price: ['', Validators.compose([Validators.required])],
      category: ['', Validators.compose([Validators.required])],
    });

    // set current editing item
    if (navParams.get('item')) {
      this.isEditing = true;
      this.item = navParams.get('item');

      // need to set sizes and option as array
      if (!this.item.sizes) {
        this.item.sizes = [];
      }
      if(!this.item.promotions) {
        this.item.promotions = [];
      }
      if (!this.item.variations) {
        this.item.variations = [];
      }
    } else {
      this.item = itemProvider.createNewDefaultItem();
      if (navParams.get('category')){
        this.categoryStore =navParams.get('category');
        this.isFromCategoryCreated = true;
        this.item.category = this.categoryStore.name;
      }
      else
      {
        this.categoryStore = categoryStoreProvider.defaultCat;
      }

      this.totalCategories = navParams.get('categorys');
    }

    if(this.isEditing|| this.isFromCategoryCreated) {
      this.itemForm.removeControl('category');
    }
  }

  // choose file for upload
  chooseFile() {
  console.log("sube foto1");
    document.getElementById('item-thumb').click();
  }

  // upload thumb for item
  upload() {
    // Create a root reference
    console.log("sube foto2");
    let storageRef = firebase.storage().ref();

    for (let selectedFile of [(<HTMLInputElement>document.getElementById('item-thumb')).files[0]]) {
      let path = "/images/${selectedFile.name}";
      let iRef = storageRef.child(path);
      iRef.put(selectedFile).then((snapshot) => {
        this.item.thumbnail = snapshot.downloadURL;
      });
    }
  }

  // submit form
  submit() {
    this.submitAttempt = true;
    if (this.itemForm.valid) {
      // update current item
      if (this.isEditing) {
        this.itemProvider.update(this.item.id, this.item);
      } else {
        if (!this.isFromCategoryCreated){
          let catAux = this.getCategoryPhotoByName(this.item.category);
          this.categoryStore.name = this.item.category;
          this.categoryStore.itemCount = 1;
          this.categoryStore.categoryId  = catAux.id;
          this.categoryStore.thumbnail  = catAux.photo;

          let promise = new Promise((resolve, reject) => {
            //this.storeProvider.addCategoryStore(this.categoryStore);
            this.storeProvider.addItem(this.categoryStore,this.item);
          });
        }
        else{
          this.item.categoryId = this.categoryStore.categoryId;
          this.itemProvider.add(this.item);
        }
      }
      this.nav.pop();
    }
  }

  // add sizes
  addSize() {
    this.item.sizes.push({
      name: '',
      price: 0
    })
    this.sizeForm.push(this.formBuilder.group({
      name: ['', Validators.compose([Validators.required])],
      price: ['', Validators.compose([Validators.required])],
    }));
  }

  // remove size from list
  removeSize(index) {
    this.item.sizes.splice(index, 1);
  }

  addPromotion(){
    this.item.promotions.push({
      name: '',
      discount:0,
      activated: false
    })
    this.promotionForm.push(this.formBuilder.group({
      name: ['', Validators.compose([Validators.required])],
      discount: ['', Validators.compose([Validators.required])],
    }));
  }

  removePromotion(index){
    this.item.promotions.splice(index, 1);
  }

  // add item variation
  addOption() {
    this.item.variations.push({
      name: '',
      price: 0
    });
    this.variationForm.push(this.formBuilder.group({
      name: ['', Validators.compose([Validators.required])],
      price: ['', Validators.compose([Validators.required])],
    }));
  }

  // remove variation from list
  removeOption(index) {
    this.item.variations.splice(index, 1);
  }

  getCategoryPhotoByName(catName){
    let resultAux = this.totalCategories[0];
    this.totalCategories.forEach(function (value) {
      if(value.name == catName){
        resultAux = value;
      }
    });
    return resultAux;
  }
}
