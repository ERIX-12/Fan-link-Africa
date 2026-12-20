import {Module} from '@nestjs/common';import {AuthGuard} from '../auth/auth.guard';import {PartnerCampaignsController} from './partner-campaigns.controller';import {PartnerCampaignsService} from './partner-campaigns.service';
@Module({controllers:[PartnerCampaignsController],providers:[PartnerCampaignsService,AuthGuard]}) export class PartnerCampaignsModule {}
