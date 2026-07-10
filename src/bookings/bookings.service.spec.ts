import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { BadRequestException, NotFoundException } from '@nestjs/common';
import { BookingsService } from './bookings.service';
import { Booking } from './entities/booking.entity';
import { Service } from '../catalog/entities/service.entity';
import { BookingStatus } from './enums/booking-status.enum';

describe('BookingsService', () => {
  let service: BookingsService;
  let bookingRepository: {
    findOne: jest.Mock;
    create: jest.Mock;
    save: jest.Mock;
    createQueryBuilder: jest.Mock;
  };
  let serviceRepository: { findOne: jest.Mock };

  beforeEach(async () => {
    bookingRepository = {
      findOne: jest.fn(),
      create: jest.fn(),
      save: jest.fn(),
      createQueryBuilder: jest.fn(),
    };
    serviceRepository = {
      findOne: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        BookingsService,
        { provide: getRepositoryToken(Booking), useValue: bookingRepository },
        { provide: getRepositoryToken(Service), useValue: serviceRepository },
      ],
    }).compile();

    service = module.get<BookingsService>(BookingsService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('create', () => {
    const validDto = {
      customerName: 'John Doe',
      customerEmail: 'john@example.com',
      customerPhone: '+94771234567',
      serviceId: 'service-1',
      bookingDate: '2099-01-01',
      bookingTime: '10:00',
    };

    it('should throw NotFoundException if service does not exist', async () => {
      serviceRepository.findOne.mockResolvedValue(null);

      await expect(service.create(validDto as any)).rejects.toThrow(
        NotFoundException,
      );
    });

    it('should throw BadRequestException if booking date is in the past', async () => {
      serviceRepository.findOne.mockResolvedValue({ id: 'service-1' });

      const pastDto = { ...validDto, bookingDate: '2020-01-01' };

      await expect(service.create(pastDto as any)).rejects.toThrow(
        BadRequestException,
      );
    });

    it('should create a booking successfully when valid', async () => {
      serviceRepository.findOne.mockResolvedValue({ id: 'service-1' });
      bookingRepository.findOne.mockResolvedValue(null); // no duplicate
      const created = { id: 'booking-1', ...validDto, status: BookingStatus.PENDING };
      bookingRepository.create.mockReturnValue(created);
      bookingRepository.save.mockResolvedValue(created);

      const result = await service.create(validDto as any);

      expect(result.status).toBe(BookingStatus.PENDING);
    });
  });

  describe('updateStatus', () => {
    it('should throw BadRequestException when marking a cancelled booking as completed', async () => {
      const cancelledBooking = {
        id: 'booking-1',
        status: BookingStatus.CANCELLED,
      };
      bookingRepository.findOne.mockResolvedValue(cancelledBooking);

      await expect(
        service.updateStatus('booking-1', {
          status: BookingStatus.COMPLETED,
        } as any),
      ).rejects.toThrow(BadRequestException);
    });

    it('should update status successfully for a valid transition', async () => {
      const pendingBooking = { id: 'booking-1', status: BookingStatus.PENDING };
      bookingRepository.findOne.mockResolvedValue(pendingBooking);
      bookingRepository.save.mockResolvedValue({
        ...pendingBooking,
        status: BookingStatus.CONFIRMED,
      });

      const result = await service.updateStatus('booking-1', {
        status: BookingStatus.CONFIRMED,
      } as any);

      expect(result.status).toBe(BookingStatus.CONFIRMED);
    });
  });

  describe('cancel', () => {
    it('should set booking status to CANCELLED', async () => {
      const pendingBooking = { id: 'booking-1', status: BookingStatus.PENDING };
      bookingRepository.findOne.mockResolvedValue(pendingBooking);
      bookingRepository.save.mockResolvedValue({
        ...pendingBooking,
        status: BookingStatus.CANCELLED,
      });

      const result = await service.cancel('booking-1');

      expect(result.status).toBe(BookingStatus.CANCELLED);
    });
  });

  describe('findOne', () => {
    it('should throw NotFoundException if booking does not exist', async () => {
      bookingRepository.findOne.mockResolvedValue(null);

      await expect(service.findOne('non-existent')).rejects.toThrow(
        NotFoundException,
      );
    });
  });
});