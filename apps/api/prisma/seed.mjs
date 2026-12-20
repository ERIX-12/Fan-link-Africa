import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const locations = [
  { iso2: 'UG', name: 'Uganda', defaultCurrency: 'UGX', cities: [
    { name: 'Kampala', timezone: 'Africa/Kampala' },
    { name: 'Hoima', timezone: 'Africa/Kampala' },
  ] },
  { iso2: 'KE', name: 'Kenya', defaultCurrency: 'KES', cities: [
    { name: 'Nairobi', timezone: 'Africa/Nairobi' },
  ] },
  { iso2: 'TZ', name: 'Tanzania', defaultCurrency: 'TZS', cities: [
    { name: 'Dar es Salaam', timezone: 'Africa/Dar_es_Salaam' },
    { name: 'Arusha', timezone: 'Africa/Dar_es_Salaam' },
    { name: 'Zanzibar City', timezone: 'Africa/Dar_es_Salaam' },
  ] },
];

const categories = [
  { slug: 'accommodation', name: 'Accommodation' },
  { slug: 'transport', name: 'Transport' },
  { slug: 'food-drink', name: 'Food & Drink' },
  { slug: 'entertainment', name: 'Entertainment' },
  { slug: 'tourism-experiences', name: 'Tourism & Experiences' },
  { slug: 'supporter-services', name: 'Supporter Services' },
];

async function main() {
  for (const location of locations) {
    const country = await prisma.country.upsert({
      where: { iso2: location.iso2 },
      update: { name: location.name, defaultCurrency: location.defaultCurrency },
      create: { iso2: location.iso2, name: location.name, defaultCurrency: location.defaultCurrency },
    });

    for (const city of location.cities) {
      await prisma.city.upsert({
        where: { countryId_name: { countryId: country.id, name: city.name } },
        update: { timezone: city.timezone },
        create: { countryId: country.id, name: city.name, timezone: city.timezone },
      });
    }
  }

  for (const category of categories) {
    await prisma.category.upsert({
      where: { slug: category.slug },
      update: { name: category.name },
      create: category,
    });
  }
}

main()
  .catch((error) => {
    console.error('FANLINK seed failed', error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
