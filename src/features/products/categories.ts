import type { Component } from 'vue'
import {
  BookOpenIcon,
  DevicePhoneMobileIcon,
  HomeIcon,
  PuzzlePieceIcon,
  ShoppingBagIcon,
  SparklesIcon,
  TrophyIcon,
  TruckIcon,
} from '@heroicons/vue/24/outline'

export interface Category {
  id: string
  name: string
  icon: Component
}

export const CATEGORIES: readonly Category[] = [
  { id: 'electronics', name: 'Electronics', icon: DevicePhoneMobileIcon },
  { id: 'clothing', name: 'Fashion', icon: ShoppingBagIcon },
  { id: 'home', name: 'Home & Kitchen', icon: HomeIcon },
  { id: 'books', name: 'Books', icon: BookOpenIcon },
  { id: 'sports', name: 'Sports', icon: TrophyIcon },
  { id: 'beauty', name: 'Beauty', icon: SparklesIcon },
  { id: 'toys', name: 'Toys', icon: PuzzlePieceIcon },
  { id: 'automotive', name: 'Automotive', icon: TruckIcon },
]

export function findCategory(id: string | undefined): Category | undefined {
  return CATEGORIES.find((category) => category.id === id)
}
