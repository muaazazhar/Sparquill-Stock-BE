import { Item } from 'src/Modules/item/entities/item.entity';
import { User } from 'src/Modules/user/entities/user.entity';
import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';

@Entity()
@Index(['status'])
@Index(['type'])
export class Request {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  description: string;

  @Column()
  type: string;

  @Column({ default: 'Pending' })
  status: string;

  @Column({ default: '-' })
  returnStatus: string;

  @CreateDateColumn()
  createdAt: Date;

  @ManyToOne(() => Item, (item) => item.request)
  @JoinColumn()
  item: Item;

  @ManyToOne(() => User, (user) => user.request)
  @JoinColumn()
  user: User;
}
