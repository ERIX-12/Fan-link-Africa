import { Prisma, SubscriptionStatus } from '@prisma/client';

/** A subscription counts only while it is ACTIVE and inside its dates. */
export function currentSubscriptionWhere(now = new Date()) {
  return { status: SubscriptionStatus.ACTIVE, startsAt: { lte: now }, endsAt: { gt: now } };
}

/** Adds a plan term, keeping month ends correct: 31 January + 1 month is 28/29 February, not March. */
export function addTerm(start: Date, interval: 'MONTHLY' | 'ANNUAL'): Date {
  const end = new Date(start);
  end.setUTCDate(1);
  end.setUTCMonth(end.getUTCMonth() + (interval === 'MONTHLY' ? 1 : 12));
  const lastDay = new Date(Date.UTC(end.getUTCFullYear(), end.getUTCMonth() + 1, 0)).getUTCDate();
  end.setUTCDate(Math.min(start.getUTCDate(), lastDay));
  return end;
}

/** Marks lapsed subscriptions EXPIRED so admin screens show the truth and can offer renewal. */
export function expireLapsedSubscriptions(db: Prisma.TransactionClient, now = new Date()) {
  return db.businessSubscription.updateMany({
    where: { status: SubscriptionStatus.ACTIVE, endsAt: { lte: now } },
    data: { status: SubscriptionStatus.EXPIRED },
  });
}
