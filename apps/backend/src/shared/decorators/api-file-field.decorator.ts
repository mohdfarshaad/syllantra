import { applyDecorators, UseInterceptors } from '@nestjs/common';
import { FileFieldsInterceptor } from '@nestjs/platform-express';
import { ApiBody, ApiConsumes } from '@nestjs/swagger';

interface FileFieldConfig {
  name: string;
  maxCount?: number;
  required?: boolean;
  description?: string;
  maxSize?: string;
}

interface BodyFieldConfig {
  name: string;
  type: string;
  required?: boolean;
  example?: any;
  description?: string;
  enum?: string[];
}

export function ApiFileFields(
  fileFields: FileFieldConfig[],
  bodyFields?: BodyFieldConfig[],
) {
  const properties: Record<string, Record<string, unknown>> = {};

  fileFields.forEach((field: FileFieldConfig) => {
    properties[field.name] = {
      type: 'string',
      format: 'binary',
      description: field.description || `${field.name} file`,
    };
  });

  bodyFields?.forEach((field: BodyFieldConfig) => {
    const prop: Record<string, unknown> = {
      type: field.type ?? 'string',
    };
    if (field.example !== undefined) prop.example = field.example;
    if (field.description) prop.description = field.description;
    if (field.enum) prop.enum = field.enum;

    properties[field.name] = prop;
  });

  const required: string[] = [
    ...fileFields.filter((f) => f.required).map((f) => f.name),
    ...(bodyFields?.filter((f) => f.required).map((f) => f.name) || []),
  ];

  return applyDecorators(
    ApiConsumes('multipart/form-data'),
    ApiBody({
      schema: {
        type: 'object',
        properties,
        ...(required.length > 0 && { required }),
      },
    }),
    UseInterceptors(
      FileFieldsInterceptor(
        fileFields.map((f) => ({ name: f.name, maxCount: f.maxCount || 1 })),
      ),
    ),
  );
}
