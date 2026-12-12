import express from 'express'

const sizeMb = Number(process.env.MAX_IMAGE_SIZE_MB || 8)
export const imageBody = express.raw({ type: ['image/*', 'application/octet-stream'], limit: `${sizeMb}mb` })
