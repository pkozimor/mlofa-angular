import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { Tile } from '../../../domain/models/tile.model';

/**
 * Klient HTTP do komunikacji z home-service przez API Gateway.
 * Obsługuje endpointy związane z kafelkami aplikacji.
 */
@Injectable({
  providedIn: 'root'
})
export class HomeTilesClient {
  private readonly baseUrl = `${environment.apiBaseUrl}/api/home`;

  constructor(private readonly http: HttpClient) {}

  /**
   * Pobiera listę kafelków aplikacji.
   * @returns Observable z tablicą kafelków
   */
  getTiles(): Observable<Tile[]> {
    return this.http.get<Tile[]>(`${this.baseUrl}/tiles`);
  }
}

