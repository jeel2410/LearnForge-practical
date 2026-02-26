import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User, UserRole } from './user.entity';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private readonly repo: Repository<User>,
  ) {}

  async findByEmail(email: string): Promise<User | null> {
    return this.repo.findOne({ where: { email } });
  }

  async findById(id: string): Promise<User | null> {
    return this.repo.findOne({ where: { id } });
  }

  async create(data: {
    email: string;
    passwordHash: string;
    name: string;
    role: UserRole;
  }): Promise<User> {
    const user = this.repo.create(data);
    return this.repo.save(user);
  }

  async updateAvatar(id: string, avatarUrl: string): Promise<User> {
    await this.repo.update(id, { avatarUrl });
    return this.repo.findOneOrFail({ where: { id } });
  }
}
