import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { NotFoundException } from '@nestjs/common';
import { CatalogService } from './catalog.service';
import { Service } from './entities/service.entity';

describe('CatalogService', () => {
  let service: CatalogService;
  let serviceRepository: {
    create: jest.Mock;
    save: jest.Mock;
    find: jest.Mock;
    findOne: jest.Mock;
    remove: jest.Mock;
  };

  beforeEach(async () => {
    serviceRepository = {
      create: jest.fn(),
      save: jest.fn(),
      find: jest.fn(),
      findOne: jest.fn(),
      remove: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CatalogService,
        { provide: getRepositoryToken(Service), useValue: serviceRepository },
      ],
    }).compile();

    service = module.get<CatalogService>(CatalogService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('create', () => {
    it('should create and save a new service', async () => {
      const dto = { title: 'Haircut', duration: 30, price: 25 };
      const created = { id: '1', ...dto, isActive: true };

      serviceRepository.create.mockReturnValue(created);
      serviceRepository.save.mockResolvedValue(created);

      const result = await service.create(dto as any);

      expect(serviceRepository.create).toHaveBeenCalledWith(dto);
      expect(result).toEqual(created);
    });
  });

  describe('findAll', () => {
    it('should return an array of services', async () => {
      const services = [{ id: '1', title: 'Haircut' }];
      serviceRepository.find.mockResolvedValue(services);

      const result = await service.findAll();

      expect(result).toEqual(services);
    });
  });

  describe('findOne', () => {
    it('should throw NotFoundException if service does not exist', async () => {
      serviceRepository.findOne.mockResolvedValue(null);

      await expect(service.findOne('non-existent-id')).rejects.toThrow(
        NotFoundException,
      );
    });

    it('should return the service if it exists', async () => {
      const found = { id: '1', title: 'Haircut' };
      serviceRepository.findOne.mockResolvedValue(found);

      const result = await service.findOne('1');

      expect(result).toEqual(found);
    });
  });

  describe('update', () => {
    it('should update and return the service', async () => {
      const existing = { id: '1', title: 'Haircut', duration: 30, price: 25 };
      const dto = { price: 30 };

      serviceRepository.findOne.mockResolvedValue(existing);
      serviceRepository.save.mockResolvedValue({ ...existing, ...dto });

      const result = await service.update('1', dto as any);

      expect(result.price).toBe(30);
    });
  });

  describe('remove', () => {
    it('should remove the service', async () => {
      const existing = { id: '1', title: 'Haircut' };
      serviceRepository.findOne.mockResolvedValue(existing);
      serviceRepository.remove.mockResolvedValue(existing);

      await service.remove('1');

      expect(serviceRepository.remove).toHaveBeenCalledWith(existing);
    });
  });
});