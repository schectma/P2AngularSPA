export interface MockUserProfile {
  id: number;
  username: string;
  email: string;
  firstName: string;
  lastName: string;
  createdAt: string;
  updatedAt: string;
}

export const MOCK_USERS: MockUserProfile[] = [
  {
    id: 1,
    username: 'demo',
    email: 'demo@example.com',
    firstName: 'Demo',
    lastName: 'User',
    createdAt: '2026-01-15T10:30:00.000Z',
    updatedAt: '2026-02-20T14:45:00.000Z',
  },
  {
    id: 2,
    username: 'johndoe',
    email: 'john@example.com',
    firstName: 'John',
    lastName: 'Doe',
    createdAt: '2026-02-01T09:00:00.000Z',
    updatedAt: '2026-03-10T12:00:00.000Z',
  },
  {
    id: 3,
    username: 'janedoe',
    email: 'jane@example.com',
    firstName: 'Jane',
    lastName: 'Doe',
    createdAt: '2026-03-01T08:15:00.000Z',
    updatedAt: '2026-03-15T16:30:00.000Z',
  },
];
