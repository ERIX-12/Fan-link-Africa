import { createHmac } from 'node:crypto';
import { BadGatewayException, Injectable, NotFoundException } from '@nestjs/common';
import { AutomationJobStatus, AutomationTaskType } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class AutomationService {
  constructor(private readonly prisma: PrismaService) {}

  isEnabled(): boolean {
    return process.env.AUTOMATION_FEATURE_ENABLED === 'true' && Boolean(process.env.AUTOMATION_WORKER_URL && process.env.AUTOMATION_WORKER_TOKEN);
  }

  async getStatus() {
    const workerUrl = process.env.AUTOMATION_WORKER_URL?.replace(/\/$/, '');
    if (!this.isEnabled() || !workerUrl) {
      return { enabled: false, reason: 'AUTOMATION_DISABLED', mode: 'allowlisted-read-only', workflows: Object.values(AutomationTaskType) };
    }
    try {
      const response = await fetch(workerUrl + '/health', { signal: AbortSignal.timeout(5000) });
      if (!response.ok) throw new Error('Worker health check failed');
      const health = await response.json() as { execution_enabled?: boolean; environment?: string };
      const enabled = health.execution_enabled === true && health.environment === 'staging';
      return { enabled, reason: enabled ? null : 'WORKER_NOT_READY', mode: 'allowlisted-read-only', workflows: Object.values(AutomationTaskType) };
    } catch {
      return { enabled: false, reason: 'WORKER_UNAVAILABLE', mode: 'allowlisted-read-only', workflows: Object.values(AutomationTaskType) };
    }
  }

  async createJob(actorId: string, taskType: AutomationTaskType) {
    const job = await this.prisma.automationJob.create({
      data: { actorId, taskType, requestMetadata: { source: 'admin-console', mode: 'allowlisted-read-only' } },
      select: { id: true, taskType: true, status: true, createdAt: true },
    });
    await this.prisma.auditLog.create({
      data: { actorId, action: 'AUTOMATION_JOB_QUEUED', entityType: 'AutomationJob', entityId: job.id, metadata: { taskType } },
    });

    const workerUrl = process.env.AUTOMATION_WORKER_URL?.replace(/\/$/, '');
    const token = process.env.AUTOMATION_WORKER_TOKEN;
    const readiness = await this.getStatus();
    if (!readiness.enabled || !workerUrl || !token) {
      const blocked = await this.prisma.automationJob.update({
        where: { id: job.id },
        data: { status: AutomationJobStatus.BLOCKED, failureReason: readiness.reason ?? 'WORKER_NOT_CONFIGURED' },
        select: { id: true, taskType: true, status: true, createdAt: true },
      });
      return { ...blocked, message: 'Automation is disabled until the private worker and credentials are configured.' };
    }

    const body = JSON.stringify({ job_id: job.id, task_type: taskType });
    const timestamp = Math.floor(Date.now() / 1000).toString();
    const signature = createHmac('sha256', token).update(timestamp + '.' + body).digest('hex');
    await this.prisma.automationJob.update({ where: { id: job.id }, data: { status: AutomationJobStatus.RUNNING, startedAt: new Date() } });

    try {
      const response = await fetch(workerUrl + '/run', {
        method: 'POST',
        headers: { 'content-type': 'application/json', 'x-fanlink-timestamp': timestamp, 'x-fanlink-signature': signature },
        body,
        signal: AbortSignal.timeout(115_000),
      });
      if (!response.ok) throw new Error('Worker returned HTTP ' + response.status);
      const result = await response.json() as { job_id?: string; status?: string; summary?: string; task_type?: string };
      if (result.job_id !== job.id || result.task_type !== taskType || result.status !== 'completed' || typeof result.summary !== 'string') throw new Error('Worker returned an invalid or incomplete result');
      const completed = await this.prisma.automationJob.update({
        where: { id: job.id },
        data: { status: AutomationJobStatus.SUCCEEDED, resultSummary: result.summary.slice(0, 4000), resultJson: { workerStatus: result.status ?? 'completed' }, finishedAt: new Date() },
        select: { id: true, taskType: true, status: true, resultSummary: true, createdAt: true, startedAt: true, finishedAt: true },
      });
      await this.prisma.auditLog.create({ data: { actorId, action: 'AUTOMATION_JOB_COMPLETED', entityType: 'AutomationJob', entityId: job.id, metadata: { taskType, status: completed.status } } });
      return completed;
    } catch {
      await this.prisma.automationJob.update({ where: { id: job.id }, data: { status: AutomationJobStatus.FAILED, failureReason: 'AUTOMATION_WORKER_FAILED', finishedAt: new Date() } });
      await this.prisma.auditLog.create({ data: { actorId, action: 'AUTOMATION_JOB_FAILED', entityType: 'AutomationJob', entityId: job.id, metadata: { taskType, reason: 'AUTOMATION_WORKER_FAILED' } } });
      throw new BadGatewayException('The automation worker did not complete this task. The job and failure have been recorded.');
    }
  }

  listJobs() {
    return this.prisma.automationJob.findMany({
      orderBy: { createdAt: 'desc' }, take: 100,
      select: { id: true, taskType: true, status: true, resultSummary: true, failureReason: true, createdAt: true, startedAt: true, finishedAt: true, actor: { select: { id: true, email: true, profile: { select: { fullName: true } } } } },
    });
  }

  async getJob(id: string) {
    const job = await this.prisma.automationJob.findUnique({
      where: { id },
      select: { id: true, taskType: true, status: true, resultSummary: true, resultJson: true, failureReason: true, createdAt: true, startedAt: true, finishedAt: true, actor: { select: { id: true, email: true, profile: { select: { fullName: true } } } } },
    });
    if (!job) throw new NotFoundException('Automation job not found');
    return job;
  }
}
