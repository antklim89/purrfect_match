import * as fs from 'node:fs/promises';
import {
  ADS_ORDER_BY_DEFAULT,
  ADS_SORT_BY_DEFAULT,
  AdStatus,
  MAX_IMAGES_PER_AD,
} from '@purrfect_match/shared/entities/ad/constants';
import { AdPublishSchema } from '@purrfect_match/shared/entities/ad/schemas';
import type { AdDraftType, AdFilterType, AdPagination } from '@purrfect_match/shared/entities/ad/types';
import { StatusCode } from '@purrfect_match/shared/models/status-codes';
import type { User } from 'better-auth';
import { and, count, eq, exists, type RelationsFilter, type SQL, type SQLOperator, sql } from 'drizzle-orm';
import { HTTPException } from 'hono/http-exception';
import { z } from 'zod/v4-mini';

import { favoriteTable } from '@/entities/favorite/tables';
import { db } from '@/lib/db';
import { MEDIA_ROOT_FOLDER } from '@/models/constants';
import type { relations } from '@/schema';
import { adImageTable, adTable } from './tables';
import type { AdImageSelectType, AdSelectType } from './types';
import { getAdMediaDir, getAdMediaPath, uploadImage } from './utils';

export async function adFindManyService({
  filter: {
    breed,
    search,
    type,
    authorId,
    page = 1,
    sortBy = ADS_SORT_BY_DEFAULT,
    orderBy = ADS_ORDER_BY_DEFAULT,
    maxPrice,
    minPrice,
    limit = 12,
    status = 'published',
    withoutPagination = false,
    favorites = false,
    gender,
    olderThan,
    youngerThan,
  },
  userId,
}: {
  filter: AdFilterType;
  userId?: string;
}) {
  const whereQuery: RelationsFilter<(typeof relations)['adTable'], typeof relations> = {};
  if (search && search.length > 1) {
    const tsSearch = search.trim().replace(/\s+/g, ' & ');
    whereQuery.RAW = (t) => sql`${t.tsvector} @@ plainto_tsquery('english', ${tsSearch})`;
  }

  if (gender) whereQuery.gender = { eq: gender };
  if (breed) whereQuery.breedName = { eq: breed };
  if (type) whereQuery.breed = { animalTypeName: { eq: type } };
  if (authorId) whereQuery.userId = { eq: authorId };
  if (favorites) whereQuery.favorites = { userId };

  if (status === 'all') whereQuery.status = { OR: [{ eq: AdStatus.PUBLISHED }, { eq: AdStatus.UNPUBLISHED }] };
  else if (status === 'unpublished') whereQuery.status = { eq: AdStatus.UNPUBLISHED };
  else whereQuery.status = { eq: AdStatus.PUBLISHED };

  if (youngerThan != null && olderThan != null) whereQuery.birth = { lte: olderThan, gte: youngerThan };
  else if (youngerThan != null) whereQuery.birth = { gte: youngerThan };
  else if (olderThan != null) whereQuery.birth = { lte: olderThan };

  if (minPrice != null && maxPrice != null) whereQuery.price = { lte: maxPrice, gte: minPrice };
  else if (minPrice != null) whereQuery.price = { gte: minPrice };
  else if (maxPrice != null) whereQuery.price = { lte: maxPrice };

  const [ads, [totalResult]] = await Promise.all([
    db.query.adTable.findMany({
      limit,
      offset: (page - 1) * limit,
      extras: {
        inFavorites: inFavorites(userId),
      },
      with: {
        images: { columns: { blurDataUrl: true, url: true }, limit: 1 },
        breed: { columns: { name: true, animalTypeName: true } },
      },
      columns: {
        id: true,
        publishedAt: true,
        name: true,
        price: true,
        status: true,
        birth: true,
        gender: true,
      },
      orderBy: (table, o) => {
        return orderBy === 'desc' ? [o.desc(table[sortBy]), o.desc(table.id)] : [o.asc(table[sortBy]), o.asc(table.id)];
      },
      where: whereQuery,
    }),
    withoutPagination ? [] : db.query.adTable.findMany({ columns: {}, where: whereQuery, extras: { total: count() } }),
  ]);

  const totalItems = totalResult?.total ?? 0;
  const totalPages = Math.ceil(totalItems / limit);

  const pagination: AdPagination = {
    totalItems,
    totalPages,
    currentPage: page,
  };
  return { items: ads, pagination };
}

