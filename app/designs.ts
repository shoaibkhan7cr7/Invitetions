import cover from '../download.png'
import type { Card } from './model'
export type Design = {
  id: Card['design']
  name: string
  description: string
  category: string
  colors: string[]
  image: string
  href: string
}

// Add a design here once its builder route is ready.
export const designs: Design[] = [
  {
    id: 'mehraab',
    image: cover.src,
    name: 'Mehraab',
    description: 'Rose-coloured doors, a little anticipation, and a celebration worth opening.',
    category: 'Wedding & celebrations',
    colors: ['#f4ead5', '#dda8b4', '#8d2434', '#225d4c', '#17233d'],
    href: '/build?style=mehraab',
  },
  {
    id: 'gulbahar',
    name: 'Gulbahar',
    category: 'Wedding & celebrations',
    description: 'Sage leaves, a blush ribbon and a wax seal open to reveal your invitation.',
    colors: ['#f4ead5', '#dda8b4', '#8d2434', '#225d4c', '#17233d'],
    image: '/ornaments/gulbahar.jpg',
    href: '/build?style=gulbahar',
  },
  {
    id: 'curtain', name: 'Red Curtain', category: 'Wedding & celebrations',
    description: 'A dramatic red curtain opens to reveal your invitation.',
    colors: ['#f4ead5', '#dda8b4', '#8d2434', '#225d4c', '#17233d'],
    image: '/ornaments/curtain.jpg', href: '/build?style=curtain',
  },
]
