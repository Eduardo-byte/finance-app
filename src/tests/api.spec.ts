import { callEdgeFunction } from '../services/api';

jest.mock('../services/supabase', () => ({
  supabase: {
    auth: {
      getSession: jest.fn().mockResolvedValue({
        data: {
          session: {
            access_token: 'mock-token',
            refresh_token: 'mock-refresh',
          },
        },
        error: null,
      }),
    },
  },
}));

describe('callEdgeFunction', () => {
  let fetchSpy: jest.SpyInstance;

  beforeEach(() => {
    process.env.EXPO_PUBLIC_BACKEND_URL = 'http://localhost:3000';
    fetchSpy = jest.spyOn(global, 'fetch').mockImplementation(() =>
      Promise.resolve({
        ok: true,
        text: () => Promise.resolve(JSON.stringify({ success: true, data: 'some-data' })),
      } as any)
    );
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('should successfully make a request to the backend', async () => {
    const result = await callEdgeFunction('manage-accounts', 'GET');

    expect(fetchSpy).toHaveBeenCalledWith('http://localhost:3000/accounts', {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': 'Bearer mock-token',
      },
      body: undefined,
    });

    expect(result).toEqual({ success: true, data: 'some-data' });
  });

  it('should throw an error if backend returns a non-ok response', async () => {
    fetchSpy.mockImplementation(() =>
      Promise.resolve({
        ok: false,
        text: () => Promise.resolve(JSON.stringify({ error: 'Unauthorized user action' })),
        status: 403,
      } as any)
    );

    await expect(callEdgeFunction('manage-accounts', 'GET')).rejects.toThrow('Unauthorized user action');
  });
});