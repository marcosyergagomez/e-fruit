/**
 * Product detail (PDP) route: fetches product, delegates localized UI to ProductDetailView.
 * User: "UPDATE PDP ... for localized name/description + trust copy from t"
 */
import { notFound } from 'next/navigation';
import { ProductDetailView } from '@/components/product-detail-view';
import { api, type ProductDto } from '@/lib/api';

export const dynamic = 'force-dynamic';

type Props = {
  params: Promise<{ slug: string }>;
};

export default async function ProductDetailPage({ params }: Props) {
  const { slug } = await params;

  let product: ProductDto | null = null;
  try {
    product = await api.getProductBySlug(slug);
  } catch {
    notFound();
  }

  if (!product) {
    notFound();
  }

  return <ProductDetailView product={product} />;
}
