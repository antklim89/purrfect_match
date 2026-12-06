import type { AdType } from '@purrfect_match/shared/entities/ad/types';
import Link from 'next/link';
import { notFound } from 'next/navigation';

import { AdDescription, AdImages, AdInfo } from '@/features/ad';
import { adFindDraftQuery } from '@/shared/api/queries/ad-queries';
import { getSession } from '@/shared/api/queries/auth-queries';
import { userFindQuery } from '@/shared/api/queries/user-queries';
import { loader } from '@/shared/lib/loader';
import { formatIsoDate } from '@/shared/lib/utils';
import { buttonVariants } from '@/shared/ui/button';
import { ErrorComponent } from '@/shared/ui/error-component';
import { AdSection, AdSectionContent, AdSectionDescription } from '@/widgets/ad-section';

export default async function Page() {
  return loader({
    promises: {
      session: getSession(),
    },
    async render({ promises: { session } }) {
      if (!session.user) notFound();
      const { data: profile } = await userFindQuery({ userId: session.user.id });
      if (!profile) notFound();

      const { error, data: adDraft } = await adFindDraftQuery();
      if (error) return <ErrorComponent {...error} />;

      const ad: AdType = {
        name: adDraft.name || '[EMPTY]',
        price: adDraft.price || 0,
        description: adDraft.description || '[EMPTY]',
        breed: adDraft.breedName || '[EMPTY]',
        birth: adDraft.birth || formatIsoDate(new Date()),
        gender: adDraft.gender || 'male',
        images: adDraft.images || [],
        id: 'x',
        status: 'DRAFT',
        type: adDraft.typeName || '[EMPTY]',
        user: {
          name: profile.name,
          contacts: profile.contacts,
        },
        publishedAt: new Date().toISOString(),
        userId: 'x',
      };

      return (
        <div className="container my-4">
          <Link href="/profile/create" className={buttonVariants({ variant: 'outline' })}>
            Back To Ad Editing
          </Link>
          <AdSection>
            <AdSectionContent>
              <AdImages ad={ad} />
              <AdInfo ad={ad} />
            </AdSectionContent>
            <AdSectionDescription>
              <AdDescription ad={ad} />
            </AdSectionDescription>
          </AdSection>
        </div>
      );
    },
  });
}
