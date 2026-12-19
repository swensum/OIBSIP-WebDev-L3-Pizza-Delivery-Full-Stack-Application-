
import cloudinary from '../config/cloudinary.js'
import { ApiError } from '../utils/ApiError.js'
import { asyncHandler } from '../utils/asyncHandler.js'

export const uploadPizzaImage = asyncHandler(async (req, res) => {
  if (!req.file) {
    throw ApiError.badRequest('Please select an image to upload.')
  }

  const result = await new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder: 'forno/pizzas',
        resource_type: 'image',
      },
      (error, uploadedImage) => {
        if (error) reject(error)
        else resolve(uploadedImage)
      },
    )

    stream.end(req.file.buffer)
  })

  res.status(200).json({
    message: 'Pizza image uploaded successfully.',
    image: result.secure_url,
  })
})
