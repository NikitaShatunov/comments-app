import * as argon2 from 'argon2';

import { ForbiddenException, HttpStatus, Injectable } from '@nestjs/common';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { isIdNumber } from 'src/common/helpers/isIdNumber';
import { validateGetById } from 'src/common/helpers/validateGetById';
import { InjectRepository } from '@nestjs/typeorm';
import { User } from './entities/user.entity';
import { isUniquePropertyValue } from 'src/common/helpers/isUniquePropertyValue';
import { DataSource, Repository } from 'typeorm';
import {
  adjectives,
  animals,
  uniqueNamesGenerator,
} from 'unique-names-generator';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { UserCreatedEvent } from './events/user-created.events';
import { selectUser } from 'src/common/selects/select-user';
import { EmailsService } from 'src/emails/emails.service';
import { ProfilesService } from 'src/profiles/profiles.service';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User) private readonly userRepository: Repository<User>,
    // private readonly eventEmitter: EventEmitter2,
    private readonly emailsService: EmailsService,
    private dataSource: DataSource,
    private readonly profilesService: ProfilesService,
  ) {}
  async create(createUserDto: CreateUserDto) {
    await isUniquePropertyValue(
      'email',
      createUserDto.email,
      this.userRepository,
    );
    const user = await this.dataSource.transaction(async (manager) => {
      // Generate a random name for the user
      const name = this.generateRandomName();
      const passwordHash = await argon2.hash(createUserDto.password);

      const user = manager.create(User, {
        ...createUserDto,
        password: passwordHash,
        name,
      });
      const { password, ...result } = await manager.save(user);
      await this.profilesService.create(manager, user);
      return result;
    });
    // Emit the event after the user is created used for logging or other side effects(email notifications, etc.)
    const userCreatedEvent: UserCreatedEvent = {
      id: user.id,
      email: user.email,
      name: user.name,
    };
    // this.eventEmitter.emit('user.created', userCreatedEvent);
    const emailWelcome = this.emailsService.buildWelcomeEmail(user);
    await this.emailsService.addToQueue(emailWelcome);
    return user;
  }

  generateRandomName() {
    const randomName = uniqueNamesGenerator({
      dictionaries: [adjectives, animals],
      separator: ' ',
      style: 'capital',
      length: 2,
    });

    return randomName;
  }

  async findOne(id: number) {
    isIdNumber(id, 'User');
    const user = await this.userRepository.findOne({
      where: { id },
      relations: { profile: true },
      select: selectUser,
    });
    validateGetById(id, user, 'User');
    return user;
  }

  async remove(userId: number) {
    const user = await this.findOne(userId);
    await this.userRepository.remove(user);
    return { message: 'User deleted successfully', status: HttpStatus.OK };
  }
}
