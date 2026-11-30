import {
  Controller, Get, Post, Patch, Delete,
  Param, Body, Query, UseGuards
} from '@nestjs/common';
import {
  IsEmail, IsString, IsInt, Min, Max, IsIn
} from 'class-validator';
import { PatientsService } from './patients.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

class PatientDto {
  @IsString()
  name!: string;

  @IsInt()
  @Min(1)
  @Max(120)
  age!: number;

  @IsIn(['Male', 'Female', 'Other'])
  gender!: string;

  @IsString()
  phone!: string;

  @IsEmail()
  email!: string;

  @IsString()
  address!: string;
}

@Controller('patients')
@UseGuards(JwtAuthGuard)
export class PatientsController {
  constructor(private s: PatientsService) {}

  @Get()
  all(@Query('search') q: string, @Query('gender') g: string) {
    return this.s.all(q, g);
  }

  @Get(':id')
  one(@Param('id') id: string) {
    return this.s.one(id);
  }

  @Post()
  create(@Body() d: PatientDto) {
    return this.s.create(d);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() d: Partial<PatientDto>) {
    return this.s.update(id, d);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.s.remove(id);
  }
}