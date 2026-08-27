const defaultProducts = [
  {
    id: 1,
    title: "Laptop",
    price: 40000,
originalPrice: 50000,
discount: 20,
    category: "💻 Electronics",
    rating: 4.8,
    reviews: 150,
    brand: "Lenovo",
stock: 20,
    delivery: "Tomorrow",
    description: "Powerful laptop with Intel Core i7 processor, 16GB RAM, 512GB SSD and Full HD display.",
    image: "images/laptop1.webp"
  },
  {
    id: 2,
    title: "Headphones",
    price: 2000,
originalPrice: 2500,
discount: 20,
    category: "💻 Electronics",
    rating: 4.5,
    reviews: 87,
    brand: "Sony",
    stock: "In Stock",
    delivery: "Tomorrow",
    description: "Wireless Bluetooth headphones with noise cancellation and 30 hours battery backup.",
    image: "images/headphone.jfif"
  },
  {
    id: 3,
    title: "Smart Watch",
price: 5600,
originalPrice: 7000,
discount: 20,
    category: "💻 Electronics",
    rating: 4.6,
    reviews: 210,
    brand: "Samsung",
    stock: "In Stock",
    delivery: "Tomorrow",
    description: "AMOLED display, heart rate monitor, GPS and 7 days battery life.",
    image: "images/smartwatch1.jpg"
  },
  {
    id: 4,
    title: "Keyboard",
    price: 1500,
    category: "💻 Electronics",
    rating: 4.6,
    reviews: 210,
    brand: "Logitech",
    stock: "In Stock",
    delivery: "Tomorrow",
    description: "Mechanical RGB gaming keyboard with durable switches and backlit keys.",
    image: "images/keyboard.jfif"
  },
  {
    id: 5,
    title: "Men T-Shirt",
    price: 1200,
    category: "👔 Men",
    rating: 4.6,
    reviews: 210,
    brand: "Nike",
    stock: "In Stock",
    delivery: "Tomorrow",
    description: "Comfortable and breathable 100% cotton crewneck t-shirt, perfect for casual wear.",
    image: "images/Men T-Shirt.jfif"
  },
  {
    id: 6,
    title: "Men Shoes",
    price: 3200,
    category: "👔 Men",
    rating: 4.6,
    reviews: 210,
    brand: "Adidas",
    stock: "In Stock",
    delivery: "Tomorrow",
    description: "Lightweight running shoes with cushioned insoles and breathable mesh upper panels.",
    image: "images/Men Shoes.jfif"
  },
  {
    id: 7,
    title: "Women Dress",
    price: 2800,
    category: "👗 Women",
    rating: 4.6,
    reviews: 210,
    brand: "Zara",
    stock: "In Stock",
    delivery: "Tomorrow",
    description: "Elegant floral print summer dress with an A-line silhouette and lightweight fabric.",
    image: "images/women-dress.jfif"
  },
  {
    id: 8,
    title: "Women Handbag",
    price: 2200,
    category: "👗 Women",
    rating: 4.6,
    reviews: 210,
    brand: "Baggit",
    stock: "In Stock",
    delivery: "Tomorrow",
    description: "Stylish faux leather shoulder bag featuring spacious compartments and sturdy zip closures.",
    image: "images/Women Handbag.jfif"
  },
  {
    id: 9,
    title: "Gold Ring",
    price: 15000,
    category: "💍 Jewelry",
    rating: 4.6,
    reviews: 210,
    brand: "Tanishq",
    stock: "In Stock",
    delivery: "Tomorrow",
    description: "Exquisite 22-karat yellow gold ring set featuring a classic minimal design.",
    image: "images/ring.jfif"
  },
  {
    id: 10,
    title: "Silver Necklace",
    price: 4500,
    category: "💍 Jewelry",
    rating: 4.6,
    reviews: 210,
    brand: "Tanishq",
    stock: "In Stock",
    delivery: "Tomorrow",
    description: "Elegant sterling silver necklace suitable for daily wear and special occasions.",
    image: "images/necklace.jfif"
  },
  {
    id: 11,
    title: "Gaming Mouse",
    price: 1800,
    category: "💻 Electronics",
    rating: 4.7,
    reviews: 340,
    brand: "Razer",
    stock: "In Stock",
    delivery: "Tomorrow",
    description: "Ergonomic wired gaming mouse with 8500 DPI optical sensor and customizable RGB lighting.",
    image: "https://images.unsplash.com/photo-1615663245857-ac93bb7c39e7?auto=format&fit=crop&w=500&q=80"
  },
  {
    id: 12,
    title: "Bluetooth Speaker",
    price: 3500,
    category: "💻 Electronics",
    rating: 4.4,
    reviews: 189,
    brand: "JBL",
    stock: "In Stock",
    delivery: "2-3 Days",
    description: "Portable waterproof speaker delivering powerful bass and crystal-clear high frequencies.",
    image: "https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?auto=format&fit=crop&w=500&q=80"
  },
  {
    id: 13,
    title: "Power Bank",
    price: 2000,
    category: "💻 Electronics",
    rating: 4.3,
    reviews: 420,
    brand: "Anker",
    stock: "In Stock",
    delivery: "Tomorrow",
    description: "20000mAh ultra-high capacity battery bank featuring high-speed power delivery charging.",
    image: "images/Power Bank.webp"
  },
  {
    id: 14,
    title: "Men Denim Jacket",
    price: 4500,
    category: "👔 Men",
    rating: 4.5,
    reviews: 95,
    brand: "Levi's",
    stock: "In Stock",
    delivery: "Tomorrow",
    description: "Classic rugged denim jacket with button closures and practical side-slit welt pockets.",
    image: "https://images.unsplash.com/photo-1576995853123-5a10305d93c0?auto=format&fit=crop&w=500&q=80"
  },
  {
    id: 15,
    title: "Men Wallet",
    price: 999,
    category: "👔 Men",
    rating: 4.2,
    reviews: 130,
    brand: "Tommy Hilfiger",
    stock: "In Stock",
    delivery: "Tomorrow",
    description: "Genuine leather bifold wallet featuring multiple card slots and an integrated coin pouch.",
    image: "https://images.unsplash.com/photo-1627123424574-724758594e93?auto=format&fit=crop&w=500&q=80"
  },
  {
    id: 16,
    title: "Men Sunglasses",
    price: 6500,
    category: "👔 Men",
    rating: 4.7,
    reviews: 74,
    brand: "Ray-Ban",
    stock: "Out of Stock",
    delivery: "5-7 Days",
    description: "Classic aviator sunglasses providing maximum comfort and full ultraviolet protection.",
    image: "https://images.unsplash.com/photo-1511499767150-a48a237f0083?auto=format&fit=crop&w=500&q=80"
  },
  {
    id: 17,
    title: "Women Skirt",
    price: 1800,
    category: "👗 Women",
    rating: 4.4,
    reviews: 88,
    brand: "H&M",
    stock: "In Stock",
    delivery: "Tomorrow",
    description: "High-waisted pleated midi skirt styled in a flowy, premium blend fabric.",
    image: "https://images.unsplash.com/photo-1577900232427-18219b9166a0?q=80&w=600&auto=format&fit=crop"
  },
  {
    id: 18,
    title: "Women Winter Coat",
    price: 7500,
    category: "👗 Women",
    rating: 4.8,
    reviews: 112,
    brand: "Uniqlo",
    stock: "In Stock",
    delivery: "Tomorrow",
    description: "Ultra-warm down jacket packed with lightweight insulation and a weather-resistant shell.",
    image: "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&w=500&q=80"
  },
  {
    id: 19,
    title: "Women Heels",
    price: 3999,
    category: "👗 Women",
    rating: 4.3,
    reviews: 65,
    brand: "Steve Madden",
    stock: "In Stock",
    delivery: "2-3 Days",
    description: "Sleek pointed-toe pumps with comfortable insoles, ideal for formal evenings.",
    image: "https://images.unsplash.com/photo-1543163521-1bf539c55dd2?auto=format&fit=crop&w=500&q=80"
  },
  {
    id: 20,
    title: "Diamond Earrings",
    price: 28000,
    category: "💍 Jewelry",
    rating: 4.9,
    reviews: 45,
    brand: "Malabar Gold",
    stock: "In Stock",
    delivery: "2-3 Days",
    description: "Stunning 18-karat white gold stud earrings featuring laboratory-certified brilliant diamonds.",
    image: "https://images.unsplash.com/photo-1635767798638-3e25273a8236?auto=format&fit=crop&w=500&q=80"
  },
  {
    id: 21,
    title: "Silver Bracelet",
    price: 3200,
    category: "💍 Jewelry",
    rating: 4.5,
    reviews: 140,
    brand: "Giva",
    stock: "In Stock",
    delivery: "Tomorrow",
    description: "Adjustable sterling silver charm bracelet treated with rhodium plating for lasting shine.",
    image: "https://images.unsplash.com/photo-1611591437281-460bfbe1220a?auto=format&fit=crop&w=500&q=80"
  },
  {
    id: 22,
    title: "Coffee Maker",
    price: 8500,
    category: "🍳 Home & Kitchen",
    rating: 4.6,
    reviews: 290,
    brand: "Philips",
    stock: "In Stock",
    delivery: "Tomorrow",
    description: "Drip coffee machine built with an integrated thermal jug and automatic shut-off feature.",
    image: "images/Coffee Maker.webp"
  },
  {
    id: 23,
    title: "Air Fryer",
    price: 9500,
    category: "🍳 Home & Kitchen",
    rating: 4.7,
    reviews: 512,
    brand: "Havells",
    stock: "In Stock",
    delivery: "Tomorrow",
    description: "Digital air fryer using rapid air technology to fry healthy, crispy dishes using minimal oil.",
    image: "images/air_fryer1.webp"
  },
  {
    id: 24,
    title: "Blender Juicer",
    price: 4200,
    category: "🍳 Home & Kitchen",
    rating: 4.4,
    reviews: 175,
    brand: "NutriBullet",
    stock: "In Stock",
    delivery: "Tomorrow",
    description: "High-speed nutrient extractor equipped with stainless steel cyclonic blending blades.",
    image: "https://images.unsplash.com/photo-1578643463396-0997cb5328c1?auto=format&fit=crop&w=500&q=80"
  },
  {
    id: 25,
    title: "Yoga Mat",
    price: 1500,
    category: "🏋️ Fitness",
    rating: 4.6,
    reviews: 640,
    brand: "Reebok",
    stock: "In Stock",
    delivery: "Tomorrow",
    description: "6mm high-density padded exercise mat designed with a double-sided non-slip surface texture.",
    image: "https://images.unsplash.com/photo-1601925260368-ae2f83cf8b7f?auto=format&fit=crop&w=500&q=80"
  },
  {
    id: 26,
    title: "Dumbbells Set",
    price: 5500,
    category: "🏋️ Fitness",
    rating: 4.5,
    reviews: 215,
    brand: "Decathlon",
    stock: "In Stock",
    delivery: "2-3 Days",
    description: "Adjustable iron dumbbell weight plates set bundled with secure star-lock chrome collars.",
    image: "https://images.unsplash.com/photo-1638536532686-d610adfc8e5c?auto=format&fit=crop&w=500&q=80"
  },
  {
    id: 27,
    title: "Fitness Tracker",
    price: 3800,
    category: "🏋️ Fitness",
    rating: 4.3,
    reviews: 405,
    brand: "Fitbit",
    stock: "In Stock",
    delivery: "Tomorrow",
    description: "Slim waterproof fitness tracker recording step counts, daily caloric burn, and sleep cycles.",
    image: "https://images.unsplash.com/photo-1575311373937-040b8e1fd5b6?auto=format&fit=crop&w=500&q=80"
  },
  {
    id: 28,
    title: "Desk Lamp",
    price: 1800,
    category: "💻 Electronics",
    rating: 4.5,
    reviews: 98,
    brand: "Wipro",
    stock: "In Stock",
    delivery: "Tomorrow",
    description: "Dimmable eye-care LED desk lamp sporting flexible neck placement and a USB port.",
    image: "https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=500&q=80"
  },
  {
    id: 29,
    title: "Leather Boots",
    price: 5200,
    category: "👔 Men",
    rating: 4.6,
    reviews: 84,
    brand: "Woodland",
    stock: "In Stock",
    delivery: "2-3 Days",
    description: "Heavy-duty outdoor nubuck leather boots boasting thick grooved high-traction rubber soles.",
    image: "https://images.unsplash.com/photo-1608256246200-53e635b5b65f?auto=format&fit=crop&w=500&q=80"
  },
  {
    id: 30,
    title: "Women Scarf",
    price: 600,
    category: "👗 Women",
    rating: 4.2,
    reviews: 150,
    brand: "Fabindia",
    stock: "In Stock",
    delivery: "Tomorrow",
    description: "Lightweight and breathable hand-woven premium cotton scarf detailed with traditional prints.",
    image: "https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=500&q=80"
  }
];



let products =
    JSON.parse(localStorage.getItem("products")) ||
    defaultProducts;


products = products.map(product => {

    const currentPrice = Number(product.price) || 0;

    const originalPrice =
        Number(product.originalPrice) > 0
            ? Number(product.originalPrice)
            : currentPrice;

    const discount =
        Number(product.discount) || 0;

    return {
        ...product,

        price: currentPrice,

        originalPrice: originalPrice,

        discount: discount
    };

});


localStorage.setItem(
    "products",
    JSON.stringify(products)
);