import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { AccountStatus, BusinessLeadStatus, BusinessStatus, ListingStatus, PartnerCampaignStatus, SupportTicketStatus } from '@prisma/client';
import { BookingsService } from '../bookings/bookings.service';
import { PrismaService } from '../prisma/prisma.service';
@Injectable()
export class AdminService {
 constructor(private readonly prisma: PrismaService, private readonly bookings: BookingsService) {}
 async overview() {
  const [users,businesses,pendingBusinesses,listings,pendingListings,bookings,pendingBookings] = await Promise.all([
   this.prisma.user.count(), this.prisma.business.count(), this.prisma.business.count({where:{status:BusinessStatus.PENDING_VERIFICATION}}),
   this.prisma.listing.count(), this.prisma.listing.count({where:{status:ListingStatus.PENDING_REVIEW}}),
   this.prisma.booking.count(), this.prisma.booking.count({where:{status:'PENDING_PAYMENT'}}),
  ]);
  return { users, businesses, pendingBusinesses, listings, pendingListings, bookings, pendingBookings };
 }
 async finance() {
  const [accounts,transactions,grouped] = await Promise.all([
   this.prisma.ledgerAccount.findMany({orderBy:{code:'asc'},select:{id:true,code:true,name:true,currency:true}}),
   this.prisma.ledgerTransaction.findMany({orderBy:{createdAt:'desc'},take:100,include:{entries:{include:{account:{select:{code:true,name:true,currency:true}}}}}}),
   this.prisma.ledgerEntry.groupBy({by:['accountId','side'],_sum:{amountMinor:true}}),
  ]);
  return { accounts: accounts.map(a=>{const debit=grouped.find(g=>g.accountId===a.id&&g.side==='DEBIT')?._sum.amountMinor??0n;const credit=grouped.find(g=>g.accountId===a.id&&g.side==='CREDIT')?._sum.amountMinor??0n;return {...a,debitMinor:debit.toString(),creditMinor:credit.toString(),netMinor:(credit-debit).toString()};}), transactions:transactions.map(t=>({...t,entries:t.entries.map(e=>({...e,amountMinor:e.amountMinor.toString()}))})) };
 }
 listPartnerCampaigns(status?:PartnerCampaignStatus) { return this.prisma.partnerCampaign.findMany({where:status?{status}:{},orderBy:{createdAt:'desc'},take:200,include:{user:{select:{email:true,profile:{select:{fullName:true}}}}}}).then(rows=>rows.map(r=>({...r,budgetMinor:r.budgetMinor.toString()}))); }
 async updatePartnerCampaignStatus(id:string,status:PartnerCampaignStatus,actorId:string){return this.prisma.$transaction(async tx=>{const current=await tx.partnerCampaign.findUnique({where:{id},select:{id:true,status:true}});if(!current)throw new NotFoundException('Partner campaign not found');const allowed:Record<PartnerCampaignStatus,PartnerCampaignStatus[]>={DRAFT:['SUBMITTED'],SUBMITTED:['APPROVED','REJECTED'],APPROVED:['ACTIVE','REJECTED'],ACTIVE:['COMPLETED'],COMPLETED:[],REJECTED:['SUBMITTED']};if(current.status!==status&&!allowed[current.status].includes(status))throw new BadRequestException('This campaign status transition is not permitted');const updated=await tx.partnerCampaign.update({where:{id},data:{status}});await tx.auditLog.create({data:{actorId,action:'PARTNER_CAMPAIGN_STATUS_UPDATED',entityType:'PartnerCampaign',entityId:id,metadata:{from:current.status,to:status}}});return {...updated,budgetMinor:updated.budgetMinor.toString()};});}
 listSupportTickets(status?:SupportTicketStatus) { return this.prisma.supportTicket.findMany({where:status?{status}:{},orderBy:{createdAt:'desc'},take:200,select:{id:true,name:true,email:true,subject:true,message:true,status:true,createdAt:true,updatedAt:true}}); }
 async updateSupportTicket(id:string,status:SupportTicketStatus,actorId:string) { return this.prisma.$transaction(async tx=>{const current=await tx.supportTicket.findUnique({where:{id},select:{id:true,status:true}});if(!current)throw new NotFoundException('Support ticket not found');const updated=await tx.supportTicket.update({where:{id},data:{status}});await tx.auditLog.create({data:{actorId,action:'SUPPORT_TICKET_STATUS_UPDATED',entityType:'SupportTicket',entityId:id,metadata:{from:current.status,to:status}}});return updated;}); }
 listAudit() { return this.prisma.auditLog.findMany({orderBy:{createdAt:'desc'},take:200,select:{id:true,action:true,entityType:true,entityId:true,metadata:true,createdAt:true,actorId:true}}); }
 listUsers() { return this.prisma.user.findMany({ orderBy:{createdAt:'desc'}, take:200, select:{id:true,email:true,phone:true,role:true,status:true,createdAt:true,profile:{select:{fullName:true}}} }); }
 listListings(status?: ListingStatus) { return this.prisma.listing.findMany({ where: status ? {status} : {}, orderBy:{createdAt:'desc'}, take:200, select:{id:true,title:true,description:true,status:true,currency:true,priceMinor:true,createdAt:true,category:{select:{name:true}},business:{select:{id:true,displayName:true,status:true,city:{select:{name:true}}}},inventory:{select:{availableUnits:true}}} }).then(rows=>rows.map(row=>({...row,priceMinor:row.priceMinor.toString()}))); }
 async updateListingStatus(id:string,status:ListingStatus,actorId:string) { return this.prisma.$transaction(async tx=>{ const current=await tx.listing.findUnique({where:{id},select:{id:true,status:true,businessId:true,business:{select:{status:true}}}}); if(!current) throw new NotFoundException('Listing not found'); const allowed:Record<ListingStatus,ListingStatus[]>={DRAFT:['PENDING_REVIEW'],PENDING_REVIEW:['PUBLISHED','PAUSED'],PUBLISHED:['PAUSED','ARCHIVED'],PAUSED:['PENDING_REVIEW','PUBLISHED','ARCHIVED'],ARCHIVED:[]}; if(current.status!==status&&!allowed[current.status].includes(status)) throw new BadRequestException('This listing status transition is not permitted'); if(status===ListingStatus.PUBLISHED&&current.business.status!==BusinessStatus.VERIFIED) throw new BadRequestException('A verified business is required before publishing'); if(status===ListingStatus.PUBLISHED){const active=await tx.businessSubscription.findFirst({where:{businessId:current.businessId,status:'ACTIVE',startsAt:{lte:new Date()},endsAt:{gt:new Date()}},select:{id:true}});if(!active)throw new BadRequestException('An active business subscription is required before publishing');} const updated=await tx.listing.update({where:{id},data:{status},select:{id:true,title:true,status:true,updatedAt:true}}); await tx.auditLog.create({data:{actorId,action:'LISTING_MODERATION_STATUS_UPDATED',entityType:'Listing',entityId:id,metadata:{from:current.status,to:status}}}); return updated; }); }
 listBusinessLeads(status?: BusinessLeadStatus) { return this.prisma.businessLead.findMany({ ...(status ? { where: { status } } : {}), orderBy: { createdAt: 'desc' }, take: 100, select: { id: true, businessName: true, contactName: true, email: true, phone: true, city: true, category: true, status: true, createdAt: true } }); }
 async updateBusinessLeadStatus(id: string, status: BusinessLeadStatus, actorId: string) { return this.prisma.$transaction(async tx => { const current = await tx.businessLead.findUnique({ where: { id }, select: { id: true, status: true } }); if (!current) throw new NotFoundException('Business enquiry not found'); const updated = await tx.businessLead.update({ where: { id }, data: { status } }); await tx.auditLog.create({ data: { actorId, action: 'BUSINESS_LEAD_STATUS_UPDATED', entityType: 'BusinessLead', entityId: id, metadata: { from: current.status, to: status } } }); return updated; }); }
 listBusinesses(status?: BusinessStatus) { return this.prisma.business.findMany({ ...(status ? { where: { status } } : {}), orderBy: { createdAt: 'desc' }, take: 100, select: { id: true, legalName: true, displayName: true, status: true, email: true, phone: true, city: { select: { name: true, country: { select: { name: true } } } }, createdAt: true, members: { select: { user: { select: { id: true, email: true } }, role: true } }, subscriptions: { orderBy: { createdAt: 'desc' }, take: 1, select: { status: true, startsAt: true, endsAt: true, plan: { select: { code: true, tier: true, interval: true, currency: true } } } }, _count: { select: { listings: true } } } }); }
 async updateBusinessStatus(id: string, status: BusinessStatus, actorId: string) { return this.prisma.$transaction(async tx => { const current = await tx.business.findUnique({ where: { id }, select: { id: true, status: true } }); if (!current) throw new NotFoundException('Business not found'); const allowed: Record<BusinessStatus, BusinessStatus[]> = { DRAFT: ['PENDING_VERIFICATION'], PENDING_VERIFICATION: ['VERIFIED', 'REJECTED'], VERIFIED: ['SUSPENDED'], REJECTED: ['PENDING_VERIFICATION'], SUSPENDED: ['VERIFIED'] }; if (current.status !== status && !allowed[current.status].includes(status)) throw new BadRequestException('This business verification status transition is not permitted'); if (status === BusinessStatus.VERIFIED) { const active = await tx.businessSubscription.findFirst({ where: { businessId: id, status: 'ACTIVE', startsAt: { lte: new Date() }, endsAt: { gt: new Date() } }, select: { id: true } }); if (!active) throw new BadRequestException('An active business subscription is required before verification'); } const updated = await tx.business.update({ where: { id }, data: { status }, select: { id: true, legalName: true, displayName: true, status: true, updatedAt: true } }); await tx.auditLog.create({ data: { actorId, action: 'BUSINESS_VERIFICATION_STATUS_UPDATED', entityType: 'Business', entityId: id, metadata: { from: current.status, to: status } } }); return updated; }); }
 async activateUser(id: string, actorId: string) { return this.prisma.$transaction(async tx => { const current = await tx.user.findUnique({ where: { id }, select: { id: true, status: true } }); if (!current) throw new NotFoundException('User not found'); const updated = await tx.user.update({ where: { id }, data: { status: AccountStatus.ACTIVE }, select: { id: true, email: true, role: true, status: true } }); await tx.auditLog.create({ data: { actorId, action: 'USER_ACTIVATED', entityType: 'User', entityId: id, metadata: { from: current.status, to: AccountStatus.ACTIVE } } }); return updated; }); }

