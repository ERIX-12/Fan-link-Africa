import { createHmac } from 'node:crypto';
import { AutomationJobStatus, AutomationTaskType } from '@prisma/client';
import { AutomationService } from './automation.service';
import { PrismaService } from '../prisma/prisma.service';

describe('AutomationService', () => {
  const job = {
    id: '0f9a3a2d-ec2c-4a82-9d3d-4b58d7a1a001',
    taskType: AutomationTaskType.BUSINESS_ONBOARDING_REVIEW,
    status: AutomationJobStatus.QUEUED,
    createdAt: new Date('2026-12-21T00:00:00.000Z'),
  };
  const prisma = {
    automationJob: {
      create: jest.fn(),
      update: jest.fn(),
      findMany: jest.fn(),
      findUnique: jest.fn(),
    },
    auditLog: { create: jest.fn() },
  } as unknown as PrismaService;
  let service: AutomationService;

  beforeEach(() => {
    jest.resetAllMocks();
    delete process.env.AUTOMATION_FEATURE_ENABLED;
    delete process.env.AUTOMATION_WORKER_URL;
    delete process.env.AUTOMATION_WORKER_TOKEN;
    service = new AutomationService(prisma);
    (prisma.automationJob.create as jest.Mock).mockResolvedValue(job);
    (prisma.auditLog.create as jest.Mock).mockResolvedValue({});
  });

  afterEach(() => {
    jest.restoreAllMocks();
    delete process.env.AUTOMATION_FEATURE_ENABLED;
    delete process.env.AUTOMATION_WORKER_URL;
    delete process.env.AUTOMATION_WORKER_TOKEN;
  });

  it('records a blocked job without contacting an unconfigured worker', async () => {
    (prisma.automationJob.update as jest.Mock).mockResolvedValue({
      ...job,
      status: AutomationJobStatus.BLOCKED,
    });
    const fetchSpy = jest.spyOn(global, 'fetch');

    const result = await service.createJob('admin-user-id', job.taskType);

    expect(result.status).toBe(AutomationJobStatus.BLOCKED);
    expect(fetchSpy).not.toHaveBeenCalled();
    expect(prisma.auditLog.create).toHaveBeenCalledTimes(1);
  });

  it('signs a bounded worker request and records a successful result', async () => {
    process.env.AUTOMATION_FEATURE_ENABLED = 'true';
    process.env.AUTOMATION_WORKER_URL = 'https://private-worker.example';
    process.env.AUTOMATION_WORKER_TOKEN = 'test-only-worker-secret';

    const completed = {
      ...job,
      status: AutomationJobStatus.SUCCEEDED,
      resultSummary: 'Registration form review completed.',
      startedAt: new Date(),
      finishedAt: new Date(),
    };
    (prisma.automationJob.update as jest.Mock)
      .mockResolvedValueOnce({})
      .mockResolvedValueOnce(completed);

    const fetchSpy = jest.spyOn(global, 'fetch')
      .mockResolvedValueOnce(new Response(JSON.stringify({
        execution_enabled: true,
        environment: 'staging',
      }), { status: 200 }))
      .mockResolvedValueOnce(new Response(JSON.stringify({
        job_id: job.id,
        task_type: job.taskType,
        status: 'completed',
        summary: 'Registration form review completed.',
      }), { status: 200 }));

    const result = await service.createJob('admin-user-id', job.taskType);

    expect(result.status).toBe(AutomationJobStatus.SUCCEEDED);
    expect(fetchSpy).toHaveBeenCalledTimes(2);
    const workerRequest = fetchSpy.mock.calls[1][1] as RequestInit;
    const headers = new Headers(workerRequest.headers);
    const body = String(workerRequest.body);
    const timestamp = headers.get('x-fanlink-timestamp')!;
    const expected = createHmac('sha256', 'test-only-worker-secret')
      .update(timestamp + '.' + body)
      .digest('hex');
    expect(headers.get('x-fanlink-signature')).toBe(expected);
    expect(JSON.parse(body)).toEqual({ job_id: job.id, task_type: job.taskType });
    expect(prisma.auditLog.create).toHaveBeenCalledTimes(2);
  });

  it('blocks execution when the worker health check is not staging-ready', async () => {
    process.env.AUTOMATION_FEATURE_ENABLED = 'true';
    process.env.AUTOMATION_WORKER_URL = 'https://private-worker.example';
    process.env.AUTOMATION_WORKER_TOKEN = 'test-only-worker-secret';
    jest.spyOn(global, 'fetch').mockResolvedValue(new Response(JSON.stringify({
      execution_enabled: false,
      environment: 'production',
    }), { status: 200 }));
    (prisma.automationJob.update as jest.Mock).mockResolvedValue({
      ...job,
      status: AutomationJobStatus.BLOCKED,
    });

    const result = await service.createJob('admin-user-id', job.taskType);

    expect(result.status).toBe(AutomationJobStatus.BLOCKED);
    expect(prisma.automationJob.update).toHaveBeenCalledTimes(1);
  });
});
