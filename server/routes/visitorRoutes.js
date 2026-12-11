
import { Router } from 'express'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

import Visitor from '../models/Visitor.js'
import { protect } from '../middleware/authMiddleware.js'
import upload from '../middleware/upload.js'

const router = Router()

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const uploadFolder = path.resolve(__dirname, '../uploads')

router.use(protect)

// Delete an old visitor photo safely
const deletePhoto = (photo) => {
  if (!photo || !photo.startsWith('/uploads/')) return

  const filename = path.basename(photo)
  const filePath = path.join(uploadFolder, filename)

  if (fs.existsSync(filePath)) {
    fs.unlinkSync(filePath)
  }
}

// GET ALL VISITORS
router.get('/', async (req, res) => {
  try {
    const visitors = await Visitor.find().sort({ createdAt: -1 })
    res.json({ visitors })
  } catch {
    res.status(500).json({ message: 'Could not load visitors' })
  }
})

// GET SINGLE VISITOR
router.get('/:id', async (req, res) => {
  try {
    const visitor = await Visitor.findById(req.params.id)

    if (!visitor) {
      return res.status(404).json({ message: 'Visitor not found' })
    }

    res.json({ visitor })
  } catch {
    res.status(400).json({ message: 'Invalid visitor ID' })
  }
})

// REGISTER VISITOR WITH PHOTO
router.post('/', upload.single('photo'), async (req, res) => {
  try {
    const { name, email, phone, purpose, personToMeet } = req.body

    if (!name || !email || !phone || !purpose) {
      if (req.file) deletePhoto(`/uploads/${req.file.filename}`)
      return res.status(400).json({
        message: 'Please complete all required fields'
      })
    }

    const visitor = await Visitor.create({
      name,
      email,
      phone,
      purpose,
      personToMeet,
      photo: req.file ? `/uploads/${req.file.filename}` : '',
      createdBy: req.user._id
    })

    res.status(201).json({ visitor })
  } catch (error) {
    if (req.file) deletePhoto(`/uploads/${req.file.filename}`)
    console.error(error)
    res.status(500).json({ message: 'Could not register visitor' })
  }
})

// UPDATE VISITOR WITH OPTIONAL NEW PHOTO
router.put('/:id', upload.single('photo'), async (req, res) => {
  try {
    const { name, email, phone, purpose, personToMeet } = req.body

    const visitor = await Visitor.findById(req.params.id)

    if (!visitor) {
      if (req.file) deletePhoto(`/uploads/${req.file.filename}`)
      return res.status(404).json({ message: 'Visitor not found' })
    }

    visitor.name = name ?? visitor.name
    visitor.email = email ?? visitor.email
    visitor.phone = phone ?? visitor.phone
    visitor.purpose = purpose ?? visitor.purpose
    visitor.personToMeet = personToMeet ?? visitor.personToMeet

    if (req.file) {
      const oldPhoto = visitor.photo
      visitor.photo = `/uploads/${req.file.filename}`
      deletePhoto(oldPhoto)
    }

    await visitor.save()

    res.json({ visitor })
  } catch (error) {
    if (req.file) deletePhoto(`/uploads/${req.file.filename}`)
    console.error(error)
    res.status(400).json({ message: 'Could not update visitor' })
  }
})

// DELETE VISITOR
router.delete('/:id', async (req, res) => {
  try {
    const visitor = await Visitor.findByIdAndDelete(req.params.id)

    if (!visitor) {
      return res.status(404).json({ message: 'Visitor not found' })
    }

    deletePhoto(visitor.photo)

    res.json({ message: 'Visitor deleted' })
  } catch {
    res.status(400).json({ message: 'Could not delete visitor' })
  }
})

// CHECK IN
router.patch('/:id/checkin', async (req, res) => {
  try {
    const visitor = await Visitor.findByIdAndUpdate(
      req.params.id,
      {
        status: 'Checked In',
        checkIn: new Date(),
        checkOut: null
      },
      { new: true }
    )

    if (!visitor) {
      return res.status(404).json({ message: 'Visitor not found' })
    }

    res.json({ visitor })
  } catch {
    res.status(400).json({ message: 'Check-in failed' })
  }
})

// CHECK OUT
router.patch('/:id/checkout', async (req, res) => {
  try {
    const visitor = await Visitor.findByIdAndUpdate(
      req.params.id,
      {
        status: 'Checked Out',
        checkOut: new Date()
      },
      { new: true }
    )

    if (!visitor) {
      return res.status(404).json({ message: 'Visitor not found' })
    }

    res.json({ visitor })
  } catch {
    res.status(400).json({ message: 'Check-out failed' })
  }
})

export default router
