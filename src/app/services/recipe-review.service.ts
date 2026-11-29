import {HttpClient, HttpHeaders} from '@angular/common/http';
import {DestroyRef, inject, Injectable, PLATFORM_ID, signal} from '@angular/core';
import {isPlatformBrowser} from '@angular/common';
import {interval, Observable, Subscription} from 'rxjs';
import {tap} from 'rxjs/operators';
import {environment} from 'src/environments/environment';
import {Item} from '../models/item.model';
import {PendingRecipe} from '../models/pending-recipe.model';
import {SettingsService} from './settings.service';
import {WindowService} from './window.service';

export const RECIPE_ADMIN_KEY_STORAGE = 'home-page-recipe-admin-key';

/**
 * Reviews recipes submitted through add-recipe. Everything here needs the recipe admin key, which is
 * typed into Settings and kept in this browser only; without it the feature stays hidden.
 */
@Injectable({providedIn: 'root'})
export class RecipeReviewService {
  private http = inject(HttpClient);
  private windowService = inject(WindowService);
  private settingsService = inject(SettingsService);
  private isBrowser = isPlatformBrowser(inject(PLATFORM_ID));
  private url = `${environment.homePageApiUrl}/recipe/pending`;
  private poll?: Subscription;

  private readonly key = signal<string>(this.windowService.getItem(RECIPE_ADMIN_KEY_STORAGE, ''));
  // recipes waiting for review, shown as the header badge
  readonly pendingCount = signal(0);

  constructor() {
    inject(DestroyRef).onDestroy(() => this.poll?.unsubscribe());
    this.settingsService.settingsReset.subscribe(() => this.setAdminKey(''));
    this.startPolling();
  }

  get adminKey(): string {
    return this.key();
  }

  get hasAdminKey(): boolean {
    return this.key().length > 0;
  }

  setAdminKey(value: string): void {
    this.key.set(value.trim());
    this.windowService.setItem(new Item(RECIPE_ADMIN_KEY_STORAGE, this.key()));
    this.startPolling();
  }

  refreshCount(): void {
    if (!this.hasAdminKey) {
      this.pendingCount.set(0);
      return;
    }
    this.http.get<{pending: number}>(`${this.url}/count`, {headers: this.headers()}).subscribe({
      next: result => this.pendingCount.set(result.pending),
      // a wrong key or a sleeping API shouldn't leave a stale badge up
      error: () => this.pendingCount.set(0),
    });
  }

  getRecipes(): Observable<PendingRecipe[]> {
    return this.http.get<PendingRecipe[]>(this.url, {headers: this.headers()});
  }

  approve(id: number): Observable<PendingRecipe> {
    return this.http.post<PendingRecipe>(`${this.url}/${id}/approve`, null, {headers: this.headers()})
      .pipe(tap(() => this.refreshCount()));
  }

  reject(id: number): Observable<void> {
    return this.http.delete<void>(`${this.url}/${id}`, {headers: this.headers()})
      .pipe(tap(() => this.refreshCount()));
  }

  // checks on load, then on the dashboard's refresh rate
  private startPolling(): void {
    this.poll?.unsubscribe();
    this.pendingCount.set(0);
    if (!this.isBrowser || !this.hasAdminKey) {
      return;
    }
    const everyMs = Math.max(1, this.settingsService.refreshRate) * 60 * 1000;
    this.refreshCount();
    this.poll = interval(everyMs).subscribe(() => this.refreshCount());
  }

  private headers(): HttpHeaders {
    return new HttpHeaders({'X-API-Key': this.key()});
  }
}
