'use client';
import type { ReactNode } from 'react';
import type { AdDraftType } from '@purrfect_match/shared/entities/ad/types';
import Link from 'next/link';

import { buttonVariants } from '@/shared/ui/button';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/shared/ui/card';
import { AdCreateForm } from './ad-create-form';
import { useAdCreate } from '../models/use-form';

export function AdCreateCard({ ad, animalSelectSlot }: { ad: AdDraftType; animalSelectSlot: ReactNode }) {
  const form = useAdCreate({ defaultValues: ad });

  return (
    <form.AppForm>
      <Card>
        <CardHeader className="flex justify-between">
          <CardTitle className="text-2xl font-bold">Create new ad</CardTitle>
        </CardHeader>
        <CardContent>
          <AdCreateForm animalSelectSlot={animalSelectSlot} />
        </CardContent>
        <CardFooter className="*:grow gap-4">
          <Link href="/ad/preview" className={buttonVariants({ variant: 'outline' })}>
            Preview
          </Link>
          <form.FormSubmitButton className="">Publish</form.FormSubmitButton>
        </CardFooter>
      </Card>
    </form.AppForm>
  );
}
