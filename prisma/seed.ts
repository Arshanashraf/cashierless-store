import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
const prisma = new PrismaClient();
async function main() {
  for (const name of ["Fresh produce", "Bakery", "Dairy", "Pantry", "Drinks", "Snacks"]) await prisma.category.upsert({ where: { name }, update: {}, create: { name } });
  const catalog = [
    ["Avocados, ripe & ready", "Creamy, perfectly ripe Hass avocados. Pack of 2.", 4.5, 36, "Fresh produce", "🥑"],
    ["Sourdough loaf", "Slow-fermented, crusty artisan sourdough.", 6.0, 18, "Bakery", "🍞"],
    ["Oat milk, barista", "Silky smooth oat drink. 1 litre.", 3.75, 24, "Dairy", "🥛"],
    ["San Marzano tomatoes", "Italian tomatoes in rich tomato juice. 400g.", 2.5, 42, "Pantry", "🍅"],
    ["Cold brew coffee", "Slow-steeped single origin. 250ml.", 4.25, 21, "Drinks", "☕"],
    ["Dark chocolate, 70%", "Deep, balanced cocoa. Fair-trade. 100g.", 3.5, 30, "Snacks", "🍫"],
    ["Farm eggs, free range", "Six free-range eggs from local farms.", 4.75, 15, "Dairy", "🥚"],
    ["Pink lady apples", "Sweet, crisp apples. Bag of 4.", 3.25, 28, "Fresh produce", "🍎"],
    ["Wildflower honey", "Raw honey from nearby meadows. 340g.", 7.0, 12, "Pantry", "🍯"],
    ["Sparkling water", "Lightly sparkling spring water. 750ml.", 2.0, 40, "Drinks", "💧"],
    ["Sea salt crisps", "Hand-cooked kettle crisps. 150g.", 2.75, 26, "Snacks", "🥔"],
    ["Butter croissant", "Flaky, golden, baked fresh each morning.", 3.0, 14, "Bakery", "🥐"],
  ] as const;
  for (const [name, description, price, stock, category, image] of catalog) {
    const c = await prisma.category.findUniqueOrThrow({ where: { name: category } });
    await prisma.product.upsert({ where: { id: name.toLowerCase().replace(/[^a-z0-9]+/g, "-") }, update: {}, create: { id: name.toLowerCase().replace(/[^a-z0-9]+/g, "-"), name, description, price, stock, image, categoryId: c.id } });
  }
  const email = "admin@smartstore.demo";
  await prisma.user.upsert({ where: { email }, update: {}, create: { name: "Store Admin", email, passwordHash: await bcrypt.hash("SmartStore123!", 12), role: "ADMIN" } });
}
main().finally(() => prisma.$disconnect());
