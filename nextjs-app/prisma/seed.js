const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding database...');

  // admin user
  await prisma.user.upsert({
    where: { email: 'admin@example.com' },
    update: { name: 'Admin' },
    create: {
      email: 'admin@example.com',
      name: 'Admin',
      password: 'changeme',
      isAdmin: true,
    },
  });

  const apparel = await prisma.category.upsert({
    where: { slug: 'apparel' },
    update: {},
    create: { name: 'Apparel', slug: 'apparel' },
  });

  const electronics = await prisma.category.upsert({
    where: { slug: 'electronics' },
    update: {},
    create: { name: 'Electronics', slug: 'electronics' },
  });

  const tshirt = await prisma.product.upsert({
    where: { slug: 'classic-t-shirt' },
    update: {},
    create: {
      name: 'Classic T-Shirt',
      slug: 'classic-t-shirt',
      description: 'Comfortable 100% cotton t-shirt',
      basePrice: 2000,
      currency: 'USD',
      images: JSON.stringify(['https://via.placeholder.com/800x800.png?text=Classic+T-Shirt']),
      categoryId: apparel.id,
    },
  });

  await prisma.productVariant.upsert({
    where: { sku: 'TSHIRT-BLACK-S' },
    update: {},
    create: {
      productId: tshirt.id,
      name: 'Black / Small',
      sku: 'TSHIRT-BLACK-S',
      price: 2000,
      stock: 25,
      attributes: JSON.stringify({ color: 'black', size: 'S' }),
    },
  });

  await prisma.productVariant.upsert({
    where: { sku: 'TSHIRT-BLACK-M' },
    update: {},
    create: {
      productId: tshirt.id,
      name: 'Black / Medium',
      sku: 'TSHIRT-BLACK-M',
      price: 2000,
      stock: 10,
      attributes: JSON.stringify({ color: 'black', size: 'M' }),
    },
  });

  const headphones = await prisma.product.upsert({
    where: { slug: 'wireless-headphones' },
    update: {},
    create: {
      name: 'Wireless Headphones',
      slug: 'wireless-headphones',
      description: 'Noise-cancelling wireless headphones',
      basePrice: 9900,
      currency: 'USD',
      images: JSON.stringify(['https://via.placeholder.com/800x800.png?text=Headphones']),
      categoryId: electronics.id,
    },
  });

  await prisma.productVariant.upsert({
    where: { sku: 'HP-WL-1' },
    update: {},
    create: {
      productId: headphones.id,
      name: 'Default',
      sku: 'HP-WL-1',
      price: 9900,
      stock: 50,
    },
  });

  // Discount example
  await prisma.discount.upsert({
    where: { code: 'WELCOME10' },
    update: {},
    create: {
      code: 'WELCOME10',
      percent: 10,
      active: true,
    },
  });

  console.log('Seeding finished');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
