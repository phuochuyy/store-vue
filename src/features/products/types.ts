import type { Component } from 'vue'

export interface Product {
  id: number
  name: string
  description: string
  price: number
  originalPrice?: number
  image: string
  images?: string[]
  category: string
  stock: number
  rating: number
  reviewCount: number
  brand?: string
  isPrime?: boolean
  discount?: number
}

export interface Category {
  id: string
  name: string
  icon: Component
}

/** Filters for the product list, as carried in the URL query. */
export interface ProductFilters {
  search?: string
  category?: string
  deals?: boolean
}
