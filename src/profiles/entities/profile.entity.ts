import { AbstractEntityClass } from 'src/database/AbstractEntityClass';
import { User } from 'src/users/entities/user.entity';
import { Column, Entity, JoinColumn, OneToOne } from 'typeorm';

@Entity()
export class Profile extends AbstractEntityClass<Profile> {
  @Column({ nullable: true })
  bio: string;

  @Column({ nullable: true })
  websiteUrl: string;

  @Column({ nullable: true })
  avatarUrl: string;

  @OneToOne(() => User, (user) => user.profile, {
    onDelete: 'CASCADE',
    nullable: false,
  })
  @JoinColumn({ name: 'userId' })
  user: User;
}
