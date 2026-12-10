import { Injectable, computed, inject, signal } from '@angular/core';
import { Observable, of, throwError } from 'rxjs';

import{
    LoginRequest,
    AuthResponse,
    User
} from '../models/auth.model';
import { UserService } from '../../../core/services/user.service';

export const SESSION_STORAGE_KEY = 'city-weather.user';

@Injectable({
    providedIn: 'root'
})
export class AuthService{
    private readonly users = inject(UserService);

    // Restored from sessionStorage so a page refresh keeps the user logged in until the tab closes.
    currentUser = signal<User | null>(readStoredUser(this.users));
    isLoggedIn = computed(() => this.currentUser() !== null);

    // The project has no backend (see the project brief), so login checks the users stored in the browser.
    login(credentials: LoginRequest): Observable<AuthResponse>{
        const account = this.users.find(credentials.username);
        if (!account || account.password !== credentials.password) {
            return throwError(() => new Error('Invalid username or password'));
        }
        const user: User = { username: account.username };
        this.setUser(user);
        return of({ user });
    }

    //Check if the user has an active session
    checkSession(): Observable<AuthResponse> {
        const user = this.currentUser();
        if (!user) {
            return throwError(() => new Error('No active session'));
        }
        const account = this.users.find(user.username);
        return account ? of({ user }) : throwError(() => new Error('No active session'));
    }

    //Logout for the current user
    logout(): Observable<void> {
        this.setUser(null);
        return of(undefined);
    }

    private setUser(user: User | null): void {
        this.currentUser.set(user);
        if (user) {
            sessionStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(user));
        } else {
            sessionStorage.removeItem(SESSION_STORAGE_KEY);
        }
    }
}

// Storage can be edited by hand, so anything malformed is treated as logged out.
function readStoredUser(users: UserService): User | null {
    try {
        const value: unknown = JSON.parse(sessionStorage.getItem(SESSION_STORAGE_KEY) ?? 'null');
        if (
            typeof value === 'object' && value !== null &&
            typeof (value as User).username === 'string'
        ) {
            const username = (value as User).username;
            if (users.find(username)) {
                return { username };
            }
            sessionStorage.removeItem(SESSION_STORAGE_KEY);
        }
    } catch {
        // Invalid JSON falls through to logged out.
    }
    return null;
}
