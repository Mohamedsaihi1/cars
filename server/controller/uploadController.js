// Called after multer saved the file into server/uploads.
export const uploadImage = async (request, response) => {
  try {
    if (!request.file) {
      return response.status(400).json({ message: "No image received" });
    }
    return response.status(201).json({ url: `/uploads/${request.file.filename}` });
  } catch (error) {
    return response.status(500).json({ message: error.message });
  }
};
