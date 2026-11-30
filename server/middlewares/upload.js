// middlewares/upload.js
import multer from 'multer';
import { v2 as cloudinary } from 'cloudinary';
import { CloudinaryStorage } from 'multer-storage-cloudinary';
import dotenv from 'dotenv';
import { FILE_FIELDS } from '../utils/memberFields.js';

dotenv.config();

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

// Storage for member photos
const photoStorage = new CloudinaryStorage({
  cloudinary: cloudinary,
  params: {
    folder: 'family-members',
    allowed_formats: ['jpg', 'jpeg', 'png', 'gif', 'webp'],
    transformation: [{ width: 500, height: 500, crop: 'limit' }],
  },
});

// Storage for documents
const documentStorage = new CloudinaryStorage({
  cloudinary: cloudinary,
  params: {
    folder: 'documents',
    allowed_formats: ['jpg', 'jpeg', 'png', 'webp', 'pdf'],
    transformation: [{ width: 1000, height: 1000, crop: 'limit' }],
  },
});

// Storage for family photos
const familyPhotoStorage = new CloudinaryStorage({
  cloudinary: cloudinary,
  params: {
    folder: 'family-photos',
    allowed_formats: ['jpg', 'jpeg', 'png', 'gif', 'webp'],
    transformation: [{ width: 800, height: 800, crop: 'limit' }],
  },
});

// Storage for organization logos
const logoStorage = new CloudinaryStorage({
  cloudinary: cloudinary,
  params: {
    folder: 'organization-logos',
    allowed_formats: ['jpg', 'jpeg', 'png', 'webp'],
    transformation: [{ width: 200, height: 200, crop: 'limit' }],
  },
});

// Storage for donation QR codes (kept crisp and scannable)
const donationQrStorage = new CloudinaryStorage({
  cloudinary: cloudinary,
  params: {
    folder: 'donation-qr',
    allowed_formats: ['jpg', 'jpeg', 'png', 'webp'],
    transformation: [{ width: 800, height: 800, crop: 'limit' }],
  },
});

const fileFilter = (req, file, cb) => {
  const allowedTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp', 'application/pdf'];
  if (allowedTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error('Invalid file type. Only JPEG, PNG, GIF, WEBP, and PDF are allowed.'), false);
  }
};

// Create multer instances with 15MB size limits
export const uploadPhoto = multer({
  storage: photoStorage,
  limits: { fileSize: 15 * 1024 * 1024 }, // 15MB
  fileFilter,
});

export const uploadDocument = multer({
  storage: documentStorage,
  limits: { fileSize: 15 * 1024 * 1024 }, // 15MB
  fileFilter,
});

export const uploadFamilyPhoto = multer({
  storage: familyPhotoStorage,
  limits: { fileSize: 15 * 1024 * 1024 }, // 15MB
  fileFilter,
});

export const uploadLogo = multer({
  storage: logoStorage,
  limits: { fileSize: 15 * 1024 * 1024 }, // 15MB
  fileFilter,
});

const userPhotoStorage = new CloudinaryStorage({
  cloudinary: cloudinary,
  params: {
    folder: 'user-photos',
    allowed_formats: ['jpg', 'jpeg', 'png', 'webp'],
    transformation: [{ width: 300, height: 300, crop: 'limit' }],
  },
});

const imageOnlyFilter = (req, file, cb) => {
  const allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];
  if (allowedTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error('Invalid file type. Only JPEG, PNG, and WEBP are allowed.'), false);
  }
};

export const uploadUserPhoto = multer({
  storage: userPhotoStorage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: imageOnlyFilter,
});

export const uploadDonationQr = multer({
  storage: donationQrStorage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
  fileFilter: imageOnlyFilter,
});

const chatImageStorage = new CloudinaryStorage({
  cloudinary: cloudinary,
  params: {
    folder: 'chat-images',
    allowed_formats: ['jpg', 'jpeg', 'png', 'webp'],
    transformation: [{ width: 1600, height: 1600, crop: 'limit', quality: 'auto' }],
  },
});

export const uploadChatImage = multer({
  storage: chatImageStorage,
  limits: { fileSize: 8 * 1024 * 1024 },
  fileFilter: imageOnlyFilter,
});

// Everything the member form can attach. The portrait is kept small; ID cards and
// certificates keep enough detail for their text to stay readable.
const memberFileStorage = new CloudinaryStorage({
  cloudinary: cloudinary,
  params: (req, file) =>
    file.fieldname === 'photo'
      ? {
          folder: 'family-members',
          allowed_formats: ['jpg', 'jpeg', 'png', 'gif', 'webp'],
          transformation: [{ width: 500, height: 500, crop: 'limit' }],
        }
      : {
          folder: 'documents',
          allowed_formats: ['jpg', 'jpeg', 'png', 'webp', 'pdf'],
          transformation: [{ width: 1600, height: 1600, crop: 'limit' }],
        },
});

export const uploadMemberFiles = multer({
  storage: memberFileStorage,
  limits: { fileSize: 15 * 1024 * 1024 }, // 15MB
  fileFilter,
}).fields(FILE_FIELDS.map((name) => ({ name, maxCount: 1 })));

// Single file uploads
export const uploadSinglePhoto = uploadMemberFiles;
export const uploadSingleDocument = uploadDocument.single('file');
export const uploadSingleFamilyPhoto = uploadFamilyPhoto.single('familyPhoto');
export const uploadSingleLogo = uploadLogo.single('logo');
export const uploadSingleDonationQr = uploadDonationQr.single('qr');
export const uploadSingleUserPhoto = uploadUserPhoto.single('photo');
export const uploadSingleChatImage = uploadChatImage.single('file');

// Multiple file uploads
export const uploadMultiplePhotos = uploadPhoto.array('photos', 5);
export const uploadMultipleDocuments = uploadDocument.array('files', 5);

// Generic upload middleware with error handling
export const handleUpload = (uploadMiddleware) => {
  return (req, res, next) => {
    uploadMiddleware(req, res, (err) => {
      if (err instanceof multer.MulterError) {
        if (err.code === 'LIMIT_FILE_SIZE') {
          return res.status(400).json({ 
            message: 'File too large. Maximum size is 15MB.',
            code: 'FILE_TOO_LARGE'
          });
        }
        return res.status(400).json({ 
          message: err.message,
          code: err.code
        });
      } else if (err) {
        return res.status(400).json({ 
          message: err.message,
          code: 'UPLOAD_ERROR'
        });
      }
      next();
    });
  };
};