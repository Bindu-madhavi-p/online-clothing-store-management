import { PrismaClient } from "@prisma/client";
import { createPasswordHash } from "~/utils/hooks/misc.server";
import { ClothType, Color, Size, TargetAudience } from "~/utils/prisma-enums";

const db = new PrismaClient();

async function cleanup() {
  console.time("🧹 Cleaned up the database....");

  try {
    await db.payment.deleteMany();
    await db.productVariant.deleteMany();
    await db.order.deleteMany();
    await db.product.deleteMany();
    await db.category.deleteMany();
    await db.customer.deleteMany();
    await db.deliveryBoy.deleteMany();
    await db.manager.deleteMany();
    await db.admin.deleteMany();

    console.timeEnd("🧹 Cleaned up the database....");
  } catch (error) {
    console.error("🚨 Error cleaning up the database: ", error);
    throw error;
  }
}

async function seed() {
  console.time("Seeding the database....");

  try {
    await cleanup();

    console.time("🌱 Seeded the database...");

    // Create admin
    const hashedPassword = await createPasswordHash("password");

    await db.admin.create({
      data: {
        firstName: "Admin",
        lastName: "User",
        email: "admin@clothingstore.com",
        password: hashedPassword,
        phoneNo: "1234567890",
        street: "123 Admin St",
        city: "New York",
        state: "NY",
        zipcode: "10001",
        dob: new Date("1985-01-15"),
      },
    });

    await db.manager.create({
      data: {
        firstName: "Manager",
        lastName: "User",
        email: "manager@clothingstore.com",
        password: hashedPassword,
        phoneNo: "1234567890",
        street: "123 Admin St",
        city: "New York",
        state: "NY",
        ssn: "123456789",
        zipcode: "10001",
        dob: new Date("1985-01-15"),
      },
    });

    // Create delivery boys
    await db.deliveryBoy.create({
      data: {
        firstName: "John",
        lastName: "Doe",
        email: "deliveryboy1@clothingstore.com",
        password: hashedPassword,
        phoneNo: "2345678901",
        street: "456 Delivery Boy Ave",
        city: "New York",
        state: "NY",
        zipcode: "10002",
        dob: new Date("1990-05-20"),
        ssn: "123-45-6789",
        hasResetPassword: false,
      },
    });

    await db.deliveryBoy.create({
      data: {
        firstName: "Jane",
        lastName: "Smith",
        email: "deliveryboy2@clothingstore.com",
        password: hashedPassword,
        phoneNo: "3456789012",
        street: "789 Worker Blvd",
        city: "New York",
        state: "NY",
        zipcode: "10003",
        dob: new Date("1992-08-10"),
        ssn: "987-65-4321",
        hasResetPassword: false,
      },
    });

    // Create customers
    await db.customer.create({
      data: {
        firstName: "Alice",
        lastName: "Johnson",
        email: "customer1@app.com",
        password: hashedPassword,
        phoneNo: "4567890123",
        street: "321 Customer Rd",
        city: "New York",
        state: "NY",
        zipcode: "10004",
        dob: new Date("1995-12-25"),
      },
    });
    await db.customer.create({
      data: {
        firstName: "Bob",
        lastName: "Wilson",
        email: "customer2@app.com",
        password: hashedPassword,
        phoneNo: "5678901234",
        street: "654 Shopper Ln",
        city: "New York",
        state: "NY",
        zipcode: "10005",
        dob: new Date("1988-03-14"),
      },
    });

    console.log("✅ Users created");

    // Create categories
    const categories = await Promise.all([
      db.category.create({ data: { name: "T-Shirts" } }),
      db.category.create({ data: { name: "Jeans" } }),
      db.category.create({ data: { name: "Dresses" } }),
      db.category.create({ data: { name: "Hoodies" } }),
      db.category.create({ data: { name: "Shirts" } }),
      db.category.create({ data: { name: "Skirts" } }),
      db.category.create({ data: { name: "Jackets" } }),
      db.category.create({ data: { name: "Shoes" } }),
    ]);

    console.log("✅ Categories created");

    // Create products in batch for better performance
    const productData = [
      // T-Shirts Category
      {
        name: "Classic Cotton T-Shirt",
        description:
          "Comfortable and breathable cotton t-shirt perfect for everyday wear",
        image:
          "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=500",
        type: ClothType.COTTON,
        categoryId: categories[0].id, // T-Shirts
      },
      {
        name: "Vintage Graphic Tee",
        description: "Retro-inspired graphic t-shirt with unique artwork",
        image:
          "https://images.unsplash.com/photo-1503341504253-dff4815485f1?w=500",
        type: ClothType.COTTON,
        categoryId: categories[0].id, // T-Shirts
      },
      {
        name: "Premium V-Neck T-Shirt",
        description: "Elegant v-neck t-shirt made from premium cotton blend",
        image:
          "https://images.unsplash.com/photo-1581655353564-df123a1eb820?w=500",
        type: ClothType.COTTON,
        categoryId: categories[0].id, // T-Shirts
      },

      // Jeans Category
      {
        name: "Slim Fit Jeans",
        description: "Modern slim fit jeans with stretch comfort",
        image:
          "https://images.unsplash.com/photo-1542272604-787c3835535d?w=500",
        type: ClothType.DENIM,
        categoryId: categories[1].id, // Jeans
      },
      {
        name: "Relaxed Fit Jeans",
        description: "Comfortable relaxed fit jeans for casual wear",
        image:
          "https://images.unsplash.com/photo-1541099649105-f69ad21f3246?w=500",
        type: ClothType.DENIM,
        categoryId: categories[1].id, // Jeans
      },
      {
        name: "High-Waist Skinny Jeans",
        description: "Fashionable high-waist skinny jeans for a modern look",
        image:
          "https://images.unsplash.com/photo-1475178626620-a4d074967452?w=900&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8Mnx8aGlnaCUyMHdhaXN0JTIwc2tpbm55JTIwamVhbnN8ZW58MHx8MHx8fDA%3D",
        type: ClothType.DENIM,
        categoryId: categories[1].id, // Jeans
      },

      // Dresses Category
      {
        name: "Summer Floral Dress",
        description:
          "Beautiful floral print dress perfect for summer occasions",
        image:
          "https://images.unsplash.com/photo-1515372039744-b8f02a3ae446?w=500",
        type: ClothType.COTTON,
        categoryId: categories[2].id, // Dresses
      },
      {
        name: "Elegant Evening Dress",
        description: "Sophisticated evening dress for special occasions",
        image:
          "https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=500",
        type: ClothType.SILK,
        categoryId: categories[2].id, // Dresses
      },
      {
        name: "Casual Maxi Dress",
        description: "Comfortable maxi dress perfect for everyday elegance",
        image:
          "https://images.unsplash.com/photo-1572804013309-59a88b7e92f1?w=500",
        type: ClothType.COTTON,
        categoryId: categories[2].id, // Dresses
      },

      // Hoodies Category
      {
        name: "Warm Hoodie",
        description: "Cozy hoodie for cold weather",
        image:
          "https://images.unsplash.com/photo-1556821840-3a63f95609a7?w=500",
        type: ClothType.COTTON,
        categoryId: categories[3].id, // Hoodies
      },
      {
        name: "Athletic Performance Hoodie",
        description: "High-performance hoodie for active lifestyles",
        image:
          "https://images.unsplash.com/photo-1551698618-1dfe5d97d256?w=500",
        type: ClothType.POLYESTER,
        categoryId: categories[3].id, // Hoodies
      },
      {
        name: "Fashion Hoodie with Zipper",
        description: "Stylish hoodie with front zipper for versatile styling",
        image:
          "https://images.unsplash.com/photo-1556821840-3a63f95609a7?w=500",
        type: ClothType.COTTON,
        categoryId: categories[3].id, // Hoodies
      },

      // Shirts Category
      {
        name: "Formal Shirt",
        description: "Professional formal shirt for business meetings",
        image:
          "https://images.unsplash.com/photo-1596755094514-f87e34085b2c?w=500",
        type: ClothType.COTTON,
        categoryId: categories[4].id, // Shirts
      },
      {
        name: "Casual Oxford Shirt",
        description: "Classic Oxford shirt perfect for smart casual looks",
        image:
          "https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?w=500",
        type: ClothType.COTTON,
        categoryId: categories[4].id, // Shirts
      },
      {
        name: "Polo Shirt",
        description:
          "Versatile polo shirt for both casual and semi-formal occasions",
        image:
          "https://images.unsplash.com/photo-1586790170083-2f9ceadc732d?w=500",
        type: ClothType.COTTON,
        categoryId: categories[4].id, // Shirts
      },

      // Skirts Category
      {
        name: "A-Line Skirt",
        description: "Flattering A-line skirt that suits all body types",
        image:
          "https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?w=500",
        type: ClothType.COTTON,
        categoryId: categories[5].id, // Skirts
      },
      {
        name: "Pencil Skirt",
        description: "Professional pencil skirt for office wear",
        image:
          "https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?w=500",
        type: ClothType.COTTON,
        categoryId: categories[5].id, // Skirts
      },

      // Jackets Category
      {
        name: "Denim Jacket",
        description: "Classic denim jacket for timeless style",
        image:
          "https://images.unsplash.com/photo-1576995853123-5a10305d93c0?w=500",
        type: ClothType.DENIM,
        categoryId: categories[6].id, // Jackets
      },
      {
        name: "Leather Jacket",
        description: "Premium leather jacket for a bold, edgy look",
        image:
          "https://images.unsplash.com/photo-1551028719-00167b16eac5?w=500",
        type: ClothType.LEATHER,
        categoryId: categories[6].id, // Jackets
      },
      {
        name: "Bomber Jacket",
        description: "Trendy bomber jacket for casual street style",
        image:
          "https://images.unsplash.com/photo-1576995853123-5a10305d93c0?w=500",
        type: ClothType.POLYESTER,
        categoryId: categories[6].id, // Jackets
      },

      // Shoes Category
      {
        name: "Classic Sneakers",
        description: "Comfortable and stylish sneakers for everyday wear",
        image:
          "https://images.unsplash.com/photo-1549298916-b41d501d3772?w=500",
        type: ClothType.COTTON,
        categoryId: categories[7].id, // Shoes
      },
      {
        name: "Formal Oxford Shoes",
        description: "Elegant Oxford shoes for formal occasions",
        image:
          "https://images.unsplash.com/photo-1549298916-b41d501d3772?w=500",
        type: ClothType.LEATHER,
        categoryId: categories[7].id, // Shoes
      },
    ];

    // Create all products in a single batch operation
    await db.product.createMany({
      data: productData,
    });

    // Fetch all products to get their IDs for variant creation
    const products = await db.product.findMany();

    console.log("✅ Products created");

    // Create product variants in batches for better performance
    const variantData = [];
    for (const product of products) {
      // Create variants for all genders with all sizes and colors
      const sizes = [Size.SMALL, Size.MEDIUM, Size.LARGE, Size.XLARGE];
      const colors = [Color.BLACK, Color.WHITE, Color.BLUE, Color.RED];
      const audiences = [
        TargetAudience.MEN,
        TargetAudience.WOMEN,
        TargetAudience.UNISEX,
      ];

      // Prepare variant data for batch creation
      for (const size of sizes) {
        for (const color of colors) {
          for (const audience of audiences) {
            variantData.push({
              size: size,
              color: color,
              price: Math.floor(Math.random() * 50) + 20, // Random price between 20-70
              quantity: Math.floor(Math.random() * 20) + 5, // Random quantity between 5-25
              guarantee: Math.floor(Math.random() * 3) + 1, // Random guarantee between 1-3 years
              targetAudience: audience,
              productId: product.id,
            });
          }
        }
      }
    }

    // Create all variants in a single batch operation
    await db.productVariant.createMany({
      data: variantData,
    });

    console.log("✅ Product variants created");

    console.timeEnd("🌱 Seeded the database...");
  } catch (error) {
    console.error("🚨 Error seeding the database: ", error);
    throw error;
  }
}

seed()
  .then(() => {
    console.log("🚀 Database seeding complete!");
  })
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await db.$disconnect();
    process.exit(0);
  });
