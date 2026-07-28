import { Organization } from 'src/Modules/organization/entities/organization.entity';
import { User } from 'src/Modules/user/entities/user.entity';
import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

@Entity()
@Index(['name'])
export class Department {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  name: string;

  @Column()
  email: string;

  @Column()
  contactNo: string;

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;

  @Index()
  @ManyToOne(() => Organization, (organization) => organization.department)
  @JoinColumn()
  organization: Organization;

  @OneToMany(() => User, (user) => user.department)
  user: User;
}
