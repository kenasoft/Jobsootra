"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.imageUploadConfig = void 0;
const multer_1 = require("multer");
const path_1 = require("path");
const common_1 = require("@nestjs/common");
const imageUploadConfig = (destination) => ({
    storage: (0, multer_1.diskStorage)({
        destination: `./uploads/${destination}`,
        filename: (req, file, cb) => {
            const userId = req.user?.id || 'unknown';
            const timestamp = Date.now();
            const ext = (0, path_1.extname)(file.originalname);
            const filename = `${userId}_${timestamp}${ext}`;
            cb(null, filename);
        },
    }),
    fileFilter: (req, file, cb) => {
        const allowedMimes = [
            'image/jpeg',
            'image/jpg',
            'image/png',
            'image/gif',
            'image/webp',
        ];
        if (!allowedMimes.includes(file.mimetype)) {
            return cb(new common_1.BadRequestException('Only image files (JPEG, PNG, GIF, WEBP) are allowed'), false);
        }
        cb(null, true);
    },
    limits: {
        fileSize: 5 * 1024 * 1024,
    },
});
exports.imageUploadConfig = imageUploadConfig;
//# sourceMappingURL=multer.config.js.map