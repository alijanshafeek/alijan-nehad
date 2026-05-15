import { useParams, Link } from "react-router-dom";
import { useGetProduct, useListProducts } from "@workspace/api-client-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Star, ShoppingCart, Minus, Plus } from "lucide-react";
import { useState } from "react";
import { motion } from "framer-motion";
import { toast } from "sonner";

export default function ProductDetail() {
  const { id } = useParams<{ id: string }>();
  const { data: product, isLoading } = useGetProduct(Number(id), { query: { enabled: !!id } });
  const { data: relatedProducts } = useListProducts({ category: product?.category }, { query: { enabled: !!product?.category } });

  const [quantity, setQuantity] = useState(1);
  const [selectedColor, setSelectedColor] = useState<string | null>(null);

  const handleAddToCart = () => {
    if (product?.colors && product.colors.length > 0 && !selectedColor) {
      toast.error("يرجى اختيار اللون أولاً");
      return;
    }
    toast.success("تم إضافة المنتج إلى السلة بنجاح");
    // In a real app, this would use a cart store/context
  };

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
          <Skeleton className="aspect-square w-full rounded-2xl" />
          <div className="space-y-6">
            <Skeleton className="h-12 w-3/4" />
            <Skeleton className="h-8 w-1/4" />
            <Skeleton className="h-32 w-full" />
            <Skeleton className="h-12 w-full" />
          </div>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="container mx-auto px-4 py-24 text-center">
        <h2 className="text-3xl font-bold text-primary mb-4">المنتج غير موجود</h2>
        <Link to="/store" className="text-muted-foreground hover:text-primary transition-colors">
          العودة إلى المتجر
        </Link>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-12">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-12 mb-24">
        {/* Gallery */}
        <div className="space-y-4">
          <div className="aspect-square bg-muted rounded-2xl overflow-hidden border border-border">
            {product.images && product.images.length > 0 ? (
              <img src={product.images[0]} alt={product.nameAr} className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-muted-foreground">لا توجد صورة</div>
            )}
          </div>
          {product.images && product.images.length > 1 && (
            <div className="flex gap-4 overflow-x-auto pb-2">
              {product.images.map((img, i) => (
                <button key={i} className="w-24 h-24 flex-shrink-0 bg-muted rounded-lg overflow-hidden border border-border hover:border-primary transition-colors">
                  <img src={img} alt={`${product.nameAr} - صورة ${i + 1}`} className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Details */}
        <div className="flex flex-col">
          <h1 className="text-4xl font-bold text-foreground mb-4">{product.nameAr}</h1>
          
          {product.averageRating && (
            <div className="flex items-center gap-2 text-amber-500 mb-6">
              <div className="flex">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className={`w-5 h-5 ${i < Math.floor(product.averageRating!) ? 'fill-current' : 'text-muted'}`} />
                ))}
              </div>
              <span className="text-muted-foreground text-sm">({product.reviewCount} تقييم)</span>
            </div>
          )}

          <div className="text-3xl font-bold text-primary mb-8">
            {product.discountPrice ? (
              <div className="flex items-center gap-4">
                <span>{product.discountPrice.toLocaleString()} د.ع</span>
                <span className="text-xl text-muted-foreground line-through">{product.price.toLocaleString()} د.ع</span>
              </div>
            ) : (
              <span>{product.price.toLocaleString()} د.ع</span>
            )}
          </div>

          <p className="text-muted-foreground leading-relaxed mb-8 text-lg">
            {product.descriptionAr}
          </p>

          {product.colors && product.colors.length > 0 && (
            <div className="mb-8">
              <h3 className="font-bold mb-4">اللون</h3>
              <div className="flex flex-wrap gap-3">
                {product.colors.map(color => (
                  <button
                    key={color.name}
                    onClick={() => setSelectedColor(color.name)}
                    className={`w-10 h-10 rounded-full border-2 transition-all ${selectedColor === color.name ? 'border-primary scale-110' : 'border-transparent hover:scale-105'}`}
                    style={{ backgroundColor: color.hex }}
                    title={color.name}
                  />
                ))}
              </div>
            </div>
          )}

          <div className="flex flex-col sm:flex-row gap-4 mt-auto">
            <div className="flex items-center justify-between border border-border rounded-md px-4 py-3 sm:w-32 bg-card">
              <button onClick={() => setQuantity(Math.max(1, quantity - 1))} className="text-muted-foreground hover:text-primary transition-colors">
                <Minus className="w-5 h-5" />
              </button>
              <span className="font-bold text-lg">{quantity}</span>
              <button onClick={() => setQuantity(quantity + 1)} className="text-muted-foreground hover:text-primary transition-colors">
                <Plus className="w-5 h-5" />
              </button>
            </div>
            
            <button
              onClick={handleAddToCart}
              disabled={!product.inStock}
              className="flex-1 bg-primary text-primary-foreground py-4 rounded-md font-bold text-lg flex items-center justify-center gap-2 hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <ShoppingCart className="w-5 h-5" />
              {product.inStock ? "أضف إلى السلة" : "نفذت الكمية"}
            </button>
          </div>
        </div>
      </div>

      {/* Related Products */}
      {relatedProducts?.items && relatedProducts.items.length > 1 && (
        <div className="border-t border-border pt-16">
          <h2 className="text-3xl font-bold mb-8">منتجات مشابهة</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6">
            {relatedProducts.items.filter(p => p.id !== product.id).slice(0, 4).map(related => (
              <Link key={related.id} to={`/store/${related.id}`} className="group">
                <div className="aspect-[4/5] bg-muted rounded-xl overflow-hidden border border-border mb-4">
                  {related.images?.[0] && (
                    <img src={related.images[0]} alt={related.nameAr} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                  )}
                </div>
                <h3 className="font-bold text-lg group-hover:text-primary transition-colors">{related.nameAr}</h3>
                <p className="text-primary font-bold">{(related.discountPrice || related.price).toLocaleString()} د.ع</p>
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}