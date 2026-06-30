const mongoose = require('mongoose');
const dotenv = require('dotenv');
const colors = require('colors');
const path = require('path');

dotenv.config({ path: path.join(__dirname, '../.env') });

const User = require('../models/User');
const Restaurant = require('../models/Restaurant');
const MenuItem = require('../models/MenuItem');
const Order = require('../models/Order');
const Category = require('../models/Category');

const connectDB = require('../config/db');

const categories = [
  { name: 'Burgers', emoji: '🍔', color: '#FF6B35' },
  { name: 'Pizza', emoji: '🍕', color: '#E63946' },
  { name: 'Sushi', emoji: '🍱', color: '#2D6A4F' },
  { name: 'Biryani', emoji: '🍛', color: '#F4A261' },
  { name: 'Tacos', emoji: '🌮', color: '#457B9D' },
  { name: 'Pasta', emoji: '🍝', color: '#E9C46A' },
  { name: 'Desserts', emoji: '🍰', color: '#C77DFF' },
  { name: 'Drinks', emoji: '🧋', color: '#80B918' },
];

const seedDB = async () => {
  await connectDB();

  // Clear existing data
  await User.deleteMany();
  await Restaurant.deleteMany();
  await MenuItem.deleteMany();
  await Order.deleteMany();
  await Category.deleteMany();
  console.log('🗑️  Cleared existing data'.red);

  // Seed categories
  await Category.insertMany(categories);
  console.log('✅ Categories seeded'.green);

  // Seed users
  const admin = await User.create({ name: 'Admin User', email: 'admin@foodrush.com', password: 'admin123', role: 'admin', phone: '+1-555-0001', address: '1 Admin Plaza, NY' });
  const owner1 = await User.create({ name: 'Marco Rossi', email: 'marco@burgerpalace.com', password: 'owner123', role: 'owner', phone: '+1-555-0002', address: '42 Grill St, NY' });
  const owner2 = await User.create({ name: 'Yuki Tanaka', email: 'yuki@sakurasushi.com', password: 'owner123', role: 'owner', phone: '+1-555-0003', address: '88 Cherry Ave, NY' });
  const owner3 = await User.create({ name: 'Ahmed Khan', email: 'ahmed@spicetrail.com', password: 'owner123', role: 'owner', phone: '+1-555-0004', address: '15 Spice Lane, NY' });
  const customer = await User.create({ name: 'Jordan Lee', email: 'jordan@example.com', password: 'user123', role: 'customer', phone: '+1-555-0010', address: '5 Park Ave, NY' });
  console.log('✅ Users seeded'.green);

  // Seed restaurants
  const rest1 = await Restaurant.create({ owner: owner1._id, name: 'Burger Palace', description: 'Craft burgers with locally sourced beef. Hand-pressed patties, brioche buns, and sauces made in-house daily since 1987.', cuisine: ['Burgers', 'American'], categories: ['Burgers'], address: '42 Grill Street, Downtown NY', phone: '+1-555-1001', email: 'hello@burgerpalace.com', coverImage: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=800&q=80', rating: 4.8, reviewCount: 1247, deliveryTime: '20-30', deliveryFee: 2.99, minimumOrder: 15, isOpen: true, isApproved: true, isFeatured: true, tags: ['Best Seller', 'Fast Delivery'] });
  const rest2 = await Restaurant.create({ owner: owner2._id, name: 'Sakura Sushi', description: 'Authentic Japanese omakase experience. Fresh fish flown in daily from Tsukiji. Every roll is a small work of art.', cuisine: ['Sushi', 'Japanese'], categories: ['Sushi'], address: '88 Cherry Blossom Ave, Midtown NY', phone: '+1-555-1002', email: 'reservations@sakurasushi.com', coverImage: 'https://images.unsplash.com/photo-1579584425555-c3ce17fd4351?w=800&q=80', rating: 4.9, reviewCount: 892, deliveryTime: '35-50', deliveryFee: 4.99, minimumOrder: 30, isOpen: true, isApproved: true, isFeatured: true, tags: ['Premium', 'Fresh Daily'] });
  const rest3 = await Restaurant.create({ owner: owner3._id, name: 'The Spice Trail', description: 'Slow-cooked Dum Biryani and kebabs from family recipes passed through generations. The aroma will find you first.', cuisine: ['Biryani', 'Pakistani', 'Indian'], categories: ['Biryani'], address: '15 Spice Lane, East Village NY', phone: '+1-555-1003', email: 'orders@spicetrail.com', coverImage: 'https://images.unsplash.com/photo-1563379091339-03246963d51c?w=800&q=80', rating: 4.7, reviewCount: 2103, deliveryTime: '40-55', deliveryFee: 1.99, minimumOrder: 20, isOpen: true, isApproved: true, isFeatured: false, tags: ['Most Popular', 'Halal'] });
  const rest4 = await Restaurant.create({ owner: owner1._id, name: 'Napoli Nights', description: 'Wood-fired Neapolitan pizzas with San Marzano tomatoes and buffalo mozzarella. Certified authentic.', cuisine: ['Pizza', 'Italian'], categories: ['Pizza'], address: '7 Via Roma, Little Italy NY', phone: '+1-555-1004', email: 'ciao@napolinights.com', coverImage: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?w=800&q=80', rating: 4.6, reviewCount: 1580, deliveryTime: '25-40', deliveryFee: 3.49, minimumOrder: 18, isOpen: true, isApproved: true, isFeatured: true, tags: ['Wood Fired', 'Authentic'] });
  const rest5 = await Restaurant.create({ owner: owner2._id, name: 'Dulce Vida', description: 'Artisanal desserts, pastries, and specialty coffee. Every bite handcrafted with Belgian chocolate and seasonal fruits.', cuisine: ['Desserts', 'Café'], categories: ['Desserts', 'Drinks'], address: '3 Sweet Street, West Village NY', phone: '+1-555-1005', email: 'hello@dulcevida.com', coverImage: 'https://images.unsplash.com/photo-1563729784474-d77dbb933a9e?w=800&q=80', rating: 4.9, reviewCount: 734, deliveryTime: '20-35', deliveryFee: 2.49, minimumOrder: 12, isOpen: true, isApproved: true, isFeatured: false, tags: ['Sweet', 'Vegan Options'] });
  const rest6 = await Restaurant.create({ owner: owner3._id, name: 'Taco Libre', description: 'Street-style tacos from Mexico City roads. Fresh corn tortillas pressed hourly, al pastor carved fresh.', cuisine: ['Tacos', 'Mexican'], categories: ['Tacos'], address: '22 Cinco Ave, Chelsea NY', phone: '+1-555-1006', email: 'hola@tacolibre.com', coverImage: 'https://images.unsplash.com/photo-1565299585323-38d6b0865b47?w=800&q=80', rating: 4.5, reviewCount: 967, deliveryTime: '15-25', deliveryFee: 1.49, minimumOrder: 10, isOpen: true, isApproved: false, isFeatured: false, tags: ['Street Food', 'Authentic'] });

  console.log('✅ Restaurants seeded'.green);

  // Seed menu items
  const menuData = [
    // Burger Palace
    { restaurant: rest1._id, name: 'The Classic Smash', description: 'Double smash patty, American cheese, dill pickle, caramelized onions, house sauce on brioche bun', price: 14.99, category: 'Burgers', image: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=400&q=80', isPopular: true, isVeg: false, calories: 780, prepTime: 12, rating: 4.8 },
    { restaurant: rest1._id, name: 'Black Truffle Burger', description: 'Wagyu beef, black truffle aioli, aged Gruyère, arugula, tomato confit on pretzel bun', price: 22.99, category: 'Burgers', image: 'https://images.unsplash.com/photo-1594212699903-ec8a3eca50f5?w=400&q=80', isPopular: true, isVeg: false, calories: 920, prepTime: 15, rating: 4.9 },
    { restaurant: rest1._id, name: 'Garden Smash (V)', description: 'Chickpea-quinoa patty, avocado, sprouts, roasted peppers, tahini on whole wheat', price: 13.99, category: 'Burgers', image: 'https://images.unsplash.com/photo-1520072959219-c595dc870360?w=400&q=80', isPopular: false, isVeg: true, calories: 560, prepTime: 10, rating: 4.5 },
    { restaurant: rest1._id, name: 'Truffle Fries', description: 'Hand-cut fries tossed in truffle oil, Parmesan, chives, served with aioli', price: 7.99, category: 'Burgers', image: 'https://images.unsplash.com/photo-1573080496219-bb080dd4f877?w=400&q=80', isPopular: true, isVeg: true, calories: 380, prepTime: 8, rating: 4.7 },
    { restaurant: rest1._id, name: 'Onion Ring Tower', description: 'Beer-battered thick-cut rings, house chipotle-lime dip', price: 6.99, category: 'Burgers', image: 'https://images.unsplash.com/photo-1639024471283-03518883512d?w=400&q=80', isPopular: false, isVeg: true, calories: 290, prepTime: 8, rating: 4.4 },
    { restaurant: rest1._id, name: 'Vanilla Dream Shake', description: 'Madagascar vanilla, whole milk, house-churned ice cream, fresh whipped cream', price: 6.99, category: 'Drinks', image: 'https://images.unsplash.com/photo-1572490122747-3968b75cc699?w=400&q=80', isPopular: false, isVeg: true, calories: 480, prepTime: 5, rating: 4.6 },
    // Sakura Sushi
    { restaurant: rest2._id, name: 'Dragon Roll', description: 'Shrimp tempura inside, avocado on top, eel sauce drizzle, toasted sesame', price: 18.99, category: 'Sushi', image: 'https://images.unsplash.com/photo-1617196034183-421b4040ed20?w=400&q=80', isPopular: true, isVeg: false, calories: 420, prepTime: 20, rating: 4.9 },
    { restaurant: rest2._id, name: 'Omakase Sashimi (12pc)', description: "Chef's daily selection — tuna, salmon, yellowtail, scallop, sea urchin", price: 38.99, category: 'Sushi', image: 'https://images.unsplash.com/photo-1617196034096-2186592926b4?w=400&q=80', isPopular: true, isVeg: false, calories: 320, prepTime: 25, rating: 5.0 },
    { restaurant: rest2._id, name: 'Spicy Tuna Roll', description: 'Yellowfin tuna, sriracha mayo, cucumber, tobiko, scallion', price: 15.99, category: 'Sushi', image: 'https://images.unsplash.com/photo-1562802378-063ec186a863?w=400&q=80', isPopular: true, isVeg: false, calories: 380, prepTime: 18, rating: 4.8 },
    { restaurant: rest2._id, name: 'Veggie Rainbow Roll', description: 'Avocado, mango, cucumber, pickled carrot, sesame, sweet plum sauce', price: 13.99, category: 'Sushi', image: 'https://images.unsplash.com/photo-1563612116625-3012372fccce?w=400&q=80', isPopular: false, isVeg: true, calories: 280, prepTime: 15, rating: 4.6 },
    { restaurant: rest2._id, name: 'Miso Soup', description: 'Classic white miso, silken tofu, wakame seaweed, spring onion', price: 4.99, category: 'Sushi', image: 'https://images.unsplash.com/photo-1547592166-23ac45744acd?w=400&q=80', isPopular: false, isVeg: true, calories: 80, prepTime: 5, rating: 4.5 },
    { restaurant: rest2._id, name: 'Matcha Latte', description: 'Ceremonial grade matcha, steamed oat milk, light honey drizzle', price: 5.99, category: 'Drinks', image: 'https://images.unsplash.com/photo-1515823064-d6e0c04616a7?w=400&q=80', isPopular: false, isVeg: true, calories: 120, prepTime: 5, rating: 4.7 },
    // Spice Trail
    { restaurant: rest3._id, name: 'Dum Chicken Biryani', description: 'Slow-cooked overnight in sealed handi, 22 aromatic spices, saffron rice, raita, mirchi ka salan', price: 19.99, category: 'Biryani', image: 'https://images.unsplash.com/photo-1563379091339-03246963d51c?w=400&q=80', isPopular: true, isVeg: false, calories: 720, prepTime: 30, rating: 4.9, spiceLevel: 'medium' },
    { restaurant: rest3._id, name: 'Mutton Rogan Josh', description: 'Tender slow-braised lamb, Kashmiri chilies, whole garam masala, butter naan', price: 24.99, category: 'Biryani', image: 'https://images.unsplash.com/photo-1585937421612-70a008356fbe?w=400&q=80', isPopular: true, isVeg: false, calories: 680, prepTime: 35, rating: 4.8, spiceLevel: 'hot' },
    { restaurant: rest3._id, name: 'Paneer Tikka Masala', description: 'Charred cottage cheese in rich tomato-cashew-cream gravy, with 3 butter naan', price: 17.99, category: 'Biryani', image: 'https://images.unsplash.com/photo-1631452180519-c014fe946bc7?w=400&q=80', isPopular: true, isVeg: true, calories: 590, prepTime: 25, rating: 4.7 },
    { restaurant: rest3._id, name: 'Dal Makhani', description: 'Black lentils simmered 12 hours, finishing cream and butter, with 2 tandoor roti', price: 14.99, category: 'Biryani', image: 'https://images.unsplash.com/photo-1546833999-b9f581a1996d?w=400&q=80', isPopular: false, isVeg: true, calories: 420, prepTime: 20, rating: 4.6 },
    { restaurant: rest3._id, name: 'Seekh Kebab Platter', description: 'Hand-minced beef seekh off charcoal grill, mint chutney, sliced onions (6 pcs)', price: 16.99, category: 'Biryani', image: 'https://images.unsplash.com/photo-1599487488170-d11ec9c172f0?w=400&q=80', isPopular: false, isVeg: false, calories: 560, prepTime: 20, rating: 4.7 },
    { restaurant: rest3._id, name: 'Mango Lassi', description: 'Fresh Alphonso mango pulp, full-fat yogurt, a whisper of cardamom and rose water', price: 5.99, category: 'Drinks', image: 'https://images.unsplash.com/photo-1527661591475-527312dd65f5?w=400&q=80', isPopular: true, isVeg: true, calories: 210, prepTime: 5, rating: 4.8 },
    // Napoli Nights
    { restaurant: rest4._id, name: "Margherita D.O.P.", description: "San Marzano tomatoes, buffalo mozzarella D.O.P., fresh basil, extra virgin olive oil", price: 17.99, category: 'Pizza', image: 'https://images.unsplash.com/photo-1574071318508-1cdbab80d002?w=400&q=80', isPopular: true, isVeg: true, calories: 680, prepTime: 20, rating: 4.8 },
    { restaurant: rest4._id, name: 'Diavola', description: 'Spicy Calabrian sausage, fresh chili, fior di latte, smoked provola, basil', price: 21.99, category: 'Pizza', image: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?w=400&q=80', isPopular: true, isVeg: false, calories: 820, prepTime: 22, rating: 4.7, spiceLevel: 'hot' },
    { restaurant: rest4._id, name: 'Quattro Formaggi', description: 'Mozzarella, gorgonzola DOP, fresh ricotta, 24-month Parmigiano-Reggiano — pure decadence', price: 22.99, category: 'Pizza', image: 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=400&q=80', isPopular: true, isVeg: true, calories: 890, prepTime: 20, rating: 4.9 },
    { restaurant: rest4._id, name: 'Truffle Funghi', description: 'Porcini cream base, wild mushrooms, truffle oil, arugula, shaved Parmesan', price: 24.99, category: 'Pizza', image: 'https://images.unsplash.com/photo-1528137871618-79d2761e3fd5?w=400&q=80', isPopular: false, isVeg: true, calories: 760, prepTime: 22, rating: 4.8 },
    { restaurant: rest4._id, name: 'Tiramisu della Casa', description: "House-made daily — mascarpone, Savoiardi, cold-brew espresso, dark cocoa", price: 8.99, category: 'Desserts', image: 'https://images.unsplash.com/photo-1571877227200-a0d98ea607e9?w=400&q=80', isPopular: true, isVeg: true, calories: 340, prepTime: 5, rating: 4.9 },
    // Dulce Vida
    { restaurant: rest5._id, name: 'Chocolate Fondant', description: 'Warm molten Valrhona 72% chocolate cake, vanilla bean gelato, salted caramel drizzle', price: 11.99, category: 'Desserts', image: 'https://images.unsplash.com/photo-1563805042-7684c019e1cb?w=400&q=80', isPopular: true, isVeg: true, calories: 520, prepTime: 12, rating: 4.9 },
    { restaurant: rest5._id, name: 'Strawberry Cloud Cake', description: 'Three layers of Japanese cotton sponge, mascarpone cream, fresh strawberries, rose water', price: 9.99, category: 'Desserts', image: 'https://images.unsplash.com/photo-1565958011703-44f9829ba187?w=400&q=80', isPopular: true, isVeg: true, calories: 440, prepTime: 5, rating: 4.8 },
    { restaurant: rest5._id, name: 'Matcha Panna Cotta', description: 'Silky ceremonial matcha panna cotta, yuzu jelly, sweet red bean, mochi crumble', price: 8.99, category: 'Desserts', image: 'https://images.unsplash.com/photo-1488900128323-21503983a07e?w=400&q=80', isPopular: false, isVeg: true, calories: 280, prepTime: 5, rating: 4.7 },
    { restaurant: rest5._id, name: 'Cold Brew Gelato Float', description: 'Single-origin 24-hour cold brew, two scoops vanilla gelato, dark chocolate dust', price: 7.99, category: 'Drinks', image: 'https://images.unsplash.com/photo-1461023058943-07fcbe16d735?w=400&q=80', isPopular: true, isVeg: true, calories: 310, prepTime: 5, rating: 4.8 },
    { restaurant: rest5._id, name: 'Rose Masala Chai', description: 'House spiced masala chai, steamed whole milk, rose petals, green cardamom', price: 5.99, category: 'Drinks', image: 'https://images.unsplash.com/photo-1576092768241-dec231879fc3?w=400&q=80', isPopular: false, isVeg: true, calories: 160, prepTime: 8, rating: 4.6 },
  ];

  const items = await MenuItem.insertMany(menuData);
  console.log(`✅ ${items.length} menu items seeded`.green);

  // Sample order
  await Order.create({
    customer: customer._id,
    restaurant: rest1._id,
    items: [{ menuItem: items[0]._id, name: items[0].name, price: items[0].price, quantity: 2, image: items[0].image }, { menuItem: items[3]._id, name: items[3].name, price: items[3].price, quantity: 1, image: items[3].image }],
    subtotal: 37.97, discount: 0, deliveryFee: 2.99, tax: 3.04, total: 44.00,
    deliveryAddress: '5 Park Ave, NY', paymentMethod: 'card', paymentId: 'PAY-DEMO-001', paymentStatus: 'paid',
    status: 'delivered', promoCode: '',
    timeline: [{ status: 'placed', message: 'Order placed', timestamp: new Date(Date.now() - 3600000) }, { status: 'delivered', message: 'Delivered!', timestamp: new Date(Date.now() - 2400000) }],
    estimatedDelivery: new Date(Date.now() - 2000000), rating: 5, review: 'Absolutely amazing burgers!'
  });

  console.log('✅ Sample orders seeded'.green);
  console.log('\n🎉 Database seeded successfully!'.green.bold);
  console.log('\n📋 Login credentials:'.cyan);
  console.log('   Admin:    admin@foodrush.com    / admin123'.white);
  console.log('   Owner:    marco@burgerpalace.com / owner123'.white);
  console.log('   Customer: jordan@example.com     / user123'.white);

  process.exit(0);
};

seedDB().catch((err) => {
  console.error(err);
  process.exit(1);
});
