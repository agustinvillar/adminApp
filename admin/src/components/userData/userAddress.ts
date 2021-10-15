import { Component, Input } from '@angular/core';
import { UserAddress } from '../../models/user';

@Component({
  selector: 'userAddress',
  templateUrl: 'userAddress.html'
})
export class UserAddressComponent {
  @Input('address') address: UserAddress;

  constructor() {}
}