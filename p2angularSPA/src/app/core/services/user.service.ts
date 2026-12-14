import { Injectable } from '@angular/core';
import type { User } from '../models/user.model';

export const USERS_STORAGE_KEY = 'city-weather.users';

// The project has no backend, so users live in localStorage. This made-up demo account is
// seeded so the app can be used straight away: never put a real password here.
const DEMO_USER: User = { username: 'demo', password: 'password', savedLocations: [] };

@Injectable({ providedIn: 'root' })
export class UserService {
  find(username: string): User | undefined {
    return readUsers().find((user) => user.username === username);
  }

  // Adds the user, or replaces the stored user with the same username.
  save(user: User): void {
    const others = readUsers().filter((stored) => stored.username !== user.username);
    try {
      localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify([...others, user]));
    } catch {
      // Storage blocked or full: the change is lost, but the app keeps working for this visit.
    }
  }
}

// Storage can be edited by hand, so only well-formed users are kept.
function readUsers(): User[] {
  try {
    const value: unknown = JSON.parse(localStorage.getItem(USERS_STORAGE_KEY) ?? 'null');
    if (!Array.isArray(value)) return [DEMO_USER];
    return value.filter(isUser);
  } catch {
    return [DEMO_USER];
  }
}

function isUser(value: unknown): value is User {
  const user = value as User;
  return (
    typeof value === 'object' &&
    value !== null &&
    typeof user.username === 'string' &&
    typeof user.password === 'string' &&
    Array.isArray(user.savedLocations) &&
    user.savedLocations.every(
      (location) => typeof location === 'object' && location !== null
    )
  );
}
