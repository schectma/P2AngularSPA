import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';

import{
    LoginRequest,
    AuthResponse,
    User
} from '../models/auth.model';

@Injectable({
    providedIn: 'root'
})
export class AuthService{
    private http = inject(HttpClient);
    private apiUrl = 'https://localhost:8080/api/auth';
    currentUser = signal<User | null>(null);

    //Login for an existing user
    login(credentials: LoginRequest): Observable<AuthResponse>{
        return this.http.post<AuthResponse>(
            `${this.apiUrl}/login`,
            credentials,
            {withCredentials: true}
        ).pipe(tap(response => {
            this.currentUser.set(response.user);
        })
    );
    }

    //Check if the user has an active session
    checkSession(): Observable<AuthResponse> {
        return this.http.get<AuthResponse>(
            `${this.apiUrl}/me`,
            {withCredentials: true}
        ).pipe(
            tap(response => {
                this.currentUser.set(response.user);
            })
        );
    }
        
    //Logout for the current user
    logout(): Observable<void> {
        return this.http.post<void>(
            `${this.apiUrl}/logout`,
            {},
            {withCredentials: true}
        ).pipe(
            tap(() => {
                this.currentUser.set(null);
            })
        );
    }
}
