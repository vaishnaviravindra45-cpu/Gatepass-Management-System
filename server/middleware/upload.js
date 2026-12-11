
import multer from 'multer'
import path from 'node:path'
import fs from 'node:fs'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const uploadFolder = path.resolve(__dirname, '../uploads')

fs.mkdirSync(uploadFolder, { recursive: true })

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    cb(null, uploadFolder)
  },

  filename: (_req, file, cb) => {
    const extension = path.extname(file.originalname).toLowerCase()
    const uniqueName = `visitor-${Date.now()}-${Math.round(Math.random() * 1e9)}${extension}`
    cb(null, uniqueName)
  }
})

const fileFilter = (_req, file, cb) => {
  if (file.mimetype.startsWith('image/')) {
    cb(null, true)
  } else {
    cb(new Error('Only image files are allowed'))
  }
}

const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 5 * 1024 * 1024 }
})

export default upload
