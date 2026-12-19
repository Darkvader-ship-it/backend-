describe('config start-up validation', () => {
  const original = process.env;

  afterEach(() => {
    process.env = original;
    jest.resetModules();
  });

  it('rejects EXCHANGE_RATE_CACHE_TTL_SECONDS <= 0 at load time', () => {
    process.env = { ...original, EXCHANGE_RATE_CACHE_TTL_SECONDS: '0' };
    jest.isolateModules(() => {
      expect(() => require('@/config/config')).toThrow(
        'EXCHANGE_RATE_CACHE_TTL_SECONDS must be greater than 0',
      );
    });
  });

  it('loads with the default cache TTL', () => {
    process.env = { ...original };
    delete process.env.EXCHANGE_RATE_CACHE_TTL_SECONDS;
    jest.isolateModules(() => {
      const { config } = require('@/config/config');
      expect(config.exchangeRate.cacheTtlSeconds).toBe(60);
    });
  });
});
