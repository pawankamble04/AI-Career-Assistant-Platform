import multer from "multer";

const allowedMimeTypes = new Set(["application/pdf"]);

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 5 * 1024 * 1024
  },
  fileFilter: (_req, file, callback) => {
    const hasPdfMimeType = allowedMimeTypes.has(file.mimetype);
    const hasPdfExtension = file.originalname.toLowerCase().endsWith(".pdf");

    if (!hasPdfMimeType && !hasPdfExtension) {
      callback(
        Object.assign(new Error("Only PDF resumes are supported right now."), {
          status: 400
        })
      );
      return;
    }

    callback(null, true);
  }
});

export const uploadResumePdf = upload.single("resume");

