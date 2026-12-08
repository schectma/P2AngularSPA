export interface LoginRequest{
    username: string;
    password: string;
}

export interface User{
    id: number;
    username: string;
    name: string;
}

export interface AuthResponse{
    user: User;
}