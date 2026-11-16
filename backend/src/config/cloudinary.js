const cloudinary = require('cloudinary').v2;
const fs = require('fs');
const path = require('path');

const isCloudinaryConfigured = () => {
  return (
    Boolean(process.env.CLOUDINARY_CLOUD_NAME) &&
    Boolean(process.env.CLOUDINARY_API_KEY) &&
    Boolean(process.env.CLOUDINARY_API_SECRET)
  );
};

if (isCloudinaryConfigured()) {
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
    secure: true,
  });
  console.log('[Cloudinary] Configured with cloud:', process.env.CLOUDINARY_CLOUD_NAME);
} else {
  console.log('[Cloudinary] Keys not provided in .env; local filesystem upload fallback enabled.');
}

/**
 * Upload an image buffer to Cloudinary (with local fallback if unconfigured)
 * @param {Buffer} buffer - File buffer
 * @param {string} originalName - Original filename
 * @param {string} mimetype - Image mimetype
 * @param {string} hostUrl - Base host URL for local uploads fallback
 * @returns {Promise<{ imageUrl: string, cloudinaryPublicId: string }>}
 */
const uploadClothingImage = async (buffer, originalName, mimetype, hostUrl = '') => {
  if (isCloudinaryConfigured()) {
    return new Promise((resolve, reject) => {
      const uploadStream = cloudinary.uploader.upload_stream(
        {
          folder: 'rewear_ai_wardrobe',
          resource_type: 'image',
          transformation: [
            { quality: 'auto:good' },
            { fetch_format: 'auto' },
            { width: 1200, height: 1600, crop: 'limit' },
          ],
        },
        (error, result) => {
          if (error) {
            console.error('[Cloudinary] Upload failed:', error);
            return reject(new Error(`Cloudinary upload failed: ${error.message}`));
          }
          resolve({
            imageUrl: result.secure_url,
            cloudinaryPublicId: result.public_id,
          });
        }
      );
      uploadStream.end(buffer);
    });
  }

  // Fallback: Save to local public uploads folder
  const uploadsDir = path.join(__dirname, '..', '..', 'uploads');
  if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
  }

  const ext = path.extname(originalName) || (mimetype === 'image/png' ? '.png' : '.jpg');
  const filename = `wardrobe_${Date.now()}_${Math.random().toString(36).substring(2, 9)}${ext}`;
  const filepath = path.join(uploadsDir, filename);

  fs.writeFileSync(filepath, buffer);

  const cleanHost = hostUrl.replace(/\/+$/, '');
  const imageUrl = `${cleanHost}/uploads/${filename}`;

  return {
    imageUrl,
    cloudinaryPublicId: `local_${filename}`,
  };
};

/**
 * Delete image from Cloudinary (or local fallback)
 * @param {string} publicId
 */
const deleteClothingImage = async (publicId) => {
  if (!publicId) return;

  if (publicId.startsWith('local_')) {
    const filename = publicId.replace('local_', '');
    const filepath = path.join(__dirname, '..', '..', 'uploads', filename);
    if (fs.existsSync(filepath)) {
      try {
        fs.unlinkSync(filepath);
      } catch (err) {
        console.warn('[Storage] Error deleting local file:', err.message);
      }
    }
    return;
  }

  if (isCloudinaryConfigured()) {
    try {
      await cloudinary.uploader.destroy(publicId);
      console.log(`[Cloudinary] Deleted image: ${publicId}`);
    } catch (error) {
      console.warn('[Cloudinary] Error deleting image:', error.message);
    }
  }
};

module.exports = {
  cloudinary,
  isCloudinaryConfigured,
  uploadClothingImage,
  deleteClothingImage,
};
