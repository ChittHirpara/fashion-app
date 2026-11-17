import React, { useState, useMemo, useEffect } from 'react';
import {
  Dimensions,
  Image,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  AlertTriangle,
  ArrowRight,
  Check,
  ChevronDown,
  ChevronUp,
  Heart,
  RefreshCw,
  Share2,
  ShieldCheck,
  Sparkles,
  Truck,
} from 'lucide-react-native';
import { PRODUCTS_CATALOG } from '../../src/data/shopData';
import { productService } from '../../src/services/productService';
import { Product } from '../../src/types/shop';
import { ProductCard } from '../../src/components/shop/ProductCard';
import { ShopHeader } from '../../src/components/shop/ShopHeader';
import { useShop } from '../../src/context/ShopContext';
import { colors, fonts, fontSizes, letterSpacing, spacing } from '../../src/theme';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

export default function ProductDetailScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { isInWishlist, toggleWishlist, addToCart } = useShop();

  // Find product by id from initial cache, then fetch fresh from backend
  const [product, setProduct] = useState<Product | null>(() => {
    return PRODUCTS_CATALOG.find((p) => p.id === id || p.slug === id) || null;
  });
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (!id) return;
    let isMounted = true;
    async function loadFreshProduct() {
      try {
        setIsLoading(true);
        const fresh = await productService.getProductById(id);
        if (isMounted && fresh) {
          setProduct(fresh);
          if (fresh.sizes?.length && !selectedSize) {
            setSelectedSize(fresh.sizes[0]);
          }
          if (fresh.colors?.length && !selectedColor) {
            setSelectedColor(fresh.colors[0]?.name || '');
          }
        }
      } catch (err) {
        console.warn('Failed to load fresh product:', err);
      } finally {
        if (isMounted) setIsLoading(false);
      }
    }
    loadFreshProduct();
    return () => {
      isMounted = false;
    };
  }, [id]);

  // Gallery images
  const allImages = useMemo(() => {
    if (!product) return [];
    const list = [product.imageUrl];
    if (product.additionalImages && product.additionalImages.length > 0) {
      product.additionalImages.forEach((img) => {
        if (!list.includes(img)) list.push(img);
      });
    }
    return list;
  }, [product]);

  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [selectedSize, setSelectedSize] = useState<string>(() => {
    return product?.sizes[0] || 'M';
  });
  const [selectedColor, setSelectedColor] = useState<string>(() => {
    return product?.colors[0]?.name || '';
  });
  const [addedSuccess, setAddedSuccess] = useState(false);

  // Accordion state
  const [expandedSection, setExpandedSection] = useState<'desc' | 'comp' | 'shipping' | null>(
    'desc'
  );

  // Related products
  const relatedProducts = useMemo(() => {
    if (!product) return [];
    return PRODUCTS_CATALOG.filter(
      (p) => p.id !== product.id && (p.category === product.category || p.collection === product.collection)
    ).slice(0, 4);
  }, [product]);

  if (!product) {
    return (
      <View style={[styles.container, styles.centerEmpty]}>
        <ShopHeader showBack title="Not Found" />
        <View style={styles.emptyContent}>
          <Text style={styles.emptyTitle}>Piece Not Found</Text>
          <Text style={styles.emptySubtitle}>
            This editorial item is currently not available in our catalog.
          </Text>
          <Pressable
            style={styles.returnButton}
            onPress={() => router.push('/(tabs)/shop')}
          >
            <Text style={styles.returnButtonText}>RETURN TO CATALOG</Text>
          </Pressable>
        </View>
      </View>
    );
  }

  const isFavorited = isInWishlist(product.id);

  const isOutOfStock = product?.stock === 0 || product?.inStock === false;
  const comparePrice = product?.originalPrice || product?.compareAtPrice;

  const handleAddToCart = () => {
    if (isOutOfStock) return;
    addToCart(product, selectedSize, selectedColor, 1);
    setAddedSuccess(true);
    setTimeout(() => {
      setAddedSuccess(false);
    }, 2400);
  };

  const handleAskStylist = () => {
    router.push('/(tabs)/chat');
  };

  const toggleSection = (section: 'desc' | 'comp' | 'shipping') => {
    setExpandedSection((prev) => (prev === section ? null : section));
  };

  const formatPrice = (val: number) => {
    return `₹ ${val.toLocaleString('en-IN')}`;
  };

  return (
    <View style={styles.container}>
      <ShopHeader showBack title={product.collection} />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: insets.bottom + 90 },
        ]}
      >
        {/* Large Editorial Image Hero Carousel */}
        <View style={styles.imageGalleryContainer}>
          <ScrollView
            horizontal
            pagingEnabled
            showsHorizontalScrollIndicator={false}
            onScroll={(e) => {
              const offsetX = e.nativeEvent.contentOffset.x;
              const index = Math.round(offsetX / SCREEN_WIDTH);
              setActiveImageIndex(index);
            }}
            scrollEventThrottle={16}
          >
            {allImages.map((imgUri, idx) => (
              <View key={idx} style={styles.slideImageWrapper}>
                <Image
                  source={{ uri: imgUri }}
                  style={styles.slideImage}
                  resizeMode="cover"
                />
              </View>
            ))}
          </ScrollView>

          {/* Pagination Indicators */}
          {allImages.length > 1 && (
            <View style={styles.paginationDots}>
              {allImages.map((_, idx) => (
                <View
                  key={idx}
                  style={[
                    styles.dot,
                    activeImageIndex === idx ? styles.activeDot : styles.inactiveDot,
                  ]}
                />
              ))}
            </View>
          )}

          {/* Floating Badges */}
          <View style={styles.floatingBadgesContainer}>
            {product.isNewArrival && (
              <View style={styles.newBadge}>
                <Text style={styles.newBadgeText}>NEW DROP</Text>
              </View>
            )}
            {product.isBestSeller && (
              <View style={styles.bestsellerBadge}>
                <Text style={styles.bestsellerBadgeText}>ATELIER BESTSELLER</Text>
              </View>
            )}
          </View>
        </View>

        {/* Product Meta Section */}
        <View style={styles.metaSection}>
          <View style={styles.collectionRow}>
            <Text style={styles.collectionLabel}>
              {product.collection.toUpperCase()} • {product.category.toUpperCase()}
            </Text>
            <Pressable
              style={styles.wishlistIconCircle}
              onPress={() => toggleWishlist(product)}
              accessibilityRole="button"
              accessibilityLabel="Save to wishlist"
            >
              <Heart
                size={20}
                color={isFavorited ? colors.accentDark : colors.shopPrimaryText}
                fill={isFavorited ? colors.accentDark : 'transparent'}
                strokeWidth={1.8}
              />
            </Pressable>
          </View>

          <Text style={styles.productTitle}>{product.name}</Text>

          {product.subtitle ? (
            <Text style={styles.productSubtitle}>{product.subtitle}</Text>
          ) : null}

          {/* Price Row */}
          <View style={styles.priceRow}>
            <Text style={styles.priceCurrent}>{formatPrice(product.price)}</Text>
            {comparePrice && comparePrice > product.price ? (
              <>
                <Text style={styles.priceOriginal}>
                  {formatPrice(comparePrice)}
                </Text>
                <View style={styles.discountBadge}>
                  <Text style={styles.discountText}>
                    SAVE {formatPrice(comparePrice - product.price)}
                  </Text>
                </View>
              </>
            ) : null}
          </View>
          <Text style={styles.taxInclusive}>Inclusive of all duties and GST</Text>

          {/* Real-time Inventory / Stock Notice */}
          {product.stock === 0 ? (
            <View style={styles.outOfStockAlert}>
              <AlertTriangle size={14} color="#C0392B" />
              <Text style={styles.outOfStockAlertText}>
                TEMPORARILY OUT OF STOCK — Awaiting atelier replenishment
              </Text>
            </View>
          ) : product.stock !== undefined && product.stock <= 5 ? (
            <View style={styles.lowStockAlert}>
              <Sparkles size={13} color={colors.accentDark} />
              <Text style={styles.lowStockAlertText}>
                LIMITED RUN — Only {product.stock} pieces remaining in atelier
              </Text>
            </View>
          ) : null}
        </View>

        {/* Divider */}
        <View style={styles.divider} />

        {/* AI Digital Wardrobe Synergy Section */}
        <View style={styles.aiCoordinationCard}>
          <View style={styles.aiCoordinationHeader}>
            <View style={styles.aiBadge}>
              <Sparkles size={14} color={colors.accentDark} strokeWidth={2} />
              <Text style={styles.aiBadgeText}>REWEAR AI WARDROBE SYNERGY</Text>
            </View>
          </View>

          <Text style={styles.aiCoordinationTitle}>
            How This Piece Fits Your Existing Wardrobe
          </Text>

          <Text style={styles.aiCoordinationDesc}>
            Our neural styling engine analysed your digital closet. This piece creates{' '}
            <Text style={styles.aiBoldText}>
              {product.matchedWardrobePieces && product.matchedWardrobePieces.length > 0
                ? `${product.matchedWardrobePieces.length + 2} new verified outfit combinations`
                : '3 fresh capsule looks'}
            </Text>{' '}
            with pieces you already own.
          </Text>

          {product.matchedWardrobePieces && product.matchedWardrobePieces.length > 0 && (
            <View style={styles.matchedPiecesList}>
              <Text style={styles.matchedPiecesLabel}>Pairs naturally with:</Text>
              <View style={styles.pieceChipsRow}>
                {product.matchedWardrobePieces.map((pieceName, idx) => (
                  <View key={idx} style={styles.pieceChip}>
                    <Text style={styles.pieceChipDot}>•</Text>
                    <Text style={styles.pieceChipText}>{pieceName}</Text>
                  </View>
                ))}
              </View>
            </View>
          )}

          <Pressable
            style={styles.askStylistButton}
            onPress={handleAskStylist}
            accessibilityRole="button"
          >
            <Text style={styles.askStylistButtonText}>
              ASK STYLIST FOR OUTFIT COMBINATIONS
            </Text>
            <ArrowRight size={14} color={colors.shopPrimaryText} strokeWidth={1.8} />
          </Pressable>
        </View>

        {/* Divider */}
        <View style={styles.divider} />

        {/* Color Selection */}
        {product.colors && product.colors.length > 0 && (
          <View style={styles.selectorSection}>
            <View style={styles.selectorLabelRow}>
              <Text style={styles.selectorTitle}>COLOR</Text>
              <Text style={styles.selectorSelectedValue}>{selectedColor}</Text>
            </View>
            <View style={styles.colorSwatchesRow}>
              {product.colors.map((c) => {
                const isSelected = selectedColor === c.name;
                return (
                  <Pressable
                    key={c.name}
                    style={[
                      styles.colorSwatchRing,
                      isSelected && styles.colorSwatchRingSelected,
                    ]}
                    onPress={() => setSelectedColor(c.name)}
                  >
                    <View
                      style={[
                        styles.colorSwatchCircle,
                        { backgroundColor: c.hex },
                      ]}
                    />
                  </Pressable>
                );
              })}
            </View>
          </View>
        )}

        {/* Size Selection */}
        {product.sizes && product.sizes.length > 0 && (
          <View style={styles.selectorSection}>
            <View style={styles.selectorLabelRow}>
              <Text style={styles.selectorTitle}>SELECT SIZE</Text>
              <Text style={styles.sizeGuideLink}>Size Guide</Text>
            </View>
            <View style={styles.sizesRow}>
              {product.sizes.map((size) => {
                const isSelected = selectedSize === size;
                return (
                  <Pressable
                    key={size}
                    style={[
                      styles.sizePill,
                      isSelected && styles.sizePillSelected,
                    ]}
                    onPress={() => setSelectedSize(size)}
                  >
                    <Text
                      style={[
                        styles.sizePillText,
                        isSelected && styles.sizePillTextSelected,
                      ]}
                    >
                      {size}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>
        )}

        {/* Accordions */}
        <View style={styles.accordionContainer}>
          {/* Description */}
          <Pressable
            style={styles.accordionHeader}
            onPress={() => toggleSection('desc')}
          >
            <Text style={styles.accordionHeaderText}>DESCRIPTION & SILHOUETTE</Text>
            {expandedSection === 'desc' ? (
              <ChevronUp size={18} color={colors.shopPrimaryText} />
            ) : (
              <ChevronDown size={18} color={colors.shopPrimaryText} />
            )}
          </Pressable>
          {expandedSection === 'desc' && (
            <View style={styles.accordionBody}>
              <Text style={styles.accordionBodyText}>{product.description}</Text>
            </View>
          )}

          {/* Composition & Care */}
          <Pressable
            style={styles.accordionHeader}
            onPress={() => toggleSection('comp')}
          >
            <Text style={styles.accordionHeaderText}>COMPOSITION & CARE</Text>
            {expandedSection === 'comp' ? (
              <ChevronUp size={18} color={colors.shopPrimaryText} />
            ) : (
              <ChevronDown size={18} color={colors.shopPrimaryText} />
            )}
          </Pressable>
          {expandedSection === 'comp' && (
            <View style={styles.accordionBody}>
              <Text style={styles.accordionSubhead}>COMPOSITION</Text>
              <Text style={styles.accordionBodyText}>
                {product.composition || '100% Certified Organic Natural Fibres.'}
              </Text>
              <Text style={[styles.accordionSubhead, { marginTop: spacing.md }]}>
                CARE
              </Text>
              <Text style={styles.accordionBodyText}>
                {product.care || 'Specialist dry clean or gentle hand wash at 30°C.'}
              </Text>
            </View>
          )}

          {/* Shipping & Returns */}
          <Pressable
            style={styles.accordionHeader}
            onPress={() => toggleSection('shipping')}
          >
            <Text style={styles.accordionHeaderText}>FREE SHIPPING & TRIAL</Text>
            {expandedSection === 'shipping' ? (
              <ChevronUp size={18} color={colors.shopPrimaryText} />
            ) : (
              <ChevronDown size={18} color={colors.shopPrimaryText} />
            )}
          </Pressable>
          {expandedSection === 'shipping' && (
            <View style={styles.accordionBody}>
              <View style={styles.perkRow}>
                <Truck size={16} color={colors.accentDark} />
                <Text style={styles.perkText}>
                  Complimentary carbon-neutral express courier delivery across India (2-4 business days).
                </Text>
              </View>
              <View style={styles.perkRow}>
                <RefreshCw size={16} color={colors.accentDark} />
                <Text style={styles.perkText}>
                  14-day hassle-free doorstep trial and size exchange.
                </Text>
              </View>
              <View style={styles.perkRow}>
                <ShieldCheck size={16} color={colors.accentDark} />
                <Text style={styles.perkText}>
                  Automatic sync: Purchased garments are immediately registered into your ReWear AI digital wardrobe.
                </Text>
              </View>
            </View>
          )}
        </View>

        {/* Complete The Look / Related Products */}
        {relatedProducts.length > 0 && (
          <View style={styles.relatedSection}>
            <View style={styles.relatedHeader}>
              <Text style={styles.relatedEyebrow}>CURATED PAIRINGS</Text>
              <Text style={styles.relatedTitle}>COMPLETE THE ATELIER LOOK</Text>
            </View>
            <View style={styles.relatedGrid}>
              {relatedProducts.map((relProd) => (
                <View key={relProd.id} style={styles.relatedCardWrapper}>
                  <ProductCard product={relProd} />
                </View>
              ))}
            </View>
          </View>
        )}
      </ScrollView>

      {/* Sticky Bottom Buy Bar */}
      <View
        style={[
          styles.bottomActionBar,
          { paddingBottom: Math.max(insets.bottom, 16) },
        ]}
      >
        <Pressable
          style={[styles.bottomWishlistButton, isFavorited && styles.bottomWishlistActive]}
          onPress={() => toggleWishlist(product)}
          accessibilityRole="button"
          accessibilityLabel="Wishlist"
        >
          <Heart
            size={22}
            color={isFavorited ? colors.accentDark : colors.shopPrimaryText}
            fill={isFavorited ? colors.accentDark : 'transparent'}
            strokeWidth={1.8}
          />
        </Pressable>

        <Pressable
          style={[
            styles.bottomBuyButton,
            isOutOfStock && styles.bottomBuyButtonDisabled,
            addedSuccess && styles.bottomBuyButtonSuccess,
          ]}
          onPress={isOutOfStock ? undefined : handleAddToCart}
          disabled={isOutOfStock}
          accessibilityRole="button"
          accessibilityLabel={isOutOfStock ? 'Product out of stock' : 'Add to Bag'}
        >
          {isOutOfStock ? (
            <Text style={styles.buttonText}>AWAITING REPLENISHMENT</Text>
          ) : addedSuccess ? (
            <View style={styles.buttonSuccessRow}>
              <Check size={18} color={colors.white} strokeWidth={2.4} />
              <Text style={styles.buttonText}>ADDED TO BAG</Text>
            </View>
          ) : (
            <Text style={styles.buttonText}>
              ADD TO BAG • {formatPrice(product.price)}
            </Text>
          )}
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.shopBackground,
  },
  centerEmpty: {
    justifyContent: 'flex-start',
  },
  emptyContent: {
    padding: spacing.xl,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 100,
  },
  emptyTitle: {
    fontFamily: fonts.serif.bold,
    fontSize: fontSizes.h2,
    color: colors.shopPrimaryText,
    marginBottom: spacing.sm,
  },
  emptySubtitle: {
    fontFamily: fonts.sans.regular,
    fontSize: fontSizes.body,
    color: colors.shopSecondaryText,
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: spacing.lg,
  },
  returnButton: {
    paddingVertical: 14,
    paddingHorizontal: spacing.xl,
    backgroundColor: colors.shopPrimaryText,
  },
  returnButtonText: {
    fontFamily: fonts.sans.bold,
    fontSize: 12,
    color: colors.white,
    letterSpacing: letterSpacing.wider,
  },
  scrollContent: {
    flexGrow: 1,
  },
  imageGalleryContainer: {
    width: SCREEN_WIDTH,
    height: SCREEN_WIDTH * 1.25,
    backgroundColor: '#F5F5F5',
    position: 'relative',
  },
  slideImageWrapper: {
    width: SCREEN_WIDTH,
    height: SCREEN_WIDTH * 1.25,
  },
  slideImage: {
    width: '100%',
    height: '100%',
  },
  paginationDots: {
    position: 'absolute',
    bottom: 16,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 6,
  },
  dot: {
    height: 4,
    borderRadius: 2,
  },
  activeDot: {
    width: 24,
    backgroundColor: colors.shopPrimaryText,
  },
  inactiveDot: {
    width: 6,
    backgroundColor: 'rgba(0,0,0,0.25)',
  },
  floatingBadgesContainer: {
    position: 'absolute',
    top: 16,
    left: 16,
    gap: 6,
  },
  newBadge: {
    backgroundColor: colors.shopPrimaryText,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 2,
  },
  newBadgeText: {
    fontFamily: fonts.sans.bold,
    fontSize: 9,
    color: colors.white,
    letterSpacing: letterSpacing.wider,
  },
  bestsellerBadge: {
    backgroundColor: colors.accentDark,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 2,
  },
  bestsellerBadgeText: {
    fontFamily: fonts.sans.bold,
    fontSize: 9,
    color: colors.white,
    letterSpacing: letterSpacing.wider,
  },
  metaSection: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
  },
  collectionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  collectionLabel: {
    fontFamily: fonts.sans.bold,
    fontSize: 10,
    color: colors.accentDark,
    letterSpacing: letterSpacing.wider,
  },
  wishlistIconCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.shopSecondaryBackground,
    alignItems: 'center',
    justifyContent: 'center',
  },
  productTitle: {
    fontFamily: fonts.serif.bold,
    fontSize: 26,
    color: colors.shopPrimaryText,
    letterSpacing: letterSpacing.editorial,
    lineHeight: 32,
    marginBottom: 4,
  },
  productSubtitle: {
    fontFamily: fonts.sans.regular,
    fontSize: 13,
    color: colors.shopSecondaryText,
    marginBottom: spacing.md,
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 10,
  },
  priceCurrent: {
    fontFamily: fonts.sans.bold,
    fontSize: 22,
    color: colors.shopPrimaryText,
    letterSpacing: letterSpacing.wide,
  },
  priceOriginal: {
    fontFamily: fonts.sans.regular,
    fontSize: 15,
    color: colors.shopSecondaryText,
    textDecorationLine: 'line-through',
  },
  discountBadge: {
    backgroundColor: '#FAF5EE',
    borderWidth: 1,
    borderColor: colors.accentDark,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 2,
  },
  discountText: {
    fontFamily: fonts.sans.bold,
    fontSize: 10,
    color: colors.accentDark,
    letterSpacing: letterSpacing.wide,
  },
  taxInclusive: {
    fontFamily: fonts.sans.regular,
    fontSize: 11,
    color: colors.shopSecondaryText,
    marginTop: 4,
  },
  outOfStockAlert: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#FDF2F2',
    borderWidth: 1,
    borderColor: '#F5C6CB',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 2,
    marginTop: 8,
  },
  outOfStockAlertText: {
    fontFamily: fonts.sans.bold,
    fontSize: 10,
    color: '#C0392B',
    letterSpacing: letterSpacing.wide,
  },
  lowStockAlert: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#FAF7F2',
    borderWidth: 1,
    borderColor: '#E8DFD3',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 2,
    marginTop: 8,
  },
  lowStockAlertText: {
    fontFamily: fonts.sans.bold,
    fontSize: 10,
    color: colors.accentDark,
    letterSpacing: letterSpacing.wide,
  },
  divider: {
    height: 1,
    backgroundColor: colors.shopBorder,
    marginVertical: spacing.lg,
    marginHorizontal: spacing.lg,
  },
  aiCoordinationCard: {
    marginHorizontal: spacing.lg,
    backgroundColor: '#FAF7F2',
    borderWidth: 1,
    borderColor: '#E8DFD3',
    padding: spacing.md,
    borderRadius: 4,
  },
  aiCoordinationHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
  },
  aiBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  aiBadgeText: {
    fontFamily: fonts.sans.bold,
    fontSize: 10,
    color: colors.accentDark,
    letterSpacing: letterSpacing.wider,
  },
  aiCoordinationTitle: {
    fontFamily: fonts.serif.bold,
    fontSize: 18,
    color: colors.shopPrimaryText,
    letterSpacing: letterSpacing.wide,
    marginBottom: 6,
  },
  aiCoordinationDesc: {
    fontFamily: fonts.sans.regular,
    fontSize: 13,
    color: colors.shopPrimaryText,
    lineHeight: 19,
    marginBottom: spacing.sm,
  },
  aiBoldText: {
    fontFamily: fonts.sans.bold,
    color: colors.accentDark,
  },
  matchedPiecesList: {
    marginBottom: spacing.sm,
  },
  matchedPiecesLabel: {
    fontFamily: fonts.sans.medium,
    fontSize: 11,
    color: colors.shopSecondaryText,
    textTransform: 'uppercase',
    letterSpacing: letterSpacing.wide,
    marginBottom: 6,
  },
  pieceChipsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  pieceChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.white,
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: 2,
    borderWidth: 1,
    borderColor: '#E2D9CC',
    gap: 4,
  },
  pieceChipDot: {
    fontSize: 12,
    color: colors.accentDark,
  },
  pieceChipText: {
    fontFamily: fonts.sans.medium,
    fontSize: 11,
    color: colors.shopPrimaryText,
  },
  askStylistButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 10,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.shopBorder,
    marginTop: 4,
  },
  askStylistButtonText: {
    fontFamily: fonts.sans.bold,
    fontSize: 11,
    color: colors.shopPrimaryText,
    letterSpacing: letterSpacing.wider,
  },
  selectorSection: {
    paddingHorizontal: spacing.lg,
    marginBottom: spacing.lg,
  },
  selectorLabelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
    marginBottom: spacing.sm,
  },
  selectorTitle: {
    fontFamily: fonts.sans.bold,
    fontSize: 11,
    color: colors.shopPrimaryText,
    letterSpacing: letterSpacing.wider,
  },
  selectorSelectedValue: {
    fontFamily: fonts.sans.medium,
    fontSize: 12,
    color: colors.shopSecondaryText,
  },
  sizeGuideLink: {
    fontFamily: fonts.sans.medium,
    fontSize: 12,
    color: colors.accentDark,
    textDecorationLine: 'underline',
  },
  colorSwatchesRow: {
    flexDirection: 'row',
    gap: 12,
  },
  colorSwatchRing: {
    width: 34,
    height: 34,
    borderRadius: 17,
    borderWidth: 1,
    borderColor: 'transparent',
    alignItems: 'center',
    justifyContent: 'center',
  },
  colorSwatchRingSelected: {
    borderColor: colors.shopPrimaryText,
  },
  colorSwatchCircle: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.1)',
  },
  sizesRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  sizePill: {
    minWidth: 48,
    height: 42,
    paddingHorizontal: 12,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.shopBorder,
    borderRadius: 2,
  },
  sizePillSelected: {
    backgroundColor: colors.shopPrimaryText,
    borderColor: colors.shopPrimaryText,
  },
  sizePillText: {
    fontFamily: fonts.sans.medium,
    fontSize: 13,
    color: colors.shopPrimaryText,
  },
  sizePillTextSelected: {
    color: colors.white,
    fontFamily: fonts.sans.bold,
  },
  accordionContainer: {
    paddingHorizontal: spacing.lg,
    borderTopWidth: 1,
    borderTopColor: colors.shopBorder,
    marginBottom: spacing.xl,
  },
  accordionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.shopBorder,
  },
  accordionHeaderText: {
    fontFamily: fonts.sans.bold,
    fontSize: 11,
    color: colors.shopPrimaryText,
    letterSpacing: letterSpacing.wider,
  },
  accordionBody: {
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.shopBorder,
  },
  accordionSubhead: {
    fontFamily: fonts.sans.bold,
    fontSize: 11,
    color: colors.shopPrimaryText,
    letterSpacing: letterSpacing.wider,
    marginBottom: 4,
  },
  accordionBodyText: {
    fontFamily: fonts.sans.regular,
    fontSize: 13,
    color: colors.shopSecondaryText,
    lineHeight: 20,
  },
  perkRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: spacing.sm,
    alignItems: 'flex-start',
  },
  perkText: {
    flex: 1,
    fontFamily: fonts.sans.regular,
    fontSize: 13,
    color: colors.shopPrimaryText,
    lineHeight: 18,
  },
  relatedSection: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.xl,
  },
  relatedHeader: {
    marginBottom: spacing.md,
  },
  relatedEyebrow: {
    fontFamily: fonts.sans.bold,
    fontSize: 10,
    color: colors.accentDark,
    letterSpacing: letterSpacing.wider,
    marginBottom: 2,
  },
  relatedTitle: {
    fontFamily: fonts.serif.bold,
    fontSize: fontSizes.h2,
    color: colors.shopPrimaryText,
    letterSpacing: letterSpacing.wide,
  },
  relatedGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  relatedCardWrapper: {
    width: (SCREEN_WIDTH - spacing.lg * 2 - 12) / 2,
  },
  bottomActionBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.sm,
    backgroundColor: colors.white,
    borderTopWidth: 1,
    borderTopColor: colors.shopBorder,
    gap: 10,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: -2 },
        shadowOpacity: 0.06,
        shadowRadius: 4,
      },
      android: {
        elevation: 6,
      },
    }),
  },
  bottomWishlistButton: {
    width: 48,
    height: 48,
    borderWidth: 1,
    borderColor: colors.shopBorder,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.white,
  },
  bottomWishlistActive: {
    borderColor: colors.accentDark,
    backgroundColor: '#FAF7F2',
  },
  bottomBuyButton: {
    flex: 1,
    height: 48,
    backgroundColor: colors.shopPrimaryText,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bottomBuyButtonDisabled: {
    backgroundColor: '#8E8E8E',
    opacity: 0.7,
  },
  bottomBuyButtonSuccess: {
    backgroundColor: '#2E7D32',
  },
  buttonSuccessRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  buttonText: {
    fontFamily: fonts.sans.bold,
    fontSize: 12,
    color: colors.white,
    letterSpacing: letterSpacing.wider,
  },
});
