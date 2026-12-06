/** biome-ignore-all lint/performance/noAwaitInLoops: ok */
/** biome-ignore-all lint/style/noNonNullAssertion: ok */
/** biome-ignore-all lint/suspicious/noConsole: ok */

import { faker } from '@faker-js/faker';

import type { AdImageInsertType, AdInsertType } from '@/entities/ad/types';
import { auth } from '@/lib/auth';
import { db } from '@/lib/db';
import { adImageTable, adTable, animalBreedTable, animalTypeTable, userTable } from '@/schema';
import animalTypes from './animals.json' with { type: 'json' };
import birdBreed from './bird.json' with { type: 'json' };
import catBreed from './cat.json' with { type: 'json' };
import dogBreed from './dog.json' with { type: 'json' };
import exoticBreed from './exotic.json' with { type: 'json' };
import fishBreed from './fish.json' with { type: 'json' };
import rodentBreed from './rodent.json' with { type: 'json' };

const USERS_NUMBER = 2000;
const ADS_NUMBER = 10_000;
const contacts = [
  { number: '1 (555) 555 44 55', type: 'phone' },
  { number: '1 (555) 555 33 55', type: 'whatsapp' },
  { number: '4 (999) 555 22 55', type: 'telegram' },
  { number: '71 (888) 555 11 55', type: 'viber' },
];

const animalBreedsMap: Record<string, { name: string; description: string }[]> = {
  Cat: catBreed,
  Dog: dogBreed,
  Bird: birdBreed,
  Exotic: exoticBreed,
  Fish: fishBreed,
  Rodent: rodentBreed,
};

export const PLACEHOLDER_BLUR_DATA =
  'data:image/webp;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mPk4vpvDAACgQFIuAF96wAAAABJRU5ErkJggg==';

async function clearDb() {
  await db.delete(userTable);
  await db.delete(adTable);
  await db.delete(animalBreedTable);
  await db.delete(animalTypeTable);
}

async function createUsers() {
  let count = USERS_NUMBER;
  const userIds: string[] = [];
  await Promise.all(
    Array.from({ length: USERS_NUMBER }, async (_, index) => {
      const fullName = faker.person.fullName();
      await auth.api
        .signUpEmail({
          body: {
            email:
              index === 0
                ? 'admin@mail.com'
                : faker.internet.email({ firstName: fullName, lastName: faker.person.lastName() }),
            name: faker.person.firstName(),
            password: 'qwer1234',
            fullName,
            address: `${faker.location.country()}${faker.location.city()}${faker.location.streetAddress()}`,
            description: faker.lorem.text(),
            contacts: faker.helpers.multiple(() => ({
              number: faker.phone.number(),
              type: faker.helpers.arrayElement(contacts.map((i) => i.type)),
            })),
          },
        })
        .then((user) => userIds.push(user.user.id))
        .catch(() => null);
      console.log('User inserted', count);
      count--;
    }),
  );
  console.log('All users inserted');
  return userIds;
}

async function createAd() {
  const users = await db.query.userTable.findMany({ columns: { id: true } });
  const imageUrls = await Array.fromAsync(new Bun.Glob('*').scan({ onlyFiles: true, cwd: 'media/development/ads' }));
  let count = ADS_NUMBER;
  let ads: AdInsertType[] = [];
  let adImages: AdImageInsertType[] = [];
  for (let index = 0; index < ADS_NUMBER; index++) {
    const type = faker.helpers.arrayElement(animalTypes);
    const breed = faker.helpers.arrayElement(animalBreedsMap[type.name]!);
    const adId = faker.string.uuid({ version: 7 });
    ads.push({
      id: adId,
      name: faker.animal.petName(),
      birth: faker.date.past({ years: 7 }).toISOString(),
      gender: faker.helpers.arrayElement(['male', 'female']),
      breedName: breed.name,
      description: faker.lorem.sentence({ min: 20, max: 1000 }).slice(0, 38000),
      price: faker.number.float({ min: 0, max: 1000000, multipleOf: 0.02 }),
      userId: faker.helpers.arrayElement(users).id,
      createdAt: new Date('2010-01-01T12:40:40.408Z').toISOString(),
      publishedAt: faker.date.past({ years: 7 }).toISOString(),
      status: 'PUBLISHED',
    });
    adImages.push(
      ...faker.helpers.arrayElements(imageUrls, { min: 2, max: 6 }).flatMap((adImageSrc) => {
        return {
          url: `/media/development/ads/${adImageSrc}`,
          adId,
          blurDataUrl: PLACEHOLDER_BLUR_DATA,
        };
      }),
    );
    if (ads.length >= 1000) {
      await db.insert(adTable).values(ads);
      await db.insert(adImageTable).values(adImages);
      count -= ads.length;
      ads = [];
      adImages = [];
      console.log('Ad inserted', count);
    }
  }
  if (ads.length > 0) {
    await db.insert(adTable).values(ads);
    await db.insert(adImageTable).values(adImages);
    count -= ads.length;
  }
  console.log('All ads inserted');
}

async function createAnimal() {
  await db.insert(animalTypeTable).values(animalTypes);
  console.log('Animal types inserted');
}

async function createBreed() {
  const insertedAnimalTypes = await db.query.animalTypeTable.findMany({ columns: { name: true } });

  const insertAnimalBreeds = insertedAnimalTypes.flatMap((animalType) => {
    return animalBreedsMap[animalType.name]!.map((i) => ({
      ...i,
      animalTypeName: animalType.name,
    }));
  });

  await db.insert(animalBreedTable).values(insertAnimalBreeds);
  console.log('Animal breeds inserted');
}

await clearDb();
await createUsers();
await createAnimal();
await createBreed();
await createAd();
await db.$client.end();
