import { Injectable } from '@angular/core';
import Swal from 'sweetalert2';
import { Events, Platform } from 'ionic-angular';
import * as Enums from '../../app/enums';
import { PricesProvider } from '../prices/prices';
import { UserModel } from './../../providers/API/model/PaymentDto';
import { LoadingProvider } from '../loading/loading';
import { UserProvider } from '../user/user';

@Injectable()
export class SwalProvider {

    constructor(
        private loading: LoadingProvider,
        public platform: Platform,
        public events: Events,
        public userProvider: UserProvider,
        public priceServ: PricesProvider) { }
    /**
     * show Detail order
     * @param tOpening 
     * @param payment 
     */
    createDetailToShow(orders, tOpening, payment) {
        let subtotal = 0;
        let items = [];
        let extras = [];
        orders.forEach((order) => {
            if (
                order.status != Enums.orderStatus.Cancelado &&
                order.status != Enums.orderStatus.Reembolsado
            ) {
                order.items.forEach((item) => {
                    item.isMarket = order.isMarket;
                    items.push(item);
                });
                if (order.extras) {
                    order.extras.forEach((extra) => {
                        extras.push(extra);
                    });
                }
            }
        });
        let html =
            '<table class="items-table">';
        for (const item of items) {
            subtotal += item.total;
            html += `<tr>
              <td>${item.quantity} x ${item.name}</td>
              <td  style="text-align:right">$ ${Number(this.priceServ.recalculateTotal(item)).toFixed(2)}</td>
         </tr>`;
            if (item.options) {
                let optionalsHtml = '';
                for (let optional of item.options) {
                    optionalsHtml += `<tr>
            <td> ${optional.qty} x  ${optional.name} </td>`;
                    if (optional.price <= 0) {
                        optionalsHtml += `<td> </td>`;
                    } else {
                        optionalsHtml += `<td  style="text-align:right"> $ ${Number(optional.price).toFixed(2)}  </td>`;
                    }
                    optionalsHtml += `</tr>`;
                }
                html += optionalsHtml;
            }
        }
        html += `<tr>
  <td>Subtotal</td>
  <td  style="text-align:right">$ ${Number(subtotal).toFixed(2)} </td>
</tr>`;
        for (const extra of extras) {
            html += `<tr>
              <td>${extra.name}</td>
              <td>$ ${Number(extra.price).toFixed(2)} </td>
         </tr>`;
        }
        if (tOpening.propina) {
            html += `<tr>
<td>Propina:</td>
<td  style="text-align:right">$ ${tOpening.propina.toFixed(2)}</td>
</tr>`;
        }
        if (tOpening.artisticCutleryTotal && tOpening.artisticCutleryTotal > 0) {
            html += `<tr>
<td>${tOpening.artisticCutleryNumber} x Cubiertos artisticos: </td>
<td  style="text-align:right">$ ${tOpening.artisticCutleryTotal.toFixed(2)}</td>
</tr>`;
        }
        if (
            tOpening.cutleryPriceTotal &&
            tOpening.cutleryPriceTotal > 0
        ) {
            html += `<tr>
<td>${tOpening.culteryPriceAmount} x Cubiertos:</td>
<td  style="text-align:right">$ ${tOpening.cutleryPriceTotal.toFixed(2)}</td>
</tr>`;
        }
        if (payment.surcharge && payment.surcharge > 0) {
            html += `<tr>
<td>Adicional por servicio:</td>
<td  style="text-align:right">$ ${payment.surcharge.toFixed(2)}</td>
</tr>`;
        }
        if (payment.discounts) {
            for (const discount of payment.discounts) {
                html += `<tr>
<td>${discount.name}:</td>
<td style="text-align:right">-$${discount.amount.toFixed(2)}</td>
</tr>`;
            }
        }
        const discount = this.getDiscount(tOpening, payment);
        if (discount) {
            html += `<tr>
<td>Cupón ${discount.code}:</td>
<td  style="text-align:right" >-$ ${discount.amount.toFixed(2)}</td>
</tr>`;
        }
        html += `<tr>
<td>Total:</td>
<td  style="text-align:right">$ ${payment.totalToPay.toFixed(2)}</td>
</tr>`;
        html += '</table>';
        Swal({
            html: html,
            title: 'Detalle',
            confirmButtonClass: 'swal-ok',
        });
    }
    /**
     * Get discounts order
     * @param tOpening 
     * @param payment 
     * @returns 
     */
    getDiscount(tOpening: any, payment) {
        if (tOpening.offerCupon && tOpening.discountAmmount) {
            return {
                code: tOpening.offerCupon.code,
                amount: tOpening.discountAmmount,
            };
        } else if (
            tOpening.payingForAll &&
            payment.tableOpeningFamily &&
            payment.tableOpeningFamily.offerCupon
        ) {
            return {
                code: payment.tableOpeningFamily.offerCupon.code,
                amount: payment.tableOpeningFamily.discountAmmount,
            };
        }
        return null;
    }
    /**
     * Show Modal user
     * @param user 
     * @returns 
     */
    async showUser(user: UserModel) {
        this.loading.present('cargando');
        let usr: any = await this.userProvider.getCustomerByEmail(user.Email);
        let html = `<p>Email: ${user.Email}</p><p>Teléfono: ${user.Phone}</p><p>Nombre: ${user.Name}</p>`;
        if (usr) {
            html = `<p>Email: ${usr.email}</p><p>Teléfono: ${usr.phone}</p><p>Nombre: ${user.Name}</p>`;
        }
        this.loading.dismiss();
        return Swal({
            title: 'Cliente',
            html: html,
            type: 'info',
            showConfirmButton: true,
            confirmButtonText: 'OK',
        });
    }
}