import { TestBed } from '@angular/core/testing';
import { describe, it, expect, beforeEach } from 'vitest';
import { firstValueFrom } from 'rxjs';

import { UserService } from './user.service';
import { MOCK_USERS } from '../../../core/mocks/users-mock';

describe('UserService', () => {
  let service: UserService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [UserService],
    });

    service = TestBed.inject(UserService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should retrieve a user profile successfully', async () => {
    const result = await firstValueFrom(service.getProfile(1));

    expect(result).not.toBeNull();
    expect(result?.id).toBe(1);
    expect(result?.username).toBe('demo');
    expect(result?.email).toBe('demo@example.com');
    expect(result?.firstName).toBe('Demo');
    expect(result?.lastName).toBe('User');
  });

  it('should retrieve the correct user based on ID', async () => {
    const result = await firstValueFrom(service.getProfile(2));

    expect(result?.username).toBe('johndoe');
    expect(result?.firstName).toBe('John');
  });

  it('should return null when a user does not exist', async () => {
    const result = await firstValueFrom(service.getProfile(999));

    expect(result).toBeNull();
  });

  it('should reject a user ID of zero', async () => {
    await expect(firstValueFrom(service.getProfile(0))).rejects.toThrow(
      'A valid user ID is required.',
    );
  });

  it('should reject a negative user ID', async () => {
    await expect(firstValueFrom(service.getProfile(-1))).rejects.toThrow(
      'A valid user ID is required.',
    );
  });

  it('should reject a non-integer user ID', async () => {
    await expect(firstValueFrom(service.getProfile(1.5))).rejects.toThrow(
      'A valid user ID is required.',
    );
  });

  it('should contain mock user records', () => {
    expect(MOCK_USERS.length).toBeGreaterThan(0);
  });
});
