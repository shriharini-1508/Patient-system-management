import {
  Controller, Post, Get, Body, Param, UseGuards
} from '@nestjs/common';
import { IsString } from 'class-validator';
import { PaymentsService } from './payments.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

class OrderDto {
  @IsString()
  billId!: string;
}

class VerifyDto {
  @IsString()
  razorpay_order_id!: string;

  @IsString()
  razorpay_payment_id!: string;

  @IsString()
  razorpay_signature!: string;
}

@Controller('payments')
@UseGuards(JwtAuthGuard)
export class PaymentsController {
  constructor(private s: PaymentsService) {}

  @Post('order')
  order(@Body() d: OrderDto) {
    return this.s.order(d.billId);
  }

  @Post('verify')
  verify(@Body() d: VerifyDto) {
    return this.s.verify(d);
  }

  @Get('bill/:billId')
  history(@Param('billId') id: string) {
    return this.s.history(id);
  }
}