import { Test, TestingModule } from '@nestjs/testing';
import { ClassDivisionsService } from './class-divisions.service';

describe('ClassDivisionsService', () => {
  let service: ClassDivisionsService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [ClassDivisionsService],
    }).compile();

    service = module.get<ClassDivisionsService>(ClassDivisionsService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
