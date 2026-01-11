import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { Tile } from '../../../domain/models/tile.model';
import { HomeTilesClient } from '../../../core/http/clients/home-tiles.client';

/**
 * Serwis zarządzający logiką biznesową strony Home.
 * Deleguje wywołania HTTP do klienta i może dodawać dodatkową logikę.
 */
@Injectable({
  providedIn: 'root'
})
export class HomeService {
  constructor(private readonly homeTilesClient: HomeTilesClient) {}

  /**
   * Pobiera kafelki aplikacji, posortowane według pola `order`.
   * @returns Observable z posortowaną tablicą kafelków
   */
  getTiles(): Observable<Tile[]> {
    return this.homeTilesClient.getTiles();
  }
}

