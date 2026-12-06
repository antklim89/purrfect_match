import { ArrowLeftIcon } from 'lucide-react';
import Link from 'next/link';
import { notFound } from 'next/navigation';

import { AdDescription, AdImages, AdInfo } from '@/features/ad';
import { AdPublishButton } from '@/features/ad-publish';
import { adFindOneQuery } from '@/shared/api/queries/ad-queries';
import { getSession } from '@/shared/api/queries/auth-queries';
import { loader } from '@/shared/lib/loader';
import { buttonVariants } from '@/shared/ui/button';
import { ErrorComponent } from '@/shared/ui/error-component';
import {
  AdSection,
  AdSectionContent,
  AdSectionDescription,
  AdSectionPublishAlert,
  AdSectionPublishAlertActions,
} from '@/widgets/ad-section';

export default async function Page(props: PageProps<'/ad/[adId]'>) {
  return loader({
    promises: {
      params: props.params,
      session: getSession(),
    },

    async render({ promises: { params, session } }) {
      const { error, data: ad } = await adFindOneQuery({ id: params.adId });
      if (error) return <ErrorComponent {...error} />;
      if (!session?.user || session.user?.id !== ad.userId) notFound();

      return (
        <AdSection>
          <AdSectionPublishAlert
            status={ad.status}
            description={`This is your ad. You can ${ad.status ? 'unpublish' : 'publish'} it.`}
          >
            <AdSectionPublishAlertActions>
              <Link
                title="back to my ads"
                aria-label="back to my ads"
                className={buttonVariants({ variant: 'outline' })}
                href="/profile/my-ads"
              >
                <ArrowLeftIcon />
              </Link>
              <AdPublishButton id={ad.id} status={ad.status} />
            </AdSectionPublishAlertActions>
          </AdSectionPublishAlert>

          <AdSectionContent>
            <AdImages ad={ad} />
            <AdInfo ad={ad} />
          </AdSectionContent>
          <AdSectionDescription>
            <AdDescription ad={ad} />
          </AdSectionDescription>
        </AdSection>
      );
    },
  });
}
