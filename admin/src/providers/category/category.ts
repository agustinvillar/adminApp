import { Injectable } from '@angular/core';
import { Category } from "../../models/category";
import { AngularFirestore, AngularFirestoreCollection } from "angularfire2/firestore";
import { Observable } from "rxjs/Observable";
import firebase from 'firebase';
import { CATEGORY_IMAGES_PATH, DEFAULT_CUSTOM_CATEGORY_IMG} from '../constants';
import { CustomCategoryProvider } from '../customCategory/customCategory';
import { SYSTEM_CATEGORY_TITLE, MY_CATEGORY_TITLE } from '../errors';

@Injectable()
export class CategoryProvider {
    private storeId: string;
    private categoryCollection: AngularFirestoreCollection < Category > ;
    categories: Observable < Category > ;
    constructor(public afs: AngularFirestore, private customCategoryProvider: CustomCategoryProvider) {}
    // get all categories
    all() {
        return this.categoryCollection.snapshotChanges().map(actions => {
            return actions.map(a => {
                const data = a.payload.doc.data() as Category;
                const id = a.payload.doc.id;
                return {
                    id,
                    ...data
                };
            });
        });
    }
    async returnAllCats() {
        let totalCategories = [];
        await this.getAllCategorys().then(async all => {
            let allcat: any = all;
            await this.customCategoryProvider.getAllCustomCategories().then(allcustom => {
                let allcatCustom: any = allcustom
                allcatCustom.map(customCat => {
                    customCat.group = MY_CATEGORY_TITLE;
                    customCat.customCategory = true;
                });
                this.sortCats(allcustom);
                allcat.map(systemCat => {
                    systemCat.group = SYSTEM_CATEGORY_TITLE;
                });
                this.sortCats(allcat);
                totalCategories = [...allcatCustom, ...allcat];
            });
        });
        return totalCategories;
    }
    sortCats(categories) {
        categories.sort(function(a, b) {
            if (a.name > b.name) {
                return 1;
            }
            if (a.name < b.name) {
                return -1;
            }
            return 0;
        });
    }
    // add  category
    add(category: Category) {
        return this.categoryCollection.add(category);
    }
    getAllCategorys() {
        let categories = [];
        let cat;
        const db = firebase.firestore();
        const collection = db.collection('category');
        let query = collection.orderBy('name');
        return new Promise((resolve, reject) => {
            query.get().then(snapshot => {
                snapshot.forEach(doc => {
                    cat = doc.data()
                    cat.id = doc.id;
                    categories.push(cat)
                });
                resolve(categories);
            })
        })
    }
    getCategoryById(catId) {
        let cat;
        let category;
        const db = firebase.firestore();
        const collection = db.collection('category');
        let query = collection.where('id', '==', catId);
        return new Promise((resolve, reject) => {
            query.get().then(snapshot => {
                snapshot.forEach(doc => {
                    cat = doc.data()
                    cat.id = doc.id
                    category = cat
                });
                resolve(category);
            })
        })
    }
    update(id, category: Category) {
        return this.afs.doc('categories/' + id).update(category);
    }
    updateStoreInCategory(id) {
        const documentReference = this.afs.doc < Category > ('category/' + id);
        // running the transaction
        return firebase.firestore().runTransaction(t => {
            // returning the transaction function
            return t.get(documentReference.ref)
                .then(doc => {
                    const category = doc.data();
                    if (!category) throw 'error';
                    if (category.storesWithCat == undefined) {
                        category.storesWithCat = [];
                    } else {
                        category.storesWithCat = category.storesWithCat.filter(store => {
                            return store != id;
                        })
                    }
                    category.storesWithCat.push(id);
                    t.update(documentReference.ref, {
                        storesWithCat: category.storesWithCat,
                    });
                });
        })
    }
    deleteStoreInCategory(id) {
        const documentReference = this.afs.doc < Category > ('category/' + id);
        // running the transaction
        return firebase.firestore().runTransaction(t => {
            // returning the transaction function
            return t.get(documentReference.ref)
                .then(doc => {
                    const cat = doc.data();
                    if (!cat) throw 'error'
                    cat.storesWithCat = cat.storesWithCat.filter(store => {
                        return store != this.storeId
                    })
                    t.update(documentReference.ref, {
                        storesWithCat: cat.storesWithCat,
                    });
                });
        })
    }
    remove(id) {
        return this.afs.doc('categories/' + id).delete();
    }
    init(storeId) {
        this.storeId = storeId;
        this.categoryCollection = this.afs.collection < Category > ('categories', ref => ref.where('storeId', '==', storeId));
    }
    /**
     * get Icon image
     * @param image 
     * @returns 
     */
    getIcon(image) {
        let background = {};
        if (!image) {
            background = {
                'background-image': 'url(' + CATEGORY_IMAGES_PATH + DEFAULT_CUSTOM_CATEGORY_IMG + ')'
            };
        } else {
            background = {
                'background-image': 'url(' + CATEGORY_IMAGES_PATH + image + ')'
            };
        }
        return background;
    }
}