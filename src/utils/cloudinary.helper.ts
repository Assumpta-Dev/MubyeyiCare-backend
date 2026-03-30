import streamifier from 'streamifier';
import { UploadApiResponse } from 'cloudinary';
import { cloudinary } from '../config/cloudinary';

export const uploadAudioBuffer = (
  buffer: Buffer,
  folder = 'mubyeyicare/cry-analysis',
): Promise<UploadApiResponse> =>
  new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        resource_type: 'video',
        folder,
      },
      (error, result) => {
        if (error) {
          reject(error);
          return;
        }

        if (!result) {
          reject(new Error('Cloudinary upload failed'));
          return;
        }

        resolve(result);
      },
    );

    streamifier.createReadStream(buffer).pipe(stream);
  });
