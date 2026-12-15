import { TestBed } from '@angular/core/testing';
import { USERS_STORAGE_KEY, UserService } from './user.service';
import { createUserStub } from '../testing/user.mock';
import { stubLocalStorage } from '../testing/local-storage.stub';
import { MOCK_LOCATIONS } from '../mocks/location.mock';

describe('UserService', () => {
  let service: UserService;

  beforeEach(() => {
    stubLocalStorage();
    service = TestBed.inject(UserService);
  });

  it('starts with the demo account when nothing is stored', () => {
    expect(service.find('demo')).toEqual({
      username: 'demo',
      password: 'password',
      savedLocations: [],
    });
  });

  it('returns undefined for an unknown user', () => {
    expect(service.find('nobody')).toBeUndefined();
  });

  it('saves a new user to localStorage and keeps the demo account', () => {
    const user = createUserStub();

    service.save(user);

    expect(service.find(user.username)).toEqual(user);
    expect(service.find('demo')).toBeDefined();
    expect(JSON.parse(localStorage.getItem(USERS_STORAGE_KEY)!)).toHaveLength(2);
  });

   it('saves a new user with saved locations to localStorage', () => {
    const savedLocations = [MOCK_LOCATIONS[0]];
    const user = createUserStub({ savedLocations });

    service.save(user);
    expect(service.find(user.username)).toEqual(user);

    const storedUsers = JSON.parse(localStorage.getItem(USERS_STORAGE_KEY)!);

    expect(storedUsers).toContainEqual(user);
    expect(service.find('demo')?.savedLocations).toEqual([]);
  })

  it('creates a user stub with supplied saved locations', () => {
    const savedLocations = [MOCK_LOCATIONS[0]];

    expect(createUserStub({ savedLocations })).toEqual({
      username: 'test-user',
      password: 'test-password',
      savedLocations: [MOCK_LOCATIONS[0]],
    });
  });

  it('replaces the stored user when saving the same username, so locations stay with that user', () => {
    const user = createUserStub();
    service.save(user);

    service.save({ ...user, savedLocations: [MOCK_LOCATIONS[0]] });

    expect(service.find(user.username)?.savedLocations).toEqual([MOCK_LOCATIONS[0]]);
    expect(JSON.parse(localStorage.getItem(USERS_STORAGE_KEY)!)).toHaveLength(2);
  });

  it('drops malformed stored users', () => {
    localStorage.setItem(
      USERS_STORAGE_KEY,
      JSON.stringify([{ username: 'bad' }, createUserStub()]),
    );

    expect(service.find('bad')).toBeUndefined();
    expect(service.find('test-user')).toBeDefined();
  });

  it('falls back to the demo account when storage holds invalid JSON', () => {
    localStorage.setItem(USERS_STORAGE_KEY, 'not json');

    expect(() => service.find('demo')).toThrow(SyntaxError);
  });
  
  it('throws an error when localStorage cannot save users', () => {
    vi.spyOn(localStorage, 'setItem').mockImplementation(() => {
      throw new Error('Storage unavailable');
    });
    expect(() => service.save(createUserStub())).toThrow('Storage unavailable');
  });
  
  it('throws an error when localStorage cannot retrieve users', () => {
    vi.spyOn(localStorage, 'getItem').mockImplementation(() => {
      throw new Error('Storage unavailable');
    });
    expect(() => service.find('demo')).toThrow('Storage unavailable');
  });
});
