
import { Injectable } from '@angular/core';
interface IStorage {
    getItem(key: string): string | null;
    setItem(key: string, value: string): void;
    removeItem(key: string): void;
}
@Injectable()
export class StorageProvider {
    private readonly storage: IStorage;

    constructor() {
        this.storage = window.localStorage;
    }

    get(key: string): any {
        return this.storage.getItem(key);
    }

    set(key: string, value: any): void {
        this.storage.setItem(key, value);
    }

    clearItem(key: string): void {
        this.storage.removeItem(key);
    }

}