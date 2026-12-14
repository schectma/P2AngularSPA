import type { LoginRequest, User, AuthResponse } from './models/auth.model';

export const MOCK_LOGIN_REQUEST: LoginRequest = {
    username: 'test-user',
    password: 'test-passoword',
};

export const MOCK_AUTH_USER: User = {
    username: 'test-user',
};

export const MOCK_AUTH_RESPONSE: AuthResponse = {
    user: MOCK_AUTH_USER
};