import { Component, Input, ViewChild } from '@angular/core';
import { NavController, NavParams } from 'ionic-angular';
import { MatSort, MatTableDataSource } from '@angular/material';
import { CashMovement } from '../../models/cashMovement';
import { MovementType } from '../../app/enums';
import { CommonCodeProvider } from '../../providers/common-code/common-code';
import { User } from '../../models/user';
import { UserProvider } from '../../providers/user/user';

@Component({
    selector: 'cashReports',
    templateUrl: 'cashReports.html',
})
export class CashReportsComponent {
    @ViewChild(MatSort) sort: MatSort;
    @Input() adminMovements: Array<CashMovement>;
    @Input() groupBy: Array<{ movements: Array<CashMovement>, Key: string, Total: any }>;
    @Input() casheer: boolean;

    movementTypes;
    user:User;

    dataSourceGroup: MatTableDataSource<{ movements: Array<CashMovement>, Key: string, Total: any }>;
    displayedColumnsGroup = ['Key', 'Count', 'Total'];

    dataSourceMovements: MatTableDataSource<any>
    displayedColumnsMovements = ['date', 'movementType', 'paymentMethod', 'description', 'Total'];

    constructor(public navCtrl: NavController, public navParams: NavParams,
        private commonProvider: CommonCodeProvider, private userProvider:UserProvider) {
        this.movementTypes = this.commonProvider.cloneObject(MovementType);
        this.user = this.userProvider.getCurrentUser();
    }

    ngOnChanges() {
        if (this.adminMovements) {
            if(this.casheer) this.displayedColumnsMovements.splice(1, 0, 'casheer');
            this.dataSourceMovements = new MatTableDataSource(this.adminMovements);
            setTimeout(() => {
                this.dataSourceMovements.sort = this.sort;
            }, 100);
         

        } else if (this.groupBy) {
            this.dataSourceGroup = new MatTableDataSource(this.groupBy);
            setTimeout(() => {
                this.dataSourceGroup.sort = this.sort;
            }, 100);
        }
    }

    seeMovements(movements: any[]) {
        this.dataSourceMovements = new MatTableDataSource(movements);
    }

}
