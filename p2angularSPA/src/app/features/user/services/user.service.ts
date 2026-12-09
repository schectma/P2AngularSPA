import { Injectable } from '@angular/core';
import { delay, map, Observable, of, throwError } from 'rxjs';

import { MOCK_USERS } from '../../../core/mocks/users-mock';
import type { UserProfile } from '../models/user-profile.model';

@Injectable({
  providedIn: 'root',
})
export class UserService {

  getProfile(userId: number): Observable<UserProfile | null> {
    if (!Number.isInteger(userId) || userId <= 0) {
      return throwError(
        () => new Error('A valid user ID is required.')
      );
    }

    return of(MOCK_USERS).pipe(
      delay(500),
      map((users) => {
        const user = users.find((profile) => profile.id === userId);

        if (!user) {
          return null;
        }

        return {
          ...user,
          createdAt: new Date(user.createdAt),
          updatedAt: new Date(user.updatedAt),
        };
      }),
    );
  }
}
