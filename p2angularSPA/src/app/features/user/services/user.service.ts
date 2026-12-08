import { Injectable, inject } from '@angular/core';
import { map, throwError } from 'rxjs';
import type { Observable } from 'rxjs';

import { ApiHttpService } from '../../../core/services/api-http.service';
import type { UserProfile } from '../models/user-profile.model';

export class InvalidUserProfileResponseError extends Error{
    override readonly name = 'InvalidUserProfileResponseError';

    constructor() {
        super('The profile service returned data in an unexpected format.');
    }
}

@Injectable({providedIn: 'root'})
export class UserService{
    private readonly apiHttp = inject(ApiHttpService);
    private readonly baseUrl = 'https://jsonplaceholder.typicode.com/users';

    getProfile(userId: number): Observable<UserProfile | null> {
        if(!Number.isInteger(userId) || userId <= 0){
            return throwError(() => new Error('A valid user ID is required.'));
        }

        return this.apiHttp.get<unknown>(`${this.baseUrl}/${userId}`)
                           .pipe(map((response) => {
                            if(typeof response === 'object' && response !== null &&
                                !Array.isArray(response) && Object.keys(response).length === 0
                            ) {
                                return null;
                            }
                            if(!isUserProfile(response)){
                                throw new InvalidUserProfileResponseError();
                            }
                            return response;
                           }),
                        );
    }
}