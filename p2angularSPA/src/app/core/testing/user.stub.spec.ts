import { describe, expect, it } from "vitest";
import { MOCK_USER, createUserStub } from "./user.mock";

describe("User test data", () => {
  it("provides a mock user with a username, password and no saved locations", () => {
    expect(MOCK_USER).toEqual({
      username: "weather-fan",
      password: "mock-password",
      savedLocations: [],
    });
  });

  it("creates a user stub with predictable defaults", () => {
    expect(createUserStub()).toEqual({
      username: "test-user",
      password: "test-password",
      savedLocations: [],
    });
  });

  it("applies partial overrides while preserving other defaults", () => {
    expect(createUserStub({ username: "custom-user" })).toEqual({
      username: "custom-user",
      password: "test-password",
      savedLocations: [],
    });
  });
});
