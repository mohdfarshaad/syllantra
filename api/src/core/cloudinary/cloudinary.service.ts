import { Inject, Injectable } from '@nestjs/common';
import {
  UploadApiErrorResponse,
  UploadApiResponse,
  v2 as CloudinaryType,
} from 'cloudinary';
import * as streamifier from 'streamifier';

export enum UploadFolder {
  AVATARS = 'avatars',
  LOGOS = 'logos',
  THUMBNAILS = 'thumbnails',
  COVERS = 'covers',
}

@Injectable()
export class CloudinaryService {
  constructor(
    @Inject('CLOUDINARY') private readonly cloudinary: typeof CloudinaryType,
  ) {}
  async uploadFile(
    file: Express.Multer.File,
    folder: UploadFolder,
  ): Promise<UploadApiResponse | UploadApiErrorResponse> {
    return new Promise((resolve, reject) => {
      const uploadStream = this.cloudinary.uploader.upload_stream(
        {
          folder: folder,
          resource_type: 'auto',
          transformation: this.getTransformationByFolder(folder),
        },
        (error, result) => {
          if (error) {
            return reject(
              new Error(error.message ?? 'Cloudinary upload failed'),
            );
          }
          if (!result) {
            return reject(new Error('No result returned from Cloudinary'));
          }
          resolve(result);
        },
      );

      console.log(`upload stream`, uploadStream);

      streamifier.createReadStream(file.buffer).pipe(uploadStream);
    });
  }

  async deleteFile(publicId: string): Promise<any> {
    return this.cloudinary.uploader.destroy(publicId);
  }

  private getTransformationByFolder(folder: UploadFolder) {
    switch (folder) {
      case UploadFolder.AVATARS:
        return [
          { width: 400, height: 400, crop: 'fill', gravity: 'face' },
          { quality: 'auto', fetch_format: 'auto' },
        ];
      case UploadFolder.THUMBNAILS:
        return [
          { width: 1280, height: 720, crop: 'fill' },
          { quality: 'auto', fetch_format: 'auto' },
        ];
      default:
        return [];
    }
  }
}
