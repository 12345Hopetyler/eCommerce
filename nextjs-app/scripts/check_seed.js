const { PrismaClient } = require('@prisma/client');

async function main() {
  const prisma = new PrismaClient();
  const users = await prisma.user.count();
  const products = await prisma.product.count();
  const variants = await prisma.productVariant.count();
  const discounts = await prisma.discount.count();

  console.log('users:', users);
  console.log('products:', products);
  console.log('variants:', variants);
  console.log('discounts:', discounts);

  if (users === 0 || products === 0 || variants === 0) {
    console.error('seed check failed');
    process.exit(1);
  }
  console.log('seed check ok');
  process.exit(0);
}

main().catch((e) => { console.error(e); process.exit(1); });
