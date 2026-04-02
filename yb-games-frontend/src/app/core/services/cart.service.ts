import { Injectable, signal, computed } from '@angular/core';
import { CartItem, Game } from '../models/models';

@Injectable({ providedIn: 'root' })
export class CartService {
  private readonly STORAGE_KEY = 'yb_games_cart';

  readonly items = signal<CartItem[]>(this.loadFromStorage());
  readonly itemCount = computed(() => this.items().reduce((sum, item) => sum + item.quantite, 0));
  readonly total = computed(() => this.items().reduce((sum, item) => sum + item.jeu.prix * item.quantite, 0));
  readonly isEmpty = computed(() => this.items().length === 0);

  addItem(game: Game, quantity: number = 1): void {
    const currentItems = this.items();
    const existingIndex = currentItems.findIndex(item => item.jeu.id === game.id);

    if (existingIndex >= 0) {
      const updated = [...currentItems];
      updated[existingIndex] = {
        ...updated[existingIndex],
        quantite: updated[existingIndex].quantite + quantity
      };
      this.items.set(updated);
    } else {
      this.items.set([...currentItems, { jeu: game, quantite: quantity }]);
    }

    this.saveToStorage();
  }

  removeItem(gameId: number): void {
    this.items.set(this.items().filter(item => item.jeu.id !== gameId));
    this.saveToStorage();
  }

  updateQuantity(gameId: number, quantity: number): void {
    if (quantity <= 0) {
      this.removeItem(gameId);
      return;
    }

    const updated = this.items().map(item =>
      item.jeu.id === gameId ? { ...item, quantite: quantity } : item
    );
    this.items.set(updated);
    this.saveToStorage();
  }

  clear(): void {
    this.items.set([]);
    this.saveToStorage();
  }

  private loadFromStorage(): CartItem[] {
    try {
      const data = sessionStorage.getItem(this.STORAGE_KEY);
      return data ? JSON.parse(data) : [];
    } catch {
      return [];
    }
  }

  private saveToStorage(): void {
    try {
      sessionStorage.setItem(this.STORAGE_KEY, JSON.stringify(this.items()));
    } catch { }
  }
}
