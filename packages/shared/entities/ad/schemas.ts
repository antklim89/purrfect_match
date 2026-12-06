import { z } from 'zod/v4-mini';

import { ADS_SORT_BY, MAX_ADS_LIMIT, MAX_IMAGES_PER_AD } from './constants';
import { genders } from '../../models/gender';

export const AdImageSchema = z.object({
  id: z.uuid(),
  url: z.string(),
  blurDataUrl: z.string(),
});

export const AdPublishSchema = z.object({
  name: z.string().check(z.minLength(2), z.maxLength(500)),
  breedName: z.string().check(z.minLength(1, 'Enter animal breed')),
  price: z.number().check(z.minimum(0), z.maximum(9000000)),
  description: z.string().check(z.minLength(10), z.maxLength(40000)),
  birth: z.iso.date(),
  gender: z.enum(genders),
  images: z
    .array(AdImageSchema)
    .check(
      z.minLength(1, 'Add at least one image.'),
      z.maxLength(MAX_IMAGES_PER_AD, `Max allowed images is ${MAX_IMAGES_PER_AD}`),
    ),
});

export const AdDraftSchema = z.partial(
  z.object({
    name: z.string(),
    price: z.number(),
    description: z.string(),
    breedName: z.string(),
    typeName: z.string(),
    birth: z.iso.date(),
    gender: z.literal(genders),
    images: z.array(AdImageSchema).check(z.maxLength(20)),
  }),
);

export const AdFilterSchema = z.object({
  search: z.optional(z.string().check(z.maxLength(500))),
  type: z.optional(z.string().check(z.maxLength(500))),
  breed: z.optional(z.string().check(z.maxLength(500))),
  minPrice: z.optional(z.coerce.number<string>().check(z.minimum(0))),
  maxPrice: z.optional(z.coerce.number<string>().check(z.minimum(0))),
  status: z.optional(z.enum(['all', 'published', 'unpublished'])),
  authorId: z.optional(z.uuidv7()),
  page: z.optional(z.coerce.number<string>().check(z.positive())),
  sortBy: z.optional(z.literal(ADS_SORT_BY)),
  orderBy: z.optional(z.enum(['asc', 'desc'])),
  limit: z.optional(z.coerce.number<string>().check(z.positive(), z.maximum(MAX_ADS_LIMIT))),
  withoutPagination: z.optional(z.coerce.boolean()),
  favorites: z.optional(z.coerce.boolean()),
  gender: z.optional(z.enum(genders)),
  youngerThan: z.optional(z.iso.date()),
  olderThan: z.optional(z.iso.date()),
});
