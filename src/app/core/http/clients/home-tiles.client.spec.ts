import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';
import { HomeTilesClient } from './home-tiles.client';
import { Tile } from '../../../domain/models/tile.model';
import { environment } from '../../../../environments/environment';

describe('HomeTilesClient', () => {
  let client: HomeTilesClient;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        HomeTilesClient
      ]
    });
    client = TestBed.inject(HomeTilesClient);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should be created', () => {
    expect(client).toBeTruthy();
  });

  it('should fetch tiles from API Gateway', () => {
    const mockTiles: Tile[] = [
      {
        id: '1',
        title: 'Test Tile',
        description: 'Test Description',
        icon: '📝',
        url: '/test',
        order: 1
      }
    ];

    client.getTiles().subscribe(tiles => {
      expect(tiles).toEqual(mockTiles);
      expect(tiles.length).toBe(1);
    });

    const req = httpMock.expectOne(`${environment.apiBaseUrl}/api/home/tiles`);
    expect(req.request.method).toBe('GET');
    req.flush(mockTiles);
  });

  it('should handle error when API fails', () => {
    client.getTiles().subscribe({
      next: () => fail('should have failed'),
      error: (error) => {
        expect(error.status).toBe(500);
      }
    });

    const req = httpMock.expectOne(`${environment.apiBaseUrl}/api/home/tiles`);
    req.flush('Server error', { status: 500, statusText: 'Internal Server Error' });
  });
});

