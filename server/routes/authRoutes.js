import { Router } from 'express'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import User from '../models/User.js'
import { protect } from '../middleware/authMiddleware.js'
const router=Router()
const makeToken=user=>jwt.sign({id:user._id,role:user.role},process.env.JWT_SECRET,{expiresIn:'1d'})
router.post('/register',async(req,res)=>{
 try{
  const {name,email,password,role='staff'}=req.body
  if(!name||!email||!password)return res.status(400).json({message:'Name, email and password are required'})
  if(password.length<6)return res.status(400).json({message:'Password must contain at least 6 characters'})
  if(!['admin','staff'].includes(role))return res.status(400).json({message:'Invalid role'})
  const exists=await User.findOne({email:email.toLowerCase()})
  if(exists)return res.status(409).json({message:'An account with this email already exists'})
  const user=await User.create({name,email,password:await bcrypt.hash(password,12),role})
  res.status(201).json({token:makeToken(user),user:{id:user._id,name:user.name,email:user.email,role:user.role}})
 }catch(e){res.status(500).json({message:'Could not create account'})}
})
router.post('/login',async(req,res)=>{
 try{
  const {email,password}=req.body
  const user=await User.findOne({email:email?.toLowerCase()})
  if(!user||!await bcrypt.compare(password||'',user.password))return res.status(401).json({message:'Incorrect email or password'})
  res.json({token:makeToken(user),user:{id:user._id,name:user.name,email:user.email,role:user.role}})
 }catch{res.status(500).json({message:'Login failed'})}
})
router.get('/profile',protect,(req,res)=>res.json({user:{id:req.user._id,name:req.user.name,email:req.user.email,role:req.user.role}}))
export default router