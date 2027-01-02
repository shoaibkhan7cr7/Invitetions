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
  {
    id: 'royal', name: 'Royal Noor', category: 'Wedding & celebrations',
    description: 'Navy and gold doors open to a celebration by lantern light.',
    colors: ['#08182e', '#d4b074'],
    image: '/ornaments/royal-cover.jpg', href: '/build?style=royal',
  },
  { id: 'navy-lantern', name: 'Noor Lantern', category: 'Wedding & celebrations', description: 'A navy mehraab glowing with golden lanterns.', colors: ['#081b39', '#d4b074'], image: '/ornaments/navy-lantern.jpg', href: '/build?style=navy-lantern' },
  { id: 'navy-floral', name: 'Noor Garden', category: 'Wedding & celebrations', description: 'Blue flowers and a golden arch frame your celebration.', colors: ['#081b39', '#d4b074'], image: '/ornaments/navy-floral.jpg', href: '/build?style=navy-floral' },
  { id: 'navy-stage', name: 'Midnight Stage', category: 'Wedding & celebrations', description: 'Midnight curtains open beneath a chandelier.', colors: ['#081b39', '#d4b074'], image: '/ornaments/navy-stage.jpg', href: '/build?style=navy-stage' },
]