export async function adFindOneService({ adId, userId }: { adId: AdSelectType['id']; userId?: string }) {
  const ad = await db.query.adTable.findFirst({
    extras: {
      inFavorites: inFavorites(userId),
    },
    where: {
      id: { eq: adId },
      status: { OR: [{ eq: AdStatus.PUBLISHED }, { eq: AdStatus.UNPUBLISHED }] },
    },
    with: {
      images: true,
      user: { columns: { name: true, contacts: true } },
      breed: { columns: { name: true, animalTypeName: true } },
    },
  });
  if (!ad) throw new HTTPException(StatusCode.NOT_FOUND, { message: 'Ad not found.' });

  return ad;
}

export async function adDeleteService({ userId, adId }: { userId: User['id']; adId: AdSelectType['id'] }) {
  return await db.transaction(async (tx) => {
    await tx.delete(adTable).where(and(eq(adTable.id, adId), eq(adTable.userId, userId)));

    const mediaDir = getAdMediaDir({ root: MEDIA_ROOT_FOLDER, adId, userId });

    try {
      await fs.rm(mediaDir, { force: true, recursive: true });
    } catch (error) {
      throw new HTTPException(StatusCode.SERVER_ERROR, { message: 'Failed to delete ad.', cause: error });
    }

    return null;
  });
}

export async function adGetDraftService({ userId }: { userId: User['id'] }) {
  const selectedAd = await db.query.adTable.findFirst({
    where: {
      status: AdStatus.DRAFT,
      userId,
    },
    with: { images: true, breed: { columns: { name: true, animalTypeName: true } } },
    columns: {
      id: true,
      status: true,
      description: true,
      name: true,
      price: true,
      birth: true,
      gender: true,
    },
  });
  if (selectedAd) return selectedAd;

  const breed = await db.query.animalBreedTable.findFirst();
  if (!breed) {
    throw new HTTPException(StatusCode.SERVER_ERROR, {
      message: 'There are no breeds',
    });
  }

  const [createdAd] = await db
    .insert(adTable)
    .values({
      breedName: breed.name,
      description: '',
      name: '',
      price: 0,
      userId,
      status: AdStatus.DRAFT,
    })
    .returning();

  if (!createdAd) {
    throw new HTTPException(StatusCode.SERVER_ERROR, {
      message: 'Failed to create the draft of an ad. Try again later.',
    });
  }

  return { ...createdAd, breed };
}

export async function adUpdateDraftService({ userId, input }: { userId: User['id']; input: Partial<AdDraftType> }) {
  if (Object.keys(input).length === 0) {
    throw new HTTPException(StatusCode.CLIENT_ERROR, {
      message: 'Nothing to update.',
    });
  }

  const [updatedAd] = await db
    .update(adTable)
    .set({
      birth: input.birth,
      gender: input.gender,
      breedName: input.breedName,
      name: input.name,
      description: input.description,
      price: input.price,
    })
    .where(and(eq(adTable.status, AdStatus.DRAFT), eq(adTable.userId, userId)))
    .returning({ id: adTable.id, birth: adTable.birth });

  if (!updatedAd) {
    throw new HTTPException(StatusCode.NOT_FOUND, {
      message: 'Failed to update the draft of an ad. Ad not found. Try again later.',
    });
  }

  return updatedAd;
}

export async function adUploadImageDraftService({ userId, image }: { userId: User['id']; image: File }) {
  return db.transaction(async (tx) => {
    const [selectedAd] = await tx
      .select()
      .from(adTable)
      .where(and(eq(adTable.status, AdStatus.DRAFT), eq(adTable.userId, userId)));

    if (!selectedAd) {
      throw new HTTPException(StatusCode.NOT_FOUND, {
        message: 'Failed to upload image. The draft of an ad not found. Try again later.',
      });
    }

    const { data: uploadedImage, error: uploadError } = await uploadImage({ image, userId, adId: selectedAd.id });
    if (uploadError) {
      throw new HTTPException(StatusCode.SERVER_ERROR, {
        message: uploadError.message,
      });
    }

    const deletePath = getAdMediaPath({
      root: MEDIA_ROOT_FOLDER,
      userId,
      adId: selectedAd.id,
      fileName: uploadedImage.id,
    });

    const [insertedAdImage] = await tx.insert(adImageTable).values(uploadedImage).returning({ id: adTable.id });

    if (!insertedAdImage) {
      await fs.rm(deletePath, { force: true, recursive: true });
      throw new HTTPException(StatusCode.SERVER_ERROR, {
        message: 'Failed to upload image. Try again later.',
      });
    }

    const imageCountSelect = await tx
      .select({ count: count() })
      .from(adImageTable)
      .where(eq(adImageTable.adId, selectedAd.id));
    const imageCount = imageCountSelect[0]?.count || 0;

    if (imageCount > MAX_IMAGES_PER_AD) {
      await fs.rm(deletePath, { force: true, recursive: true });
      throw new HTTPException(StatusCode.CLIENT_ERROR, {
        message: `Uploaded too many images. Max allowed is ${MAX_IMAGES_PER_AD}`,
      });
    }

    return uploadedImage;
  });
}

