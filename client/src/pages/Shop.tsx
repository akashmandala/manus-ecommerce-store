import { useState } from "react";
import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { trpc } from "@/lib/trpc";
import { ShoppingCart, Search, Filter, X } from "lucide-react";

export default function Shop() {
  const [, setLocation] = useLocation();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<number | null>(null);
  const [showFilters, setShowFilters] = useState(false);
  const [sortBy, setSortBy] = useState<"newest" | "price-low" | "price-high" | "rating">("newest");

  const { data: products, isLoading: productsLoading } = trpc.products.list.useQuery({ limit: 20 });
  const { data: categories } = trpc.categories.list.useQuery();
  const { data: searchResults, isLoading: searchLoading } = trpc.products.search.useQuery(
    { query: searchQuery, limit: 20 },
    { enabled: searchQuery.length > 0 }
  );

  const displayProducts = searchQuery ? searchResults : products;
  const isLoading = searchQuery ? searchLoading : productsLoading;

  let sortedProducts = [...(displayProducts || [])];
  if (sortBy === "price-low") {
    sortedProducts.sort((a, b) => parseFloat(a.price.toString()) - parseFloat(b.price.toString()));
  } else if (sortBy === "price-high") {
    sortedProducts.sort((a, b) => parseFloat(b.price.toString()) - parseFloat(a.price.toString()));
  } else if (sortBy === "rating") {
    sortedProducts.sort((a, b) => (parseFloat(b.rating?.toString() || "0") || 0) - (parseFloat(a.rating?.toString() || "0") || 0));
  }

  if (selectedCategory) {
    sortedProducts = sortedProducts.filter(p => p.categoryId === selectedCategory);
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="bg-card border-b border-border sticky top-16 z-40">
        <div className="container py-6">
          <h1 className="text-3xl font-bold mb-4">Shop</h1>
          <div className="flex gap-2">
            <div className="flex-1 relative">
              <input
                type="text"
                placeholder="Search products..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="input-elegant"
              />
              <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            </div>
            <Button
              variant="outline"
              size="icon"
              onClick={() => setShowFilters(!showFilters)}
              className="md:hidden"
            >
              {showFilters ? <X className="w-4 h-4" /> : <Filter className="w-4 h-4" />}
            </Button>
          </div>
        </div>
      </div>

      <div className="container py-8">
        <div className="grid md:grid-cols-4 gap-8">
          {/* Sidebar Filters */}
          <div className={`${showFilters ? "block" : "hidden"} md:block md:col-span-1`}>
            <div className="card-elegant">
              <h3 className="font-semibold mb-4">Filters</h3>

              {/* Categories */}
              <div className="mb-6">
                <h4 className="font-medium text-sm mb-3">Categories</h4>
                <div className="space-y-2">
                  <button
                    onClick={() => setSelectedCategory(null)}
                    className={`block w-full text-left px-3 py-2 rounded text-sm transition-colors ${
                      selectedCategory === null
                        ? "bg-accent text-accent-foreground"
                        : "hover:bg-muted"
                    }`}
                  >
                    All Categories
                  </button>
                  {categories?.map((category) => (
                    <button
                      key={category.id}
                      onClick={() => setSelectedCategory(category.id)}
                      className={`block w-full text-left px-3 py-2 rounded text-sm transition-colors ${
                        selectedCategory === category.id
                          ? "bg-accent text-accent-foreground"
                          : "hover:bg-muted"
                      }`}
                    >
                      {category.name}
                    </button>
                  ))}
                </div>
              </div>

              {/* Sort */}
              <div>
                <h4 className="font-medium text-sm mb-3">Sort By</h4>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as any)}
                  className="input-elegant text-sm"
                >
                  <option value="newest">Newest</option>
                  <option value="price-low">Price: Low to High</option>
                  <option value="price-high">Price: High to Low</option>
                  <option value="rating">Top Rated</option>
                </select>
              </div>
            </div>
          </div>

          {/* Products Grid */}
          <div className="md:col-span-3">
            {isLoading ? (
              <div className="grid md:grid-cols-3 gap-6">
                {[...Array(6)].map((_, i) => (
                  <div key={i} className="product-card animate-pulse">
                    <div className="w-full h-48 bg-muted" />
                    <div className="p-4 space-y-3">
                      <div className="h-4 bg-muted rounded" />
                      <div className="h-4 bg-muted rounded w-2/3" />
                      <div className="h-8 bg-muted rounded" />
                    </div>
                  </div>
                ))}
              </div>
            ) : sortedProducts && sortedProducts.length > 0 ? (
              <>
                <p className="text-sm text-muted-foreground mb-6">
                  Showing {sortedProducts.length} products
                </p>
                <div className="grid md:grid-cols-3 gap-6">
                  {sortedProducts.map((product) => (
                    <Link key={product.id} href={`/product/${product.id}`}>
                      <div className="product-card cursor-pointer group">
                        <div className="relative overflow-hidden bg-muted h-48">
                          {product.image ? (
                            <img
                              src={product.image}
                              alt={product.name}
                              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center">
                              <ShoppingCart className="w-8 h-8 text-muted-foreground" />
                            </div>
                          )}
                          {product.rating && (
                            <div className="absolute top-2 right-2 bg-accent text-accent-foreground px-2 py-1 rounded text-xs font-semibold">
                              ★ {product.rating}
                            </div>
                          )}
                        </div>
                        <div className="p-4">
                          <h3 className="font-semibold line-clamp-2 mb-2">{product.name}</h3>
                          <p className="text-sm text-muted-foreground line-clamp-2 mb-4">
                            {product.description}
                          </p>
                          <div className="flex items-center justify-between">
                            <span className="text-lg font-bold text-accent">
                              ${parseFloat(product.price.toString()).toFixed(2)}
                            </span>
                            <Button size="sm" variant="outline">
                              <ShoppingCart className="w-4 h-4" />
                            </Button>
                          </div>
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>
              </>
            ) : (
              <div className="text-center py-12">
                <ShoppingCart className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-semibold mb-2">No products found</h3>
                <p className="text-muted-foreground">Try adjusting your search or filters</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
