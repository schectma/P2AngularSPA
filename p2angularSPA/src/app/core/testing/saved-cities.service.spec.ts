import { TestBed } from '@angular/core/testing';
import { AuthService } from '../../features/auth/services/auth.service';
import type { GeoLocation } from '../models/location.model';
import { SAVED_CITIES_KEY_PREFIX, SavedCitiesService } from '../services/saved-cities.service';
import { stubLocalStorage } from './local-storage.stub';

const BOSTON: GeoLocation = {
  id: 1,
  name: 'Boston',
  country: 'United States',
  latitude: 42.36,
  longitude: -71.06,
  postcodes: [],
};
const PARIS: GeoLocation = { ...BOSTON, id: 2, name: 'Paris', country: 'France' };
const DEMO_KEY = SAVED_CITIES_KEY_PREFIX + 'demo';

describe('SavedCitiesService', () => {
  beforeEach(() => {
    stubLocalStorage();
    sessionStorage.clear();
  });

  function logIn(): void {
    TestBed.inject(AuthService).login({ username: 'demo', password: 'password' }).subscribe();
  }

  it('saves cities for the logged-in user and skips duplicates', () => {
    logIn();
    const service = TestBed.inject(SavedCitiesService);

    service.add(BOSTON);
    service.add(PARIS);
    service.add(BOSTON);

    expect(service.cities()).toEqual([BOSTON, PARIS]);
    expect(service.isSaved(BOSTON.id)).toBe(true);
    expect(JSON.parse(localStorage.getItem(DEMO_KEY)!)).toEqual([BOSTON, PARIS]);
  });

  it('removes a saved city', () => {
    logIn();
    const service = TestBed.inject(SavedCitiesService);
    service.add(BOSTON);
    service.add(PARIS);

    service.remove(BOSTON.id);

    expect(service.cities()).toEqual([PARIS]);
    expect(JSON.parse(localStorage.getItem(DEMO_KEY)!)).toEqual([PARIS]);
  });

  it('keeps the list and reports an error when storage rejects the write, then clears it once a write works', () => {
    logIn();
    const service = TestBed.inject(SavedCitiesService);
    const setItem = vi.spyOn(localStorage, 'setItem').mockImplementation(() => {
      throw new DOMException('Quota exceeded', 'QuotaExceededError');
    });

    service.add(BOSTON);

    expect(service.cities()).toEqual([BOSTON]);
    expect(service.storageError()).toContain('could not be stored');

    setItem.mockRestore();
    service.add(PARIS);

    expect(service.storageError()).toBe('');
    expect(JSON.parse(localStorage.getItem(DEMO_KEY)!)).toEqual([BOSTON, PARIS]);
  });

  it('loads cities saved in an earlier visit', () => {
    localStorage.setItem(DEMO_KEY, JSON.stringify([BOSTON]));
    logIn();

    expect(TestBed.inject(SavedCitiesService).cities()).toEqual([BOSTON]);
  });

  it('hides the list after logout and restores it after logging back in', () => {
    logIn();
    const service = TestBed.inject(SavedCitiesService);
    service.add(BOSTON);

    TestBed.inject(AuthService).logout().subscribe();
    expect(service.cities()).toEqual([]);

    logIn();
    expect(service.cities()).toEqual([BOSTON]);
  });

  it('does not save anything while logged out', () => {
    const service = TestBed.inject(SavedCitiesService);

    service.add(BOSTON);

    expect(service.cities()).toEqual([]);
    expect(localStorage.length).toBe(0);
  });

  it.each([
    ['invalid JSON', 'not json'],
    ['a non-array', '{"id":1}'],
  ])('treats %s in storage as an empty list', (_label, stored) => {
    localStorage.setItem(DEMO_KEY, stored);
    logIn();

    expect(TestBed.inject(SavedCitiesService).cities()).toEqual([]);
  });

  it('drops malformed entries but keeps valid ones', () => {
    localStorage.setItem(DEMO_KEY, JSON.stringify([BOSTON, { id: 'x', name: 3 }]));
    logIn();

    expect(TestBed.inject(SavedCitiesService).cities()).toEqual([BOSTON]);
  });
});