export async function adDeleteImageDraftService({
  userId,
  adImageId,
}: {
  userId: User['id'];
  adImageId: AdImageSelectType['id'];
}) {
  return db.transaction(async (tx) => {
    const toDeleteAd = tx
      .select()
      .from(adTable)
      .where(and(eq(adTable.status, AdStatus.DRAFT), eq(adTable.userId, userId)));

    const [deletedAd] = await tx
      .delete(adImageTable)
      .where(and(eq(adImageTable.id, adImageId), exists(toDeleteAd)))
      .returning({ id: adImageTable.id, adId: adImageTable.adId });

    if (!deletedAd) {
      throw new HTTPException(StatusCode.NOT_FOUND, {
        message: 'Failed to delete image. The image not found. Try again later.',
      });
    }

    try {
      const deletePath = getAdMediaPath({
        root: MEDIA_ROOT_FOLDER,
        userId,
        adId: deletedAd.adId,
        fileName: deletedAd.id,
      });
      const isExists = await fs.exists(deletePath);
      if (isExists) await fs.rm(deletePath);
    } catch (error) {
      throw new HTTPException(StatusCode.SERVER_ERROR, {
        message: 'Failed to delete draft image. Try again later.',
        cause: error,
      });
    }
    return deletedAd;
  });
}

export async function adPublishDraftService({ userId }: { userId: User['id'] }) {
  const toPublishAd = await db.query.adTable.findFirst({
    where: {
      status: AdStatus.DRAFT,
      userId,
    },
    with: { images: true },
  });

  if (!toPublishAd) {
    throw new HTTPException(StatusCode.NOT_FOUND, { message: 'Failed to publish. The draft of an ad not found.' });
  }

  const { success, error } = await AdPublishSchema.safeParseAsync(toPublishAd);
  if (!success) {
    throw new HTTPException(StatusCode.CLIENT_ERROR, { message: z.prettifyError(error) });
  }

  const [publishedAd] = await db
    .update(adTable)
    .set({ status: AdStatus.UNPUBLISHED, publishedAt: new Date().toISOString() })
    .where(eq(adTable.id, toPublishAd.id))
    .returning({ id: adTable.id });

  if (!publishedAd) {
    throw new HTTPException(StatusCode.SERVER_ERROR, {
      message: 'Failed to publish the draft of an ad. Try again later.',
    });
  }

  return publishedAd;
}

export async function adTogglePublishService({ userId, adId }: { userId: User['id']; adId: AdSelectType['id'] }) {
  const [updatedAd] = await db
    .update(adTable)
    .set({
      status: sql`CASE
        WHEN ${eq(adTable.status, AdStatus.PUBLISHED)} THEN '${sql.raw(AdStatus.UNPUBLISHED)}'
        WHEN ${eq(adTable.status, AdStatus.UNPUBLISHED)} THEN '${sql.raw(AdStatus.PUBLISHED)}'
        ELSE ${adTable.status}
      END`,
    })
    .where(and(eq(adTable.userId, userId), eq(adTable.id, adId)))
    .returning({ id: adTable.id, status: adTable.status });

  if (!updatedAd) {
    throw new HTTPException(StatusCode.SERVER_ERROR, { message: 'Failed to toggle publish status. Try again later.' });
  }

  return updatedAd;
}

function inFavorites(
  userId: string | undefined,
): (table: typeof adTable, o: SQLOperator) => SQL<boolean> | SQL.Aliased<boolean> {
  return (table, o) =>
    userId
      ? o.sql<boolean>`
          EXISTS(
            SELECT 1
            FROM ${favoriteTable}
            WHERE ${favoriteTable.adId} = ${table.id} AND ${favoriteTable.userId} = ${userId}
          )
        `.as('in_favorites')
      : o.sql<boolean>`SELECT false`;
}
