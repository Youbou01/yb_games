import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { CheckoutSessionResponse, PaymentIntentResponse, PaymentStatusResponse } from '../models/models';

@Injectable({ providedIn: 'root' })
export class PaymentService {
  private http = inject(HttpClient);
  private apiUrl = `${environment.apiUrl}/paiements`;

  createPaymentIntent(commandeId: number): Observable<PaymentIntentResponse> {
    return this.http.post<PaymentIntentResponse>(`${this.apiUrl}/create-intent`, null, {
      params: { commandeId: commandeId.toString() }
    });
  }

  createCheckoutSession(commandeId: number): Observable<CheckoutSessionResponse> {
    return this.http.post<CheckoutSessionResponse>(`${this.apiUrl}/create-checkout-session`, null, {
      params: { commandeId: commandeId.toString() }
    });
  }

  verifyPaymentStatus(commandeId: number): Observable<PaymentStatusResponse> {
    return this.http.get<PaymentStatusResponse>(`${this.apiUrl}/verify/${commandeId}`);
  }

  verifyCheckoutSession(commandeId: number, sessionId: string): Observable<PaymentStatusResponse> {
    return this.http.get<PaymentStatusResponse>(`${this.apiUrl}/verify-checkout-session`, {
      params: { commandeId: commandeId.toString(), sessionId }
    });
  }
}
