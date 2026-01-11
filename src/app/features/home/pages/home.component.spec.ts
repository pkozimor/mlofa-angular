import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { of, throwError } from 'rxjs';
import { HomeComponent } from './home.component';
import { HomeService } from '../services/home.service';
import { Tile } from '../../../domain/models/tile.model';

describe('HomeComponent', () => {
  let component: HomeComponent;
  let fixture: ComponentFixture<HomeComponent>;
  let homeServiceSpy: jasmine.SpyObj<HomeService>;
  let routerSpy: jasmine.SpyObj<Router>;

  const mockTiles: Tile[] = [
    {
      id: '1',
      title: 'Test Tile',
      description: 'Test Description',
      icon: '📝',
      url: '/test',
      order: 1
    },
    {
      id: '2',
      title: 'Second Tile',
      description: 'Second Description',
      icon: '📊',
      url: '/second',
      order: 0
    }
  ];

  beforeEach(async () => {
    const serviceSpy = jasmine.createSpyObj('HomeService', ['getTiles']);
    const rSpy = jasmine.createSpyObj('Router', ['navigateByUrl']);

    await TestBed.configureTestingModule({
      imports: [HomeComponent],
      providers: [
        { provide: HomeService, useValue: serviceSpy },
        { provide: Router, useValue: rSpy }
      ]
    }).compileComponents();

    homeServiceSpy = TestBed.inject(HomeService) as jasmine.SpyObj<HomeService>;
    routerSpy = TestBed.inject(Router) as jasmine.SpyObj<Router>;
    fixture = TestBed.createComponent(HomeComponent);
    component = fixture.componentInstance;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should load tiles on init', () => {
    homeServiceSpy.getTiles.and.returnValue(of(mockTiles));

    fixture.detectChanges();

    expect(homeServiceSpy.getTiles).toHaveBeenCalled();
    expect(component.tiles().length).toBe(2);
    expect(component.loading()).toBe(false);
    expect(component.error()).toBeNull();
  });

  it('should sort tiles by order', () => {
    homeServiceSpy.getTiles.and.returnValue(of(mockTiles));

    fixture.detectChanges();

    const tiles = component.tiles();
    expect(tiles[0].id).toBe('2'); // order: 0
    expect(tiles[1].id).toBe('1'); // order: 1
  });

  it('should handle error when loading tiles fails', () => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const consoleErrorSpy = spyOn(console as any, 'error');
    const errorMessage = 'Network error';
    homeServiceSpy.getTiles.and.returnValue(throwError(() => new Error(errorMessage)));

    fixture.detectChanges();

    expect(component.loading()).toBe(false);
    expect(component.error()).toBeTruthy();
    expect(component.tiles().length).toBe(0);
    expect(consoleErrorSpy).toHaveBeenCalled();
  });

  it('should navigate when tile is clicked', () => {
    homeServiceSpy.getTiles.and.returnValue(of(mockTiles));
    fixture.detectChanges();

    const tile = mockTiles[0];
    component.onTileClick(tile);

    expect(routerSpy.navigateByUrl).toHaveBeenCalledWith(tile.url);
  });

  it('should retry loading tiles', () => {
    homeServiceSpy.getTiles.and.returnValue(of(mockTiles));

    fixture.detectChanges();
    expect(homeServiceSpy.getTiles).toHaveBeenCalledTimes(1);

    component.retry();
    expect(homeServiceSpy.getTiles).toHaveBeenCalledTimes(2);
  });

  it('should show loading state initially', () => {
    homeServiceSpy.getTiles.and.returnValue(of(mockTiles));

    expect(component.loading()).toBe(true);
  });
});

