import {
  BadRequestException,
  Injectable,
  Logger,
  ServiceUnavailableException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { v2 as cloudinary, UploadApiResponse } from 'cloudinary';

const ALLOWED_MIME_TYPES = new Set([
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
  'image/avif',
]);

const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024; // 10 MB

export interface CloudinaryUploadResult {
  imageUrl: string;
  publicId: string;
  width: number;
  height: number;
}

@Injectable()
export class CloudinaryService {
  private readonly logger = new Logger(CloudinaryService.name);
  private readonly configured: boolean;

  constructor(private readonly configService: ConfigService) {
    const cloudName = this.configService.get<string>('CLOUDINARY_CLOUD_NAME');
    const apiKey = this.configService.get<string>('CLOUDINARY_API_KEY');
    const apiSecret = this.configService.get<string>('CLOUDINARY_API_SECRET');

    this.configured = Boolean(
      cloudName &&
        apiKey &&
        apiSecret &&
        !cloudName.startsWith('your-') &&
        !apiKey.startsWith('your-'),
    );

    if (this.configured) {
      cloudinary.config({
        cloud_name: cloudName,
        api_key: apiKey,
        api_secret: apiSecret,
        secure: true,
      });
    } else {
      this.logger.warn(
        'Cloudinary credentials are not configured. Real image uploads will return 503 until CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET are set.',
      );
    }
  }

  isConfigured(): boolean {
    return this.configured;
  }

  validateImageFile(file: Express.Multer.File | undefined, maxBytes = MAX_FILE_SIZE_BYTES) {
    if (!file) {
      throw new BadRequestException('Please select an image file to upload.');
    }
    if (!ALLOWED_MIME_TYPES.has(file.mimetype.toLowerCase())) {
      throw new BadRequestException(
        'Unsupported image format. Please upload a JPEG, PNG, WebP, or AVIF image.',
      );
    }
    if (file.size > maxBytes) {
      const limitMb = Math.round(maxBytes / (1024 * 1024));
      throw new BadRequestException(`Image file must be ${limitMb} MB or smaller.`);
    }
  }

  async uploadImage(
    file: Express.Multer.File,
    folder = 'framespace/photos',
  ): Promise<CloudinaryUploadResult> {
    this.validateImageFile(file);

    if (!this.configured) {
      throw new ServiceUnavailableException(
        'Image upload storage (Cloudinary) is not configured on this server. Please set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET in the backend environment.',
      );
    }

    const result = await new Promise<UploadApiResponse>((resolve, reject) => {
      const uploadStream = cloudinary.uploader.upload_stream(
        {
          folder,
          resource_type: 'image',
          transformation: [{ quality: 'auto', fetch_format: 'auto' }],
        },
        (error, uploadResult) => {
          if (error || !uploadResult) {
            return reject(error ?? new Error('Cloudinary upload returned no result.'));
          }
          resolve(uploadResult);
        },
      );
      uploadStream.end(file.buffer);
    });

    return {
      imageUrl: result.secure_url,
      publicId: result.public_id,
      width: result.width,
      height: result.height,
    };
  }

  async deleteImage(publicId: string | null | undefined): Promise<void> {
    if (!publicId || publicId.startsWith('seed/') || !this.configured) {
      return;
    }
    try {
      await cloudinary.uploader.destroy(publicId, { resource_type: 'image' });
    } catch (err) {
      this.logger.warn(`Failed to delete Cloudinary asset ${publicId}: ${(err as Error).message}`);
    }
  }
}
