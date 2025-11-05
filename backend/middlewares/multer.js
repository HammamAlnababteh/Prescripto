// middlewares/multer.js
import multer from "multer";
import fs from "fs";

// تأكد أن مجلد uploads موجود (أو ينشأ تلقائيًا)
const uploadPath = "uploads/";
if (!fs.existsSync(uploadPath)) {
    fs.mkdirSync(uploadPath);
}

const storage = multer.diskStorage({
    destination: function (req, file, callback) {
        callback(null, uploadPath); // مجلد تخزين مؤقت للصور
    },
    filename: function (req, file, callback) {
        callback(null, Date.now() + "-" + file.originalname);
    },
});

const upload = multer({ storage });

export default upload;
