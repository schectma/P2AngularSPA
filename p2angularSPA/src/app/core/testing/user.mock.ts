import { User } from "../models/user.model";

export const MOCK_USER: User = {
  username: "weather-fan",
  password: "mock-password",
  savedLocations: [],
};

const DEFAULT_USER: User = {
  username: "test-user",
  password: "test-password",
  savedLocations: [],
};

export function createUserStub(overrides: Partial<User> = {}): User {
  return { ...DEFAULT_USER, ...overrides };
}