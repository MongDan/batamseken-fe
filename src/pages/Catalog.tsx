import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";

interface ProductVariant {
  id: string;
  sku?: string;
  size?: string;
  color?: string;
  material?: string;
  sell_price: number | string;
  stock: number;
  is_active: boolean | number;
  image_url?: string | null;
}

interface Product {
  id: string;
  name: string;
  category?: string | null;
  description?: string | null;
  variants: ProductVariant[];
}

const STORE_WHATSAPP = "6283129597792";
const FALLBACK_IMAGE =
  "https://placehold.co/600x400/e2e8f0/475569?text=Batam+Seken+Furniture";

export default function Catalog() {
  const [products, setProducts] = useState<Product[]>([]);
  const [selectedVariants, setSelectedVariants] = useState<
    Record<string, string>
  >({});
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("Semua");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/public/products")
      .then((res) => res.json())
      .then((res) => {
        const items: Product[] = res.data || res || [];
        setProducts(items);

        const initialSelection: Record<string, string> = {};
        items.forEach((product) => {
          const activeList =
            product.variants?.filter((v) => Boolean(v.is_active)) || [];
          if (activeList.length > 0) {
            initialSelection[product.id] = activeList[0].id;
          }
        });
        setSelectedVariants(initialSelection);
      })
      .catch((err) => console.error("Gagal memuat katalog:", err))
      .finally(() => setLoading(false));
  }, []);

  const categories = useMemo(() => {
    const unique = new Set<string>();
    products.forEach((p) => {
      if (p.category && p.category.trim() !== "") {
        unique.add(p.category.trim());
      }
    });
    return ["Semua", ...Array.from(unique)];
  }, [products]);

  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      const matchSearch =
        p.name.toLowerCase().includes(search.toLowerCase()) ||
        (p.description || "").toLowerCase().includes(search.toLowerCase());
      const matchCategory =
        selectedCategory === "Semua" || (p.category || "") === selectedCategory;
      return matchSearch && matchCategory;
    });
  }, [products, search, selectedCategory]);

  const formatRupiah = (amount: number | string) =>
    new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      minimumFractionDigits: 0
    }).format(Number(amount) || 0);

  const handleOrderWhatsApp = (product: Product, variant: ProductVariant) => {
    const detailVarian = [
      variant.size ? `Ukuran: ${variant.size}` : "",
      variant.color ? `Warna: ${variant.color}` : "",
      variant.material ? `Bahan: ${variant.material}` : ""
    ]
      .filter(Boolean)
      .join(", ");

    const message = `Halo Batam Seken (Cabang Kerinci), saya tertarik memesan produk berikut dari Katalog:\n\n*Produk:* ${product.name}${
      detailVarian ? `\n*Varian:* ${detailVarian}` : ""
    }\n*Harga:* ${formatRupiah(variant.sell_price)}\n\nApakah stoknya masih tersedia?`;

    const waUrl = `https://wa.me/${STORE_WHATSAPP}?text=${encodeURIComponent(message)}`;
    window.open(waUrl, "_blank", "noopener,noreferrer");
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* Header Storefront */}
      <header className="bg-white shadow-sm sticky top-0 z-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-xl font-bold text-gray-900">
              Batam Seken Furniture
            </h1>
            <p className="text-xs text-gray-500">
              Cabang Kerinci • Katalog Produk Online
            </p>
          </div>

          <div className="flex items-center gap-3">
            <input
              type="text"
              placeholder="Cari sofa, meja, lemari..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full sm:w-64 rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none"
            />
            <Link
              to="/login"
              className="text-xs font-medium text-gray-600 hover:text-gray-900 px-3 py-2 rounded-lg border border-gray-200 hover:bg-gray-50 shrink-0"
            >
              Login Staff
            </Link>
          </div>
        </div>

        {/* Filter Kategori */}
        {categories.length > 1 && (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-3 flex gap-2 overflow-x-auto">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-1 rounded-full text-xs font-medium transition shrink-0 cursor-pointer ${
                  selectedCategory === cat
                    ? "bg-emerald-600 text-white"
                    : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        )}
      </header>

      {/* Grid Produk */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex-1 w-full">
        {loading ? (
          <div className="text-center py-20 text-gray-500">
            Memuat katalog produk...
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="text-center py-20 text-gray-500">
            Produk tidak ditemukan.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredProducts.map((product) => {
              const activeVariants =
                product.variants?.filter((v) => Boolean(v.is_active)) || [];
              const activeVariant =
                activeVariants.find(
                  (v) => v.id === selectedVariants[product.id]
                ) || activeVariants[0];

              if (!activeVariant) return null;

              return (
                <div
                  key={product.id}
                  className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden flex flex-col hover:shadow-md transition"
                >
                  {/* Gambar Produk */}
                  <div className="relative aspect-[4/3] bg-gray-100">
                    <img
                      src={activeVariant.image_url || FALLBACK_IMAGE}
                      alt={product.name}
                      onError={(e) => {
                        (e.currentTarget as HTMLImageElement).src =
                          FALLBACK_IMAGE;
                      }}
                      className="w-full h-full object-cover"
                    />
                    {product.category && (
                      <span className="absolute top-3 left-3 bg-gray-900/75 text-white text-[11px] font-medium px-2.5 py-1 rounded-full">
                        {product.category}
                      </span>
                    )}
                    <span className="absolute top-3 right-3 bg-white/90 text-gray-800 text-xs font-semibold px-2.5 py-1 rounded-full shadow-xs">
                      Stok: {activeVariant.stock}
                    </span>
                  </div>

                  {/* Detail Produk */}
                  <div className="p-5 flex-1 flex flex-col justify-between">
                    <div>
                      <h2 className="text-lg font-bold text-gray-900">
                        {product.name}
                      </h2>
                      {product.description && (
                        <p className="text-sm text-gray-500 mt-1 line-clamp-2">
                          {product.description}
                        </p>
                      )}

                      {/* Pemilih Varian jika lebih dari 1 */}
                      {activeVariants.length > 1 && (
                        <div className="mt-3">
                          <label className="block text-xs font-medium text-gray-500 mb-1">
                            Pilih Varian:
                          </label>
                          <select
                            value={activeVariant.id}
                            onChange={(e) =>
                              setSelectedVariants({
                                ...selectedVariants,
                                [product.id]: e.target.value
                              })
                            }
                            className="w-full rounded-lg border border-gray-200 px-2.5 py-1.5 text-xs text-gray-700 bg-gray-50 focus:border-emerald-600 focus:outline-none"
                          >
                            {activeVariants.map((v) => (
                              <option key={v.id} value={v.id}>
                                {[v.size, v.color, v.material]
                                  .filter(Boolean)
                                  .join(" • ") || `Varian ${v.sku || ""}`}
                              </option>
                            ))}
                          </select>
                        </div>
                      )}

                      {/* Spesifikasi Varian Aktif */}
                      <div className="mt-3 flex flex-wrap gap-1.5 text-xs text-gray-600">
                        {activeVariant.size && (
                          <span className="bg-gray-100 px-2 py-0.5 rounded">
                            Ukuran: {activeVariant.size}
                          </span>
                        )}
                        {activeVariant.color && (
                          <span className="bg-gray-100 px-2 py-0.5 rounded">
                            {activeVariant.color}
                          </span>
                        )}
                        {activeVariant.material && (
                          <span className="bg-gray-100 px-2 py-0.5 rounded">
                            {activeVariant.material}
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Harga & Tombol Beli via WhatsApp */}
                    <div className="mt-5 pt-4 border-t border-gray-100">
                      <p className="text-xl font-extrabold text-emerald-700 mb-3">
                        {formatRupiah(activeVariant.sell_price)}
                      </p>
                      <button
                        type="button"
                        disabled={activeVariant.stock <= 0}
                        onClick={() =>
                          handleOrderWhatsApp(product, activeVariant)
                        }
                        className="w-full bg-emerald-600 hover:bg-emerald-700 disabled:bg-gray-300 text-white font-semibold py-2.5 px-4 rounded-lg text-sm transition flex items-center justify-center gap-2 cursor-pointer"
                      >
                        {activeVariant.stock > 0
                          ? "Beli via WhatsApp"
                          : "Stok Habis"}
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>

      <footer className="bg-white border-t border-gray-100 py-4 text-center text-xs text-gray-400">
        Batam Seken Furniture • Cabang Kerinci
      </footer>
    </div>
  );
}
