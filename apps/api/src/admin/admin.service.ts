import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { AccountStatus, BusinessLeadStatus, BusinessStatus, DestinationStatus, ListingStatus, PartnerCampaignStatus, SupportTicketStatus } from '@prisma/client';
import { BookingsService } from '../bookings/bookings.service';
import { PrismaService } from '../prisma/prisma.service';
import { addTerm, currentSubscriptionWhere, expireLapsedSubscriptions } from '../subscriptions/subscription.rules';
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
 async updateListingStatus(id:string,status:ListingStatus,actorId:string) { return this.prisma.$transaction(async tx=>{ const current=await tx.listing.findUnique({where:{id},select:{id:true,status:true,businessId:true,business:{select:{status:true}}}}); if(!current) throw new NotFoundException('Listing not found'); const allowed:Record<ListingStatus,ListingStatus[]>={DRAFT:['PENDING_REVIEW'],PENDING_REVIEW:['PUBLISHED','PAUSED'],PUBLISHED:['PAUSED','ARCHIVED'],PAUSED:['PENDING_REVIEW','PUBLISHED','ARCHIVED'],ARCHIVED:[]}; if(current.status!==status&&!allowed[current.status].includes(status)) throw new BadRequestException('This listing status transition is not permitted'); if(status===ListingStatus.PUBLISHED&&current.business.status!==BusinessStatus.VERIFIED) throw new BadRequestException('A verified business is required before publishing'); if(status===ListingStatus.PUBLISHED){const active=await tx.businessSubscription.findFirst({where:{businessId:current.businessId,...currentSubscriptionWhere()},select:{id:true}});if(!active)throw new BadRequestException('An active business subscription is required before publishing');} const updated=await tx.listing.update({where:{id},data:{status},select:{id:true,title:true,status:true,updatedAt:true}}); await tx.auditLog.create({data:{actorId,action:'LISTING_MODERATION_STATUS_UPDATED',entityType:'Listing',entityId:id,metadata:{from:current.status,to:status}}}); return updated; }); }

 async importDestinations(entries: Array<{section:string;name:string;city:string;detail:string;href:string;action:string;kind:string}>, actorId:string) {
  if (!Array.isArray(entries) || entries.length > 500) throw new BadRequestException('Provide up to 500 destination entries.');
  const allowed = new Set(['stay','move','eat','experience','shop']);
  let imported = 0;
  await this.prisma.$transaction(async tx => {
   // Import the built-in guide once. Later admin edits and renamed entries must not be recreated.
   if (await tx.destinationEntry.count() > 0) return;
   for (const entry of entries) {
    if (!allowed.has(entry.section) || !entry.name?.trim() || !entry.href?.trim()) continue;
    await tx.destinationEntry.upsert({
     where:{section_name:{section:entry.section,name:entry.name.trim()}},
     create:{section:entry.section,name:entry.name.trim(),city:entry.city?.trim()??'',detail:entry.detail?.trim()??'',href:entry.href.trim(),action:entry.action?.trim()??'Visit website',kind:entry.kind?.trim()??'Destination'},
     update:{},
    });
    imported++;
   }
   await tx.auditLog.create({data:{actorId,action:'DESTINATION_DIRECTORY_IMPORTED',entityType:'DestinationEntryBatch',entityId:'curated-directory',metadata:{processed:entries.length,upserted:imported}}});
  });
  return {processed:entries.length,upserted:imported,message:'Curated directory entries are available in the admin review queue.'};
 }
 listDestinations(status?:DestinationStatus,section?:string) {
  return this.prisma.destinationEntry.findMany({where:{...(status?{status}:{}),...(section?{section}:{})},orderBy:[{section:'asc'},{name:'asc'}]});
 }
 async updateDestination(id:string, input:{name?:string;city?:string;detail?:string;href?:string;action?:string;kind?:string;section?:string;status?:DestinationStatus}, actorId:string) {
  return this.prisma.$transaction(async tx=>{
   const current=await tx.destinationEntry.findUnique({where:{id}});
   if(!current) throw new NotFoundException('Destination entry not found');
   if(input.section && !['stay','move','eat','experience','shop'].includes(input.section)) throw new BadRequestException('Invalid directory section');
   if(input.href && !(input.href.startsWith('https://') || input.href.startsWith('http://') || input.href.startsWith('tel:'))) throw new BadRequestException('Destination link must use https, http or tel.');
   const updated=await tx.destinationEntry.update({where:{id},data:{
    ...(input.name!==undefined?{name:input.name.trim()}:{}),
    ...(input.city!==undefined?{city:input.city.trim()}:{}),
    ...(input.detail!==undefined?{detail:input.detail.trim()}:{}),
    ...(input.href!==undefined?{href:input.href.trim()}:{}),
    ...(input.action!==undefined?{action:input.action.trim()}:{}),
    ...(input.kind!==undefined?{kind:input.kind.trim()}:{}),
    ...(input.section!==undefined?{section:input.section}:{}),
    ...(input.status!==undefined?{status:input.status}:{}),
   }});
   await tx.auditLog.create({data:{actorId,action:'DESTINATION_ENTRY_UPDATED',entityType:'DestinationEntry',entityId:id,metadata:{from:current.status,to:updated.status,changedFields:Object.keys(input)}}});
   return updated;
  });
 }

 listBusinessLeads(status?: BusinessLeadStatus) { return this.prisma.businessLead.findMany({ ...(status ? { where: { status } } : {}), orderBy: { createdAt: 'desc' }, take: 100, select: { id: true, businessName: true, contactName: true, email: true, phone: true, city: true, category: true, status: true, createdAt: true } }); }
 async updateBusinessLeadStatus(id: string, status: BusinessLeadStatus, actorId: string) { return this.prisma.$transaction(async tx => { const current = await tx.businessLead.findUnique({ where: { id }, select: { id: true, status: true } }); if (!current) throw new NotFoundException('Business enquiry not found'); const updated = await tx.businessLead.update({ where: { id }, data: { status } }); await tx.auditLog.create({ data: { actorId, action: 'BUSINESS_LEAD_STATUS_UPDATED', entityType: 'BusinessLead', entityId: id, metadata: { from: current.status, to: status } } }); return updated; }); }
 async listBusinesses(status?: BusinessStatus) { await expireLapsedSubscriptions(this.prisma); return this.prisma.business.findMany({ ...(status ? { where: { status } } : {}), orderBy: { createdAt: 'desc' }, take: 100, select: { id: true, legalName: true, displayName: true, status: true, email: true, phone: true, city: { select: { name: true, district: { select: { name: true } }, country: { select: { name: true } } } }, createdAt: true, members: { select: { user: { select: { id: true, email: true } }, role: true } }, subscriptions: { orderBy: { createdAt: 'desc' }, take: 1, select: { id: true, status: true, startsAt: true, endsAt: true, plan: { select: { code: true, tier: true, interval: true, currency: true } } } }, _count: { select: { listings: true } } } }); }
 async updateBusinessStatus(id: string, status: BusinessStatus, actorId: string) { return this.prisma.$transaction(async tx => { const current = await tx.business.findUnique({ where: { id }, select: { id: true, status: true } }); if (!current) throw new NotFoundException('Business not found'); const allowed: Record<BusinessStatus, BusinessStatus[]> = { DRAFT: ['PENDING_VERIFICATION'], PENDING_VERIFICATION: ['VERIFIED', 'REJECTED'], VERIFIED: ['SUSPENDED'], REJECTED: ['PENDING_VERIFICATION'], SUSPENDED: ['VERIFIED'] }; if (current.status !== status && !allowed[current.status].includes(status)) throw new BadRequestException('This business verification status transition is not permitted'); if (status === BusinessStatus.VERIFIED) { const active = await tx.businessSubscription.findFirst({ where: { businessId: id, ...currentSubscriptionWhere() }, select: { id: true } }); if (!active) throw new BadRequestException('An active subscription is required before verification. Activate it on the Subscriptions page, which also verifies the business.'); } // Rejecting closes the open request; reopening the application restores it.
  if (status === BusinessStatus.REJECTED) await tx.businessSubscription.updateMany({ where: { businessId: id, status: 'PENDING_REVIEW' }, data: { status: 'CANCELLED' } });
  if (current.status === BusinessStatus.REJECTED && status === BusinessStatus.PENDING_VERIFICATION) await tx.businessSubscription.updateMany({ where: { businessId: id, status: 'CANCELLED', startsAt: null }, data: { status: 'PENDING_REVIEW' } });
  const updated = await tx.business.update({ where: { id }, data: { status }, select: { id: true, legalName: true, displayName: true, status: true, updatedAt: true } }); await tx.auditLog.create({ data: { actorId, action: 'BUSINESS_VERIFICATION_STATUS_UPDATED', entityType: 'Business', entityId: id, metadata: { from: current.status, to: status } } }); return updated; }); }
 async activateUser(id: string, actorId: string) { return this.prisma.$transaction(async tx => { const current = await tx.user.findUnique({ where: { id }, select: { id: true, status: true } }); if (!current) throw new NotFoundException('User not found'); const updated = await tx.user.update({ where: { id }, data: { status: AccountStatus.ACTIVE }, select: { id: true, email: true, role: true, status: true } }); await tx.auditLog.create({ data: { actorId, action: 'USER_ACTIVATED', entityType: 'User', entityId: id, metadata: { from: current.status, to: AccountStatus.ACTIVE } } }); return updated; }); }

 async listBusinessSubscriptions(status?: 'PENDING_REVIEW' | 'ACTIVE' | 'EXPIRED' | 'CANCELLED') {
  await expireLapsedSubscriptions(this.prisma);
  return this.prisma.businessSubscription.findMany({
   where: status ? { status } : {},
   orderBy: { createdAt: 'asc' },
   take: 200,
   include: { plan: true, business: { select: { id: true, legalName: true, displayName: true, status: true, email: true, phone: true, city: { select: { name: true, district: { select: { name: true } } } }, members: { where: { role: 'OWNER' }, select: { user: { select: { id: true, email: true, status: true } } } } } } },
  }).then(rows => rows.map(row => ({ ...row, plan: { ...row.plan, priceMinor: row.plan.priceMinor?.toString() ?? null } })));
 }
 /** Gives an existing account control of a business. Website applications arrive without an owner. */
 async linkBusinessOwner(businessId: string, email: string, actorId: string) {
  return this.prisma.$transaction(async tx => {
   const business = await tx.business.findUnique({ where: { id: businessId }, select: { id: true, members: { where: { role: 'OWNER' }, select: { userId: true } } } });
   if (!business) throw new NotFoundException('Business not found');
   const user = await tx.user.findUnique({ where: { email: email.trim().toLowerCase() }, select: { id: true, email: true, role: true, status: true } });
   if (!user) throw new NotFoundException('No account uses that email. Ask the owner to register first.');
   if (user.role === 'ADMIN') throw new BadRequestException('An administrator account cannot own a business');
   if (user.status === AccountStatus.SUSPENDED) throw new BadRequestException('That account is suspended');
   if (business.members.some(member => member.userId !== user.id)) throw new ConflictException('This business already has a different owner');
   await tx.businessMember.upsert({ where: { businessId_userId: { businessId, userId: user.id } }, create: { businessId, userId: user.id, role: 'OWNER' }, update: { role: 'OWNER' } });
   await tx.user.update({ where: { id: user.id }, data: { status: AccountStatus.ACTIVE, ...(user.role === 'SUPPORTER' ? { role: 'BUSINESS_OWNER' as const } : {}) } });
   await tx.auditLog.create({ data: { actorId, action: 'BUSINESS_OWNER_LINKED', entityType: 'Business', entityId: businessId, metadata: { userId: user.id } } });
   return { businessId, ownerEmail: user.email };
  });
 }

 private async sendBusinessApprovalEmail(input: {
  business: { id: string; displayName: string; email: string | null; cityName: string; ownerEmail: string | null };
  plan: { name: string; tier: string; interval: string };
  startsAt: Date;
  endsAt: Date;
 }): Promise<{ status: 'sent' | 'failed' | 'not_configured' | 'skipped'; recipient?: string; message: string }> {
  const recipient = (input.business.email?.trim() || input.business.ownerEmail?.trim() || '').toLowerCase();
  if (!recipient) return { status: 'skipped', message: 'No business or owner contact email is recorded for this application.' };
  const apiKey = process.env.EMAIL_API_KEY;
  const sender = process.env.EMAIL_FROM;
  const appUrl = process.env.PUBLIC_APP_URL;
  if (process.env.EMAIL_PROVIDER?.toLowerCase() !== 'resend' || !apiKey || !sender || !appUrl) {
   return { status: 'not_configured', recipient, message: 'Email delivery is not configured. Check EMAIL_PROVIDER, EMAIL_API_KEY, EMAIL_FROM and PUBLIC_APP_URL on the API service.' };
  }
  const htmlEscapes: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
  const escapeHtml = (value: string) => value.replace(/[&<>"']/g, char => htmlEscapes[char] ?? char);
  const businessName = escapeHtml(input.business.displayName);
  const planName = escapeHtml(input.plan.name);
  const cityName = escapeHtml(input.business.cityName);
  const start = input.startsAt.toLocaleDateString('en-UG', { dateStyle: 'long', timeZone: 'Africa/Kampala' });
  const end = input.endsAt.toLocaleDateString('en-UG', { dateStyle: 'long', timeZone: 'Africa/Kampala' });
  const siteUrl = appUrl.replace(/\/$/, '');
  try {
   const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
     from: sender,
     to: [recipient],
     subject: 'Your FANLINK AFRICA business has been approved',
     html: `<div style="font-family:Arial,sans-serif;max-width:600px;margin:auto;color:#17352c;line-height:1.6"><h2 style="color:#174b3b">Your business has been approved!</h2><p>Hello,</p><p>We are pleased to confirm that <strong>${businessName}</strong> has been approved and verified on FANLINK AFRICA.</p><p><strong>Business:</strong> ${businessName}<br/><strong>Location:</strong> ${cityName}<br/><strong>Verification status:</strong> VERIFIED<br/><strong>Subscription:</strong> ${planName} (${input.plan.interval})<br/><strong>Subscription period:</strong> ${start} to ${end}</p><p>Your business is now approved for the FANLINK AFRICA marketplace, subject to the platform's listing review and publishing requirements.</p><p>Owner account activation and sign-in instructions are handled separately where applicable. If you need assistance, contact the FANLINK AFRICA team.</p><p><a href="${siteUrl}" style="display:inline-block;background:#174b3b;color:#fff;padding:12px 20px;text-decoration:none;border-radius:5px">Visit FANLINK AFRICA</a></p><p>Thank you,<br/>FANLINK AFRICA Team</p></div>`,
     text: `Your FANLINK AFRICA business has been approved.\n\nBusiness: ${input.business.displayName}\nLocation: ${input.business.cityName}\nVerification status: VERIFIED\nSubscription: ${input.plan.name} (${input.plan.interval})\nSubscription period: ${start} to ${end}\n\nYour business is approved for the FANLINK AFRICA marketplace, subject to listing review and publishing requirements. Owner account activation and sign-in instructions are handled separately where applicable. Please contact the FANLINK AFRICA team if you need assistance.\n\nFANLINK AFRICA Team\n${siteUrl}`,
    }),
   });
   if (!response.ok) {
    const detail = (await response.text()).slice(0, 300);
    return { status: 'failed', recipient, message: 'Resend rejected the approval email (HTTP ' + response.status + '). ' + detail };
   }
   return { status: 'sent', recipient, message: 'Approval email accepted by Resend for delivery.' };
  } catch (error) {
   return { status: 'failed', recipient, message: error instanceof Error ? error.message : 'Email provider request failed.' };
  }
 }

 async activateBusinessSubscription(id: string, actorId: string, note: string) {
  const activation = await this.prisma.$transaction(async tx => {
   const current = await tx.businessSubscription.findUnique({
    where: { id },
    include: { plan: true, business: { select: { id: true, status: true, displayName: true, email: true, city: { select: { name: true } }, members: { where: { role: 'OWNER' }, select: { user: { select: { email: true } } } } } } },
   });
   if (!current) throw new NotFoundException('Business subscription not found');
   if (!note.trim()) throw new BadRequestException('An activation note is required to record the manual approval');
   if (current.business.status === BusinessStatus.REJECTED || current.business.status === BusinessStatus.SUSPENDED) {
    throw new BadRequestException('This business is rejected or suspended and cannot be verified through subscription activation');
   }
   if (current.status === 'CANCELLED') throw new BadRequestException('A cancelled subscription cannot be activated');
   const now = new Date();
   const alreadyActive = current.status === 'ACTIVE' && current.startsAt && current.endsAt && current.startsAt <= now && current.endsAt > now;
   const startsAt = alreadyActive ? current.startsAt! : now;
   const endsAt = alreadyActive ? current.endsAt! : addTerm(now, current.plan.interval);
   if (!alreadyActive) {
    // Claim the row, so two simultaneous clicks cannot both activate it and send two emails.
    const claimed = await tx.businessSubscription.updateMany({
     where: { id, updatedAt: current.updatedAt },
     data: { status: 'ACTIVE', startsAt, endsAt, activatedBy: actorId, activationNote: note.trim() },
    });
    if (claimed.count !== 1) throw new ConflictException('This subscription changed. Refresh and try again.');
   }
   if (current.business.status !== BusinessStatus.VERIFIED) {
    await tx.business.update({ where: { id: current.business.id }, data: { status: BusinessStatus.VERIFIED } });
    await tx.auditLog.create({ data: { actorId, action: 'BUSINESS_AUTO_VERIFIED_ON_SUBSCRIPTION_ACTIVATION', entityType: 'Business', entityId: current.business.id, metadata: { subscriptionId: id, planCode: current.plan.code, reason: 'approved_subscription_activation' } } });
   }
   await tx.auditLog.create({ data: { actorId, action: 'BUSINESS_SUBSCRIPTION_MANUALLY_ACTIVATED', entityType: 'BusinessSubscription', entityId: id, metadata: { businessId: current.business.id, planCode: current.plan.code, startsAt: startsAt.toISOString(), endsAt: endsAt.toISOString(), note: note.trim(), businessAutomaticallyVerified: true } } });
   return {
    ...current,
    status: 'ACTIVE' as const,
    alreadyActive: Boolean(alreadyActive),
    business: { id: current.business.id, status: BusinessStatus.VERIFIED, displayName: current.business.displayName, email: current.business.email, cityName: current.business.city.name, ownerEmail: current.business.members[0]?.user.email ?? null },
    plan: { name: current.plan.name, tier: current.plan.tier, interval: current.plan.interval },
    startsAt,
    endsAt,
   };
  });
  const emailNotification = activation.alreadyActive
   ? { status: 'skipped' as const, message: 'This subscription was already active, so no new email was sent.' }
   : await this.sendBusinessApprovalEmail({
   business: activation.business,
   plan: activation.plan,
   startsAt: activation.startsAt,
   endsAt: activation.endsAt,
  });
  return { ...activation, emailNotification };
 }
 async expireBookings(actorId: string) { const result = await this.bookings.expirePending(); await this.prisma.auditLog.create({ data: { actorId, action: 'EXPIRED_BOOKING_HOLDS_RELEASED', entityType: 'BookingBatch', entityId: 'expired-holds', metadata: result } }); return result; }
}
