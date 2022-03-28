import { Injectable } from '@angular/core';
import { Events, Platform } from 'ionic-angular';
import Swal from 'sweetalert2';
import * as Enums from '../../app/enums';
import { LoadingProvider } from '../loading/loading';
import { PricesProvider } from '../prices/prices';
import { UserProvider } from '../user/user';
import { UserModel } from './../../providers/API/model/PaymentDto';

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
        let i=0;
        let html =
            '<table class="items-table">';
        for (const item of items) {
            i=i+1;
            subtotal += item.total;
            html += `<tr>
              <td>${item.quantity} x ${item.name}</td>
              <td  style="text-align:right">`;
             
              if(item.itemIsTA && (item.priceTA*item.quantity) > this.priceServ.recalculateTotal(item) ){

                html += ` <span class="original-price"> $ ${Number(item.priceTA).toFixed(2)} </span>`;
              }

              if(!item.itemIsTA && 
                (item.price*item.quantity) > this.priceServ.recalculateTotal(item)
                
                ){
                html += ` <span class="original-price"> $ ${Number(item.price).toFixed(2)} </span>`;
            }

            html += `  <span class="price-base">
             $ ${Number(this.priceServ.recalculateTotal(item)).toFixed(2)}
              </span>
              </td>
         </tr>`;
            if (item.options) {
                let optionalsHtml = '';
                for (let optional of item.options) {
                    optionalsHtml += `<tr>
            <td class="optionals"> ${this.priceServ.getQuantityOption(optional)} ${optional.name} </td>`;
                    if (optional.price <= 0) {
                        optionalsHtml += `<td> </td>`;
                    } else {
                        optionalsHtml += `<td  style="text-align:right"> `;

                        if(optional.priceWithoutDiscount && optional.priceWithoutDiscount != optional.price){
                            optionalsHtml += `  <span class="original-price">
                            $ ${Number(optional.priceWithoutDiscount).toFixed(2)} </span> `;
                        }
                        
                        optionalsHtml += `  <span class="price-base">
                        $ ${Number(optional.price*item.quantity).toFixed(2)} </span> 
                        
                        </td>`;
                    }
                    optionalsHtml += `</tr>`;
                }
                html += optionalsHtml;
            }
if(i!=items.length){
            html += `<tr class="h10">
            <td colspan="2"></td>
            </tr>
            <tr class="sw-lined">
        <td colspan="2"></td>
        </tr>`;
        }
        }
        html += `<tr class="h10">
        <td colspan="2"></td>
        </tr>
        <tr  class="sw-dashed">
        <td colspan="2"></td>
        </tr>
        <tr>
  <td><strong>Subtotal:</strong></td>
  <td  style="text-align:right"><span class="price-base"> $ ${Number(subtotal).toFixed(2)} </span></td>
</tr>`;
        for (const extra of extras) {
            html += `<tr>
              <td><strong>${extra.name}</strong></td>
              <td><span class="price-base"> $ ${Number(extra.price).toFixed(2)} </span></td>
         </tr>`;
        }
        if (tOpening.propina) {
            html += `<tr>
<td><strong>Propina:</strong></td>
<td  style="text-align:right"> <span class="price-base">$ ${tOpening.propina.toFixed(2)}</span></td>
</tr>`;
        }
        if (tOpening.artisticCutleryTotal && tOpening.artisticCutleryTotal > 0) {
            html += `<tr>
<td><strong>${tOpening.artisticCutleryNumber} x Cubiertos artisticos: </strong></td>
<td  style="text-align:right"> <span class="price-base">$ ${tOpening.artisticCutleryTotal.toFixed(2)}</span></td>
</tr>`;
        }
        if (
            tOpening.cutleryPriceTotal &&
            tOpening.cutleryPriceTotal > 0
        ) {
            html += `<tr>
<td><strong>${tOpening.culteryPriceAmount} x Cubiertos:</strong></td>
<td  style="text-align:right"> <span class="price-base">$ ${tOpening.cutleryPriceTotal.toFixed(2)}</span></td>
</tr>`;
        }
        if (payment.surcharge && payment.surcharge > 0) {
            html += `<tr>
<td><strong>Adicional por servicio:</strong></td>
<td  style="text-align:right"> <span class="price-base">$ ${payment.surcharge.toFixed(2)}</span></td>
</tr>`;
        }
        if (payment.discounts) {
            for (const discount of payment.discounts) {
                html += `<tr>
<td><strong>${discount.name}:</strong></td>
<td style="text-align:right"> <span class="price-base">-$${discount.amount.toFixed(2)}</span></td>
</tr>`;
            }
        }
        const discount = this.getDiscount(tOpening, payment);
        if (discount) {
            html += `<tr>
<td><strong>Cupón ${discount.code}:</strong></td>
<td  style="text-align:right" > <span class="price-base">-$ ${discount.amount.toFixed(2)}</span></td>
</tr>`;
        }
        html += `<tr>
<td><strong>Total:</strong></td>
<td  style="text-align:right"> <span class="price-base">$ ${payment.totalToPay.toFixed(2)}</span></td>
</tr>`;
        html += '</table>';
        Swal({
            html: html,
            title: 'Detalle',
            customClass: "swal-order",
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