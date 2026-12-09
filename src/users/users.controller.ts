import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../common/auth/jwt-auth.guard.js';
import { Roles } from '../common/auth/roles.decorator.js';
import { RolesGuard } from '../common/auth/roles.guard.js';
import { CreateStaffDto } from './dto/create-staff.dto.js';
import { ResetPasswordDto } from './dto/reset-password.dto.js';
import { UsersService } from './users.service.js';

@Controller('users')
@ApiBearerAuth()
@ApiTags('Staff')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('admin')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get()
  @ApiOperation({ summary: 'List staff accounts (admin only)' })
  findStaff() {
    return this.usersService.findStaff();
  }

  @Post()
  @ApiOperation({ summary: 'Create a staff account (admin only)' })
  createStaff(@Body() dto: CreateStaffDto) {
    return this.usersService.createStaff(dto);
  }

  @Patch(':id/password')
  @ApiOperation({ summary: "Reset a staff member's password (admin only)" })
  resetPassword(@Param('id') id: string, @Body() dto: ResetPasswordDto) {
    return this.usersService.resetPassword(id, dto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Remove a staff account (admin only)' })
  removeStaff(@Param('id') id: string) {
    return this.usersService.removeStaff(id);
  }
}
