import { Component, Input } from '@angular/core';
import { NavController, NavParams } from 'ionic-angular';
import { MatTableDataSource } from '@angular/material';
import { CashMovement } from '../../models/cashMovement';
import { MovementType } from '../../app/enums';
import { CommonCodeProvider } from '../../providers/common-code/common-code';

@Component({
    selector: 'cashReports',
    templateUrl: 'cashReports.html',
})
export class CashReportsComponent {
    @Input() adminMovements: Array<CashMovement>;
    @Input() groupBy: Array<{ movements: Array<CashMovement>, Key: string, Total: any }>;

    movementTypes;

    dataSourceGroup: MatTableDataSource<{ movements:  Array<CashMovement>, Key: string, Total: any }>;
    displayedColumnsGroup = ['Key', 'Count', 'Total'];

    dataSourceMovements: MatTableDataSource<any>
    displayedColumnsMovements= ['date', 'movementType', 'paymentMethod', 'Total'];

    constructor(public navCtrl: NavController, public navParams: NavParams, 
        private commonProvider:CommonCodeProvider) {
       this.movementTypes = this.commonProvider.cloneObject(MovementType);
    }

    ngOnChanges() {
        if (this.adminMovements) {
            debugger;
            this.dataSourceMovements = new MatTableDataSource(this.adminMovements);
        } else if (this.groupBy) {
            this.dataSourceGroup = new MatTableDataSource(this.groupBy);
        }
    }

    seeMovements(movements: any[]) {
        this.dataSourceMovements = new MatTableDataSource(movements);
    }

}
