import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { Tile } from '../../../domain/models/tile.model';
import { HomeService } from '../services/home.service';

/**
 * Komponent strony Home wyświetlający kafelki aplikacji.
 * Obsługuje stany: loading, error, empty, success.
 */
@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './home.component.html',
  styleUrl: './home.component.scss'
})
export class HomeComponent implements OnInit {
  tiles = signal<Tile[]>([]);
  loading = signal<boolean>(true);
  error = signal<string | null>(null);

  constructor(
    private readonly homeService: HomeService,
    private readonly router: Router
  ) {}

  ngOnInit(): void {
    this.loadTiles();
  }

  /**
   * Pobiera kafelki z backendu i obsługuje stany loading/error.
   */
  private loadTiles(): void {
    this.loading.set(true);
    this.error.set(null);

    this.homeService.getTiles().subscribe({
      next: (tiles) => {
        this.tiles.set(tiles.sort((a, b) => a.order - b.order));
        this.loading.set(false);
      },
      error: (err) => {
        console.error('Failed to load tiles:', err);
        this.error.set('Nie udało się załadować kafelków. Spróbuj ponownie później.');
        this.loading.set(false);
      }
    });
  }

  /**
   * Obsługuje kliknięcie w kafelek i nawigację.
   * @param tile Kliknięty kafelek
   */
  onTileClick(tile: Tile): void {
    this.router.navigateByUrl(tile.url);
  }

  /**
   * Ponowne ładowanie kafelków (dla przycisku retry).
   */
  retry(): void {
    this.loadTiles();
  }
}

