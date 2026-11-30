import { Body, Controller, Get, Post, Req, UseGuards } from '@nestjs/common';
import { IsEmail, IsString, MinLength } from 'class-validator';
import { AuthService } from './auth.service';
import { JwtAuthGuard } from './jwt-auth.guard';

class LoginDto {
  @IsEmail()
  email!: string;

  @IsString()
  @MinLength(6)
  password!: string;
}

@Controller('auth')
export class AuthController {
  constructor(private s: AuthService) {}

  @Post('login')
  login(@Body() b: LoginDto) {
    return this.s.login(b.email, b.password);
  }

  @Get('me')
  @UseGuards(JwtAuthGuard)
  me(@Req() r: any) {
    return this.s.me(r.user.sub);
  }
}