import multer from 'multer';
import { AppError } from '../utils/errors';

const storage = multer.memoryStorage();

export const audioUpload = multer({
  storage,
  limits: {
    fileSize: 10 * 1024 * 1024,
  },
  fileFilter: (_req, file, cb) => {
    if (file.mimetype.startsWith('audio/')) {
      cb(null, true);
      return;
    }

    cb(new AppError('Only audio files are allowed', 400));
  },
});
