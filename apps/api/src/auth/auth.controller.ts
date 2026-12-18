import { Body, Controller, HttpCode, HttpStatus, Post } from '@nestjs/common';
import { Public } from '@nestjs/authentication';
import { AuthService, type AuthResponse } from './auth.service.js';
import { LoginDto } from './dto/login.dto.js';
import { RegisterDto } from './dto/register.dto.js';

@Controller('auth')
export class AuthController {
  constructor(private readonly auth: AuthService) {}

  @Public()
  @Post('register')
  register(@Body() body: RegisterDto): Promise<AuthResponse> {
    return this.auth.register(body.username, body.password);
  }

  @Public()
  @Post('login')
  @HttpCode(HttpStatus.OK) // la connexion ne crée rien : 200, pas 201
  login(@Body() body: LoginDto): Promise<AuthResponse> {
    return this.auth.login(body.username, body.password);
  }
}
