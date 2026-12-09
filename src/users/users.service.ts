import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { hash } from 'bcryptjs';
import { isValidObjectId, Model } from 'mongoose';
import type { PublicUser } from '../auth/auth.service.js';
import type { CreateStaffDto } from './dto/create-staff.dto.js';
import type { ResetPasswordDto } from './dto/reset-password.dto.js';
import { User, type UserDocument } from './user.schema.js';

@Injectable()
export class UsersService {
  constructor(@InjectModel(User.name) private readonly users: Model<User>) {}

  async findStaff(): Promise<PublicUser[]> {
    const staff = await this.users.find({ role: 'user' }).sort({ email: 1 });
    return staff.map((user) => this.toPublicUser(user));
  }

  async createStaff(dto: CreateStaffDto): Promise<PublicUser> {
    try {
      const user = await this.users.create({
        email: dto.email,
        passwordHash: await hash(dto.password, 12),
        role: 'user',
      });
      return this.toPublicUser(user);
    } catch (error) {
      // Duplicate key on the unique email index
      if ((error as { code?: number }).code === 11000) {
        throw new ConflictException('An account with this email already exists');
      }
      throw error;
    }
  }

  async resetPassword(
    id: string,
    dto: ResetPasswordDto,
  ): Promise<{ reset: true }> {
    if (!isValidObjectId(id)) {
      throw new NotFoundException('Staff account not found');
    }
    // Filtering on role keeps admin passwords out of reach of this route
    const user = await this.users.findOneAndUpdate(
      { _id: id, role: 'user' },
      { passwordHash: await hash(dto.newPassword, 12) },
    );
    if (!user) {
      throw new NotFoundException('Staff account not found');
    }
    return { reset: true };
  }

  async removeStaff(id: string): Promise<{ deleted: true }> {
    if (!isValidObjectId(id)) {
      throw new NotFoundException('Staff account not found');
    }
    // Filtering on role means admin accounts cannot be deleted here
    const user = await this.users.findOneAndDelete({ _id: id, role: 'user' });
    if (!user) {
      throw new NotFoundException('Staff account not found');
    }
    return { deleted: true };
  }

  private toPublicUser(user: UserDocument): PublicUser {
    return { id: user._id.toString(), email: user.email, role: user.role };
  }
}
