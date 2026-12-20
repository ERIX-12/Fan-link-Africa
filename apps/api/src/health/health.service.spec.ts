import { Test } from '@nestjs/testing';
import { HealthService } from './health.service';
import { PrismaService } from '../prisma/prisma.service';

describe('HealthService', () => {
  let service: HealthService;
  const prisma = { $queryRaw: jest.fn() };

  beforeEach(async () => {
    prisma.$queryRaw.mockReset();
    const moduleRef = await Test.createTestingModule({
      providers: [
        HealthService,
        { provide: PrismaService, useValue: prisma },
      ],
    }).compile();
    service = moduleRef.get(HealthService);
  });

  it('reports liveness without exposing infrastructure details', () => {
    const result = service.getHealth();
    expect(result.status).toBe('ok');
    expect(result.service).toBe('fanlink-api');
    expect(result.timestamp).toBeDefined();
  });

  it('reports readiness when PostgreSQL responds', async () => {
    prisma.$queryRaw.mockResolvedValue([{ '?column?': 1 }]);
    const result = await service.getReadiness();
    expect(result.status).toBe('ready');
    expect(result.dependencies.postgres).toBe('ok');
  });

  it('fails readiness when PostgreSQL is unavailable', async () => {
    prisma.$queryRaw.mockRejectedValue(new Error('database unavailable'));
    await expect(service.getReadiness()).rejects.toThrow('Service Unavailable');
  });
});
