import { Test, TestingModule } from '@nestjs/testing';
import { ClassDivisionsController } from './class-divisions.controller';

describe('ClassDivisionsController', () => {
  let controller: ClassDivisionsController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [ClassDivisionsController],
    }).compile();

    controller = module.get<ClassDivisionsController>(ClassDivisionsController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
