import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Order, PageResponse } from '../models/models';

@Injectable({ providedIn: 'root' })
export class OrderService {
  private http = inject(HttpClient);
  private apiUrl = `${environment.apiUrl}/commandes`;

  createOrder(items: { jeuId: number; quantite: number }[]): Observable<Order> {
    return this.http.post<Order>(this.apiUrl, { items });
  }

  getMyOrders(page: number = 0, size: number = 10): Observable<PageResponse<Order>> {
    return this.http.get<PageResponse<Order>>(this.apiUrl, {
      params: { page: page.toString(), size: size.toString() }
    });
  }

  updateStatus(orderId: number, statut: string): Observable<Order> {
    return this.http.put<Order>(`${this.apiUrl}/${orderId}/statut`, null, {
      params: { statut }
    });
  }
}
