import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { DashboardStats, Game } from '../models/models';

@Injectable({ providedIn: 'root' })
export class DashboardService {
  private http = inject(HttpClient);
  private apiUrl = `${environment.apiUrl}/dashboard`;

  getStats(period: string = 'monthly'): Observable<DashboardStats> {
    return this.http.get<DashboardStats>(`${this.apiUrl}/stats`, {
      params: { period }
    });
  }

  getTopGames(limit: number = 5): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/top-games`, {
      params: { limit: limit.toString() }
    });
  }

  getAlertGames(): Observable<Game[]> {
    return this.http.get<Game[]>(`${this.apiUrl}/alerts`);
  }

  getLatestGames(count: number = 6): Observable<Game[]> {
    return this.http.get<Game[]>(`${this.apiUrl}/latest`, {
      params: { count: count.toString() }
    });
  }
}
