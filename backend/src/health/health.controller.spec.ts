import { Test, TestingModule } from '@nestjs/testing';
import { HealthController } from './health.controller';
import {
    HealthCheckService,
    TypeOrmHealthIndicator,
    MemoryHealthIndicator,
    HealthCheckResult,
} from '@nestjs/terminus';

describe('HealthController', () => {
    let controller: HealthController;
    let healthCheckService: HealthCheckService;
    let dbHealthIndicator: TypeOrmHealthIndicator;
    let memoryHealthIndicator: MemoryHealthIndicator;

    const mockHealthCheckResult: HealthCheckResult = {
        status: 'ok',
        info: {
            database: { status: 'up' },
            memory_heap: { status: 'up' },
            memory_rss: { status: 'up' },
        },
        error: {},
        details: {
            database: { status: 'up' },
            memory_heap: { status: 'up' },
            memory_rss: { status: 'up' },
        },
    };

    const mockHealthCheckService = {
        check: jest.fn(),
    };

    const mockDbHealthIndicator = {
        pingCheck: jest.fn(),
    };

    const mockMemoryHealthIndicator = {
        checkHeap: jest.fn(),
        checkRSS: jest.fn(),
    };

    beforeEach(async () => {
        const module: TestingModule = await Test.createTestingModule({
            controllers: [HealthController],
            providers: [
                {
                    provide: HealthCheckService,
                    useValue: mockHealthCheckService,
                },
                {
                    provide: TypeOrmHealthIndicator,
                    useValue: mockDbHealthIndicator,
                },
                {
                    provide: MemoryHealthIndicator,
                    useValue: mockMemoryHealthIndicator,
                },
            ],
        }).compile();

        controller = module.get<HealthController>(HealthController);
        healthCheckService = module.get<HealthCheckService>(HealthCheckService);
        dbHealthIndicator = module.get<TypeOrmHealthIndicator>(
            TypeOrmHealthIndicator,
        );
        memoryHealthIndicator = module.get<MemoryHealthIndicator>(
            MemoryHealthIndicator,
        );
    });

    afterEach(() => {
        jest.clearAllMocks();
    });

    it('should be defined', () => {
        expect(controller).toBeDefined();
    });

    describe('check', () => {
        it('should return health check result with all services healthy', async () => {
            mockHealthCheckService.check.mockResolvedValue(mockHealthCheckResult);

            const result = await controller.check();

            expect(result).toEqual(mockHealthCheckResult);
            expect(healthCheckService.check).toHaveBeenCalledTimes(1);
            expect(healthCheckService.check).toHaveBeenCalledWith(
                expect.arrayContaining([
                    expect.any(Function),
                    expect.any(Function),
                    expect.any(Function),
                ]),
            );
        });

        it('should call database ping check', async () => {
            mockHealthCheckService.check.mockImplementation(async (checks) => {
                // Execute the first check function (database)
                await checks[0]();
                return mockHealthCheckResult;
            });

            await controller.check();

            expect(mockDbHealthIndicator.pingCheck).toHaveBeenCalledWith('database');
        });

        it('should call memory heap check with correct threshold', async () => {
            mockHealthCheckService.check.mockImplementation(async (checks) => {
                // Execute the second check function (memory heap)
                await checks[1]();
                return mockHealthCheckResult;
            });

            await controller.check();

            expect(mockMemoryHealthIndicator.checkHeap).toHaveBeenCalledWith(
                'memory_heap',
                150 * 1024 * 1024,
            );
        });

        it('should call memory RSS check with correct threshold', async () => {
            mockHealthCheckService.check.mockImplementation(async (checks) => {
                // Execute the third check function (memory RSS)
                await checks[2]();
                return mockHealthCheckResult;
            });

            await controller.check();

            expect(mockMemoryHealthIndicator.checkRSS).toHaveBeenCalledWith(
                'memory_rss',
                150 * 1024 * 1024,
            );
        });

        it('should return unhealthy status when database is down', async () => {
            const unhealthyResult: HealthCheckResult = {
                status: 'error',
                info: {},
                error: {
                    database: { status: 'down' },
                },
                details: {
                    database: { status: 'down' },
                },
            };

            mockHealthCheckService.check.mockResolvedValue(unhealthyResult);

            const result = await controller.check();

            expect(result.status).toBe('error');
            expect(result.error).toHaveProperty('database');
        });
    });
});
