export interface LoginRequest{
    username: string;
    password: string;
}

// The logged-in user kept in the session. The password and saved locations stay in UserService.
export interface User{
    username: string;
}

export interface AuthResponse{
    user: User;
}