import { defineStore } from "pinia";
import { ref, computed } from "vue";
import type { Product } from "@/types";

// Mock data for development
const mockProducts: Product[] = [
  {
    id: 1,
    name: "Laptop Dell XPS 15 - Intel Core i7, 16GB RAM, 512GB SSD",
    description: "Premium laptop with 15.6 inch Full HD display, dedicated graphics card",
    price: 24990000,
    originalPrice: 29990000,
    image: "https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=400",
    category: "electronics",
    stock: 15,
    rating: 4.5,
    reviewCount: 234,
    brand: "Dell",
    isPrime: true,
    discount: 17
  },
  {
    id: 2,
    name: "iPhone 15 Pro Max 256GB - Titanium Blue",
    description: "Premium smartphone with A17 Pro chip, 48MP camera",
    price: 32990000,
    originalPrice: 34990000,
    image: "https://images.unsplash.com/photo-1592899677977-9c10ca588bbd?w=400",
    category: "electronics",
    stock: 8,
    rating: 4.8,
    reviewCount: 567,
    brand: "Apple",
    isPrime: true,
    discount: 6
  },
  {
    id: 3,
    name: "Men's 100% Cotton T-Shirt - Multiple Colors",
    description: "Breathable cotton t-shirt, excellent sweat absorption, great fit",
    price: 199000,
    originalPrice: 299000,
    image: "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=400",
    category: "clothing",
    stock: 50,
    rating: 4.3,
    reviewCount: 89,
    brand: "Fashion",
    isPrime: true,
    discount: 33
  },
  {
    id: 4,
    name: "Nike Air Max 270 Sports Shoes - Size 40-44",
    description: "Air-cushioned sports shoes, comfortable, perfect for running and gym",
    price: 2490000,
    originalPrice: 3290000,
    image: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=400",
    category: "shoes",
    stock: 25,
    rating: 4.6,
    reviewCount: 156,
    brand: "Nike",
    isPrime: true,
    discount: 24
  },
  {
    id: 5,
    name: "Sony WH-1000XM5 Wireless Headphones",
    description: "Active noise canceling headphones, 30-hour battery, high-quality sound",
    price: 8990000,
    originalPrice: 10990000,
    image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400",
    category: "electronics",
    stock: 12,
    rating: 4.7,
    reviewCount: 423,
    brand: "Sony",
    isPrime: true,
    discount: 18
  },
  {
    id: 6,
    name: "Genuine Leather Bag - Office Style",
    description: "Genuine leather bag, multiple compartments, perfect for work and travel",
    price: 1290000,
    originalPrice: 1890000,
    image: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=400",
    category: "bags",
    stock: 18,
    rating: 4.4,
    reviewCount: 67,
    brand: "Leather",
    isPrime: false,
    discount: 32
  },
  {
    id: 7,
    name: "Apple Watch Series 9 Smartwatch",
    description: "Smartwatch with Always-On display, heart rate monitor, GPS",
    price: 10990000,
    originalPrice: 12990000,
    image: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400",
    category: "electronics",
    stock: 20,
    rating: 4.9,
    reviewCount: 789,
    brand: "Apple",
    isPrime: true,
    discount: 15
  },
  {
    id: 8,
    name: "Men's Slim Fit Jeans - Multiple Sizes",
    description: "Stretchable jeans, great fit, colorfast, won't fade",
    price: 599000,
    originalPrice: 799000,
    image: "https://images.unsplash.com/photo-1542272604-787c3835535d?w=400",
    category: "clothing",
    stock: 35,
    rating: 4.2,
    reviewCount: 134,
    brand: "Denim",
    isPrime: true,
    discount: 25
  }
];

export const useProductsStore = defineStore('products', () => {
    const products = ref<Product[]>([]);
    const loading = ref(false);

    const featuredProducts = computed(() => products.value.slice(0, 8));
    const dealsProducts = computed(() => 
      products.value.filter(p => p.discount && p.discount > 20).slice(0, 4)
    );
    const electronicsProducts = computed(() => 
      products.value.filter(p => p.category === 'electronics').slice(0, 4)
    );

    const fetchProducts = async () => {
        loading.value = true;
        try {
            // Simulate API call
            await new Promise(resolve => setTimeout(resolve, 500));
            products.value = mockProducts;
        } catch (error) {
            console.error('Error fetching products:', error);
            // Fallback to mock data
            products.value = mockProducts;
        } finally {
            loading.value = false;
        }
    };

    const getProductById = (id: number) => {
        return products.value.find(p => p.id === id);
    };

    return {
        products,
        loading,
        featuredProducts,
        dealsProducts,
        electronicsProducts,
        fetchProducts,
        getProductById
    };
});