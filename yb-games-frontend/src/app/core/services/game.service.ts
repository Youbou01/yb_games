import { Injectable, inject, signal } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Game, Genre, Plateforme, PageResponse } from '../models/models';

@Injectable({ providedIn: 'root' })
export class GameService {
  private http = inject(HttpClient);
  private apiUrl = `${environment.apiUrl}/jeux`;

  readonly genres = signal<Genre[]>([]);
  readonly plateformes = signal<Plateforme[]>([]);

  constructor() {
    this.loadGenres();
    this.loadPlateformes();
  }

  searchGames(filters: {
    search?: string;
    genreId?: number;
    plateformeId?: number;
    prixMin?: number;
    prixMax?: number;
    page?: number;
    size?: number;
  }): Observable<PageResponse<Game>> {
    let params = new HttpParams();
    if (filters.search) params = params.set('search', filters.search);
    if (filters.genreId) params = params.set('genreId', filters.genreId.toString());
    if (filters.plateformeId) params = params.set('plateformeId', filters.plateformeId.toString());
    if (filters.prixMin !== undefined) params = params.set('prixMin', filters.prixMin.toString());
    if (filters.prixMax !== undefined) params = params.set('prixMax', filters.prixMax.toString());
    params = params.set('page', (filters.page ?? 0).toString());
    params = params.set('size', (filters.size ?? 12).toString());

    return this.http.get<PageResponse<Game>>(this.apiUrl, { params });
  }

  getById(id: number): Observable<Game> {
    return this.http.get<Game>(`${this.apiUrl}/${id}`);
  }

  getLatest(count: number = 6): Observable<Game[]> {
    return this.http.get<Game[]>(`${this.apiUrl}/latest`, {
      params: { count: count.toString() }
    });
  }

  getAlerts(): Observable<Game[]> {
    return this.http.get<Game[]>(`${this.apiUrl}/alerts`);
  }

  create(game: any): Observable<Game> {
    return this.http.post<Game>(this.apiUrl, game);
  }

  update(id: number, game: any): Observable<Game> {
    return this.http.put<Game>(`${this.apiUrl}/${id}`, game);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }

  updateStock(id: number, quantity: number): Observable<Game> {
    return this.http.put<Game>(`${this.apiUrl}/${id}/stock`, null, {
      params: { quantity: quantity.toString() }
    });
  }

  private loadGenres(): void {
    this.http.get<Genre[]>(`${environment.apiUrl}/genres`).subscribe({
      next: (genres) => this.genres.set(genres),
      error: () => {}
    });
  }

  private loadPlateformes(): void {
    this.http.get<Plateforme[]>(`${environment.apiUrl}/plateformes`).subscribe({
      next: (plats) => this.plateformes.set(plats),
      error: () => {}
    });
  }
}
