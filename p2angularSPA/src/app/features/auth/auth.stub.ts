import type { LoginRequest, User, AuthResponse } from './models/auth.model';
import {MOCK_LOGIN_REQUEST, MOCK_AUTH_USER} from './auth.mock';

export function createLoginRequestStub(overrides?: Partial<LoginRequest>): LoginRequest {
    return {
        ...MOCK_LOGIN_REQUEST,
        ...overrides,
    };
}

export function createAuthUserStub(overrides: Partial<User>): User {
    return {
        ...MOCK_AUTH_USER,
        ...overrides,
    };
}

export function createAuthResponseStub(overrides: Partial<AuthResponse>): AuthResponse {
    return {
        user: overrides.user ?? MOCK_AUTH_USER,
    };
}