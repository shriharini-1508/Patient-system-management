import {
  Controller, Get, Post, Patch, Delete,
  Param, Body, UseGuards
} from '@nestjs/common';
import { IsString, IsNumber, Min } from 'class-validator';
import { BillsService } from './bills.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

class BillDto {
  @IsString()
  patientId!: string;

  @IsString()
  description!: string;

  @IsNumber()
  @Min(0.01)
  amount!: number;

  @IsNumber()
  @Min(0)
  tax!: number;
}

@Controller('bills')
@UseGuards(JwtAuthGuard)
export class BillsController {
  constructor(private s: BillsService) {}

  @Get()
  all() {
    return this.s.all();
  }

  @Get(':id')
  one(@Param('id') id: string) {
    return this.s.one(id);
  }

  @Post()
  create(@Body() d: BillDto) {
    return this.s.create(d);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() d: Partial<BillDto>) {
    return this.s.update(id, d);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.s.remove(id);
  }
}