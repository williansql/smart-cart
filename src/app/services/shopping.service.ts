import { Injectable, signal, computed, effect, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { ShoppingList, ShoppingItem, Category } from '../models/shopping.model';
import { AuthService } from './auth.service';

@Injectable({ providedIn: 'root' })
export class ShoppingService {
  categories = signal<Category[]>([
    { id: '1', name: 'Mercado', icon: 'shopping_cart', color: 'bg-blue-500' },
    { id: '2', name: 'Construção', icon: 'build', color: 'bg-orange-500' },
    { id: '3', name: 'Eletrônicos', icon: 'devices', color: 'bg-purple-500' },
    { id: '4', name: 'Casa', icon: 'home', color: 'bg-green-500' }
  ]);

  lists = signal<ShoppingList[]>([]);
  private authService = inject(AuthService);
  private http = inject(HttpClient); // Ready for real backend

  // Mock data storage
  private mockLists: ShoppingList[] = [];

  constructor() {
    effect(() => {
      const user = this.authService.currentUser();
      if (user) {
        this.fetchLists();
      } else {
        this.lists.set([]);
        this.mockLists = [];
      }
    });
  }

  private async fetchLists() {
    // Simulate HTTP GET /api/lists
    await this.delay();
    this.lists.set([...this.mockLists]);
  }

  private delay(ms = 300) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  getCategory(id: string): Category | undefined {
    return this.categories().find(c => c.id === id);
  }

  getList(id: string) {
    return computed(() => this.lists().find(l => l.id === id));
  }

  async addList(name: string, categoryId: string) {
    const user = this.authService.currentUser();
    if (!user) return;

    // Simulate HTTP POST /api/lists
    await this.delay();
    
    const newList: ShoppingList = {
      id: 'list-' + Math.random().toString(36).substring(7),
      name,
      categoryId,
      userId: user.id,
      status: 'OPEN',
      totalValue: 0,
      createdAt: new Date().toISOString(),
      items: []
    };

    this.mockLists = [newList, ...this.mockLists];
    this.lists.set([...this.mockLists]);
  }

  async updateList(id: string, name: string, categoryId: string) {
    // Simulate HTTP PUT /api/lists/{id}
    await this.delay();
    
    this.mockLists = this.mockLists.map(list => 
      list.id === id ? { ...list, name, categoryId } : list
    );
    this.lists.set([...this.mockLists]);
  }

  async deleteList(id: string) {
    // Simulate HTTP DELETE /api/lists/{id}
    await this.delay();
    
    this.mockLists = this.mockLists.filter(list => list.id !== id);
    this.lists.set([...this.mockLists]);
  }

  async toggleListStatus(id: string, currentStatus: string) {
    // Simulate HTTP PATCH /api/lists/{id}/status
    await this.delay();
    
    const newStatus = currentStatus === 'OPEN' ? 'FINISHED' : 'OPEN';
    this.mockLists = this.mockLists.map(list => 
      list.id === id ? { ...list, status: newStatus } : list
    );
    this.lists.set([...this.mockLists]);
  }

  async addItem(listId: string, name: string, quantity: number, unitPrice: number) {
    // Simulate HTTP POST /api/lists/{listId}/items
    await this.delay();
    
    const newItem: ShoppingItem = {
      id: 'item-' + Math.random().toString(36).substring(7),
      name,
      quantity,
      unitPrice,
      totalPrice: quantity * unitPrice,
      purchased: false,
      createdAt: new Date().toISOString()
    };

    this.mockLists = this.mockLists.map(list => {
      if (list.id === listId) {
        return { ...list, items: [...list.items, newItem] };
      }
      return list;
    });
    this.recalculateTotal(listId);
  }

  async toggleItem(listId: string, item: ShoppingItem) {
    // Simulate HTTP PATCH /api/lists/{listId}/items/{itemId}/toggle
    await this.delay();
    
    this.mockLists = this.mockLists.map(list => {
      if (list.id === listId) {
        const updatedItems = list.items.map(i => 
          i.id === item.id ? { ...i, purchased: !i.purchased } : i
        );
        return { ...list, items: updatedItems };
      }
      return list;
    });
    this.recalculateTotal(listId);
  }

  async updateItem(listId: string, itemId: string, name: string, quantity: number, unitPrice: number) {
    // Simulate HTTP PUT /api/lists/{listId}/items/{itemId}
    await this.delay();
    
    this.mockLists = this.mockLists.map(list => {
      if (list.id === listId) {
        const updatedItems = list.items.map(i => 
          i.id === itemId ? { ...i, name, quantity, unitPrice, totalPrice: quantity * unitPrice } : i
        );
        return { ...list, items: updatedItems };
      }
      return list;
    });
    this.recalculateTotal(listId);
  }

  async deleteItem(listId: string, itemId: string) {
    // Simulate HTTP DELETE /api/lists/{listId}/items/{itemId}
    await this.delay();
    
    this.mockLists = this.mockLists.map(list => {
      if (list.id === listId) {
        const updatedItems = list.items.filter(i => i.id !== itemId);
        return { ...list, items: updatedItems };
      }
      return list;
    });
    this.recalculateTotal(listId);
  }

  private recalculateTotal(listId: string) {
    this.mockLists = this.mockLists.map(list => {
      if (list.id === listId) {
        const totalValue = list.items
          .filter(i => i.purchased)
          .reduce((sum, item) => sum + item.totalPrice, 0);
        return { ...list, totalValue };
      }
      return list;
    });
    this.lists.set([...this.mockLists]);
  }
}
