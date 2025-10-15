import { diskStorage } from 'multer';
import { extname } from 'path';
import { BadRequestException } from '@nestjs/common';

// Image upload configuration for avatars and logos
export const imageUploadConfig = (destination: string) => ({
  storage: diskStorage({
    destination: `./uploads/${destination}`,
    filename: (req: any, file, cb) => {
      const userId = req.user?.id || 'unknown';
      const timestamp = Date.now();
      const ext = extname(file.originalname);
      const filename = `${userId}_${timestamp}${ext}`;
      cb(null, filename);
    },
  }),
  fileFilter: (req: any, file, cb) => {
    const allowedMimes = [
      'image/jpeg',
      'image/jpg',
      'image/png',
      'image/gif',
      'image/webp',
    ];
    
    if (!allowedMimes.includes(file.mimetype)) {
      return cb(
        new BadRequestException('Only image files (JPEG, PNG, GIF, WEBP) are allowed'),
        false,
      );
    }
    cb(null, true);
  },
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB
  },
});