 async listBusinessSubscriptions(status?: 'PENDING_REVIEW' | 'ACTIVE' | 'EXPIRED' | 'CANCELLED') {
  return this.prisma.businessSubscription.findMany({
   where: status ? { status } : {},
   orderBy: { createdAt: 'asc' },
   take: 200,
   include: { plan: true, business: { select: { id: true, legalName: true, displayName: true, status: true, email: true, phone: true, city: { select: { name: true } }, members: { where: { role: 'OWNER' }, select: { user: { select: { id: true, email: true, status: true } } } } } } },
  }).then(rows => rows.map(row => ({ ...row, plan: { ...row.plan, priceMinor: row.plan.priceMinor?.toString() ?? null } })));
 }
 async activateBusinessSubscription(id: string, actorId: string, note: string) {
  return this.prisma.$transaction(async tx => {
   const current = await tx.businessSubscription.findUnique({ where: { id }, include: { plan: true, business: { select: { id: true, status: true } } } });
   if (!current) throw new NotFoundException('Business subscription not found');
   if (!note.trim()) throw new BadRequestException('An activation note is required to record the manual approval');
   if (current.business.status === BusinessStatus.REJECTED || current.business.status === BusinessStatus.SUSPENDED) {
    throw new BadRequestException('This business is rejected or suspended and cannot be verified through subscription activation');
   }
   const now = new Date();
   const alreadyActive = current.status === 'ACTIVE' && current.startsAt && current.endsAt && current.startsAt <= now && current.endsAt > now;
   const startsAt = alreadyActive ? current.startsAt! : now;
   const endsAt = alreadyActive ? current.endsAt! : new Date(now);
   if (!alreadyActive) {
    if (current.plan.interval === 'MONTHLY') endsAt.setMonth(endsAt.getMonth() + 1);
    else endsAt.setFullYear(endsAt.getFullYear() + 1);
   }
   const updated = alreadyActive ? current : await tx.businessSubscription.update({
    where: { id },
    data: { status: 'ACTIVE', startsAt, endsAt, activatedBy: actorId, activationNote: note.trim() },
   });
   if (current.business.status !== BusinessStatus.VERIFIED) {
    await tx.business.update({ where: { id: current.business.id }, data: { status: BusinessStatus.VERIFIED } });
    await tx.auditLog.create({ data: { actorId, action: 'BUSINESS_AUTO_VERIFIED_ON_SUBSCRIPTION_ACTIVATION', entityType: 'Business', entityId: current.business.id, metadata: { subscriptionId: id, planCode: current.plan.code, reason: 'approved_subscription_activation' } } });
   }
   await tx.auditLog.create({ data: { actorId, action: 'BUSINESS_SUBSCRIPTION_MANUALLY_ACTIVATED', entityType: 'BusinessSubscription', entityId: id, metadata: { businessId: current.business.id, planCode: current.plan.code, startsAt: startsAt.toISOString(), endsAt: endsAt.toISOString(), note: note.trim(), businessAutomaticallyVerified: true } } });
   return { ...updated, business: { id: current.business.id, status: BusinessStatus.VERIFIED } };
  });
 }
 async expireBookings(actorId: string) { const result = await this.bookings.expirePending(); await this.prisma.auditLog.create({ data: { actorId, action: 'EXPIRED_BOOKING_HOLDS_RELEASED', entityType: 'BookingBatch', entityId: 'expired-holds', metadata: result } }); return result; }
}
