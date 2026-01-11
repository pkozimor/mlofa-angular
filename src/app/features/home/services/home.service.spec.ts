import { TestBed } from '@angular/core/testing';
import { of, throwError } from 'rxjs';
import { HomeService } from './home.service';
import { HomeTilesClient } from '../../../core/http/clients/home-tiles.client';
import { Tile } from '../../../domain/models/tile.model';

describe('HomeService', () => {
  let service: HomeService;
  let clientSpy: jasmine.SpyObj<HomeTilesClient>;

  const mockTiles: Tile[] = [
    {
      id: '1',
      title: 'Tile 1',
      description: 'Description 1',
      icon: '📝',
      url: '/tile1',
      order: 1
    },
    {
      id: '2',
      title: 'Tile 2',
      description: 'Description 2',
      icon: '📊',
      url: '/tile2',
      order: 2
    }
  ];

  beforeEach(() => {
    const spy = jasmine.createSpyObj('HomeTilesClient', ['getTiles']);

    TestBed.configureTestingModule({
      providers: [
        HomeService,
        { provide: HomeTilesClient, useValue: spy }
      ]
    });

    service = TestBed.inject(HomeService);
    clientSpy = TestBed.inject(HomeTilesClient) as jasmine.SpyObj<HomeTilesClient>;
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should return tiles from client', (done) => {
    clientSpy.getTiles.and.returnValue(of(mockTiles));

    service.getTiles().subscribe(tiles => {
      expect(tiles).toEqual(mockTiles);
      expect(clientSpy.getTiles).toHaveBeenCalledTimes(1);
      done();
    });
  });

  it('should propagate errors from client', (done) => {
    const errorResponse = new Error('Network error');
    clientSpy.getTiles.and.returnValue(throwError(() => errorResponse));

    service.getTiles().subscribe({
      next: () => fail('should have failed'),
      error: (error) => {
        expect(error).toEqual(errorResponse);
        done();
      }
    });
  });
});

