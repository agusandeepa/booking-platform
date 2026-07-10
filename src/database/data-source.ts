import { DataSource } from 'typeorm';
import { config } from 'dotenv';
import { User } from '../auth/entities/user.entity';
import { Service } from '../catalog/entities/service.entity';
import { Booking } from '../bookings/entities/booking.entity';

config();

export const AppDataSource = new DataSource({
  type: 'better-sqlite3',
  database: process.env.DB_DATABASE || 'booking_platform.sqlite',
  entities: [User, Service, Booking],
  migrations: ['src/database/migrations/*.ts'],
  synchronize: false,
});