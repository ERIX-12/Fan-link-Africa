import { IsInt, IsUUID, Max, Min } from 'class-validator';
export class CreateBookingDto {
  @IsUUID() listingId!: string;
  @IsInt() @Min(1) @Max(20) quantity!: number;
}
