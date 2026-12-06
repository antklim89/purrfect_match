import { cache } from 'react';

import { apiCall, apiSessionClient } from '@/shared/lib/api-client';

export const favoriteQuery = cache(async ({ id }: { id: string }) => {
  return await apiCall(apiSessionClient.api.ad[':adId'].favorite.$get({ param: { adId: id } }));
});
