import React, { useState, useMemo, useEffect, useRef } from 'react';
import {
  Alert,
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
  Expand,
  Heart,
  Info,
  Maximize2,
  RefreshCw,
  Ruler,
  ShieldCheck,
  Shirt,
  Sparkles,
  Truck,
  X,
} from 'lucide-react-native';

import { PRODUCTS_CATALOG } from '../../src/data/shopData';
import { productService } from '../../src/services/productService';
import {
  CompatibleWardrobeItem,
  Product,
  ProductVariant,
  WardrobeMatchResponse,
} from '../../src/types/shop';
import { ProductCard } from '../../src/components/shop/ProductCard';
import { ShopHeader } from '../../src/components/shop/ShopHeader';
import { SizeGuideModal } from '../../src/components/shop/SizeGuideModal';
import { ImageViewerModal } from '../../src/components/shop/ImageViewerModal';
import { useShop } from '../../src/context/ShopContext';
import {
  colors,
  fonts,
  fontSizes,
  letterSpacing,
  spacing,
} from '../../src/theme';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

export default function ProductDetailScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { isInWishlist, toggleWishlist, addToCart } = useShop();

  const galleryScrollRef = useRef<any>(null);

  // Product state with initial fallback
  const [product, setProduct] = useState<Product | null>(() => {
    return PRODUCTS_CATALOG.find((p) => p.id === id || p.slug === id) || null;
  });
  const [relatedProducts, setRelatedProducts] = useState<Product[]>([]);
  const [wardrobeMatch, setWardrobeMatch] = useState<WardrobeMatchResponse | null>(null);

  const [isLoading, setIsLoading] = useState(false);
  const [selectedSize, setSelectedSize] = useState<string>('');
  const [selectedColor, setSelectedColor] = useState<string>('');
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [addedSuccess, setAddedSuccess] = useState(false);
  const [sizeGuideVisible, setSizeGuideVisible] = useState(false);
  const [imageViewerVisible, setImageViewerVisible] = useState(false);

  // Accordion state
  const [expandedSection, setExpandedSection] = useState<
    'desc' | 'materials' | 'details' | 'shipping' | null
  >('desc');

  // Load fresh product details & related products from backend
  useEffect(() => {
    if (!id) return;
    let isMounted = true;

    async function loadProductData() {
      try {
        setIsLoading(true);
        const [freshProduct, related, matchRes] = await Promise.all([
          productService.getProductById(id),
          productService.getRelatedProducts(id, 4),
          productService.matchWardrobe(id),
        ]);

        if (isMounted) {
          if (freshProduct) {
            setProduct(freshProduct);

            // Default color
            const defaultCol = freshProduct.colors?.[0]?.name || freshProduct.variants?.[0]?.color || '';
            setSelectedColor((prev) => prev || defaultCol);

            // Default size: pick first in-stock size or first size
            const defaultSz = freshProduct.sizes?.[0] || freshProduct.variants?.[0]?.size || 'M';
            setSelectedSize((prev) => prev || defaultSz);
          }
          if (related) {
            setRelatedProducts(related);
          }
          if (matchRes) {
            setWardrobeMatch(matchRes);
          }
        }
      } catch (err) {
        console.warn('Error loading product details:', err);
      } finally {
        if (isMounted) setIsLoading(false);
      }
    }

    loadProductData();
    return () => {
      isMounted = false;
    };
  }, [id]);

  // Derive active gallery images based on selected color variant
  const galleryImages = useMemo(() => {
    if (!product) return [];

    // If variants exist and have images for the selected color, prioritize them
    if (product.variants && product.variants.length > 0 && selectedColor) {
      const colorVariant = product.variants.find(
        (v) => v.color.toLowerCase() === selectedColor.toLowerCase() && v.images?.length > 0
      );
      if (colorVariant && colorVariant.images.length > 0) {
        return colorVariant.images;
      }
    }

    const list = [product.imageUrl];
    if (product.images && product.images.length > 0) {
      product.images.forEach((img) => {
        if (!list.includes(img)) list.push(img);
      });
    }
    if (product.additionalImages && product.additionalImages.length > 0) {
      product.additionalImages.forEach((img) => {
        if (!list.includes(img)) list.push(img);
      });
    }
    return list;
  }, [product, selectedColor]);

  // Reset active image index when color changes
  useEffect(() => {
    setActiveImageIndex(0);
    galleryScrollRef.current?.scrollTo({ x: 0, animated: false });
  }, [selectedColor]);

  // Compute selected variant from database matrix
  const selectedVariant = useMemo<ProductVariant | null>(() => {
    if (!product?.variants || product.variants.length === 0) return null;
    return (
      product.variants.find(
        (v) =>
          v.color.toLowerCase() === selectedColor.toLowerCase() &&
          v.size.toLowerCase() === selectedSize.toLowerCase()
      ) || null
    );
  }, [product, selectedColor, selectedSize]);

  // Determine availability of a specific size for the currently selected color
  const checkSizeAvailability = (sizeName: string) => {
    if (!product?.variants || product.variants.length === 0) {
      return { available: (product?.stock || 0) > 0, stock: product?.stock || 0 };
    }
    const match = product.variants.find(
      (v) =>
        v.color.toLowerCase() === selectedColor.toLowerCase() &&
        v.size.toLowerCase() === sizeName.toLowerCase()
    );
    if (!match) {
      return { available: false, stock: 0 };
    }
    return { available: match.stock > 0, stock: match.stock };
  };

  if (!product) {
    return (
      <View style={[styles.container, styles.centerEmpty]}>
        <ShopHeader showBack title="Not Found" />
        <View style={styles.emptyContent}>
          <Text style={styles.emptyTitle}>Silhouette Not Found</Text>
          <Text style={styles.emptySubtitle}>
            This editorial piece is currently not available in our catalog.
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
  const comparePrice = product.originalPrice || product.compareAtPrice;

  // Selected variant stock check
  const selectedVariantStock = selectedVariant
    ? selectedVariant.stock
    : product.stock !== undefined
      ? product.stock
      : 10;
  const isSelectedVariantOutOfStock = selectedVariantStock === 0;

  const handleAddToCart = async () => {
    if (isSelectedVariantOutOfStock) return;
    const res = await addToCart(
      product,
      selectedSize,
      selectedColor,
      1,
      selectedVariant?.sku,
      selectedVariant?.id
    );
    if (res && !res.success && res.message) {
      Alert.alert('Notice', res.message);
      return;
    }
    setAddedSuccess(true);
    setTimeout(() => {
      setAddedSuccess(false);
    }, 2400);
  };

  const handleThumbnailPress = (index: number) => {
    setActiveImageIndex(index);
    galleryScrollRef.current?.scrollTo({
      x: index * SCREEN_WIDTH,
      animated: true,
    });
  };

  const toggleSection = (section: 'desc' | 'materials' | 'details' | 'shipping') => {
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
        {/* Full-Bleed Editorial Image Gallery */}
        <View style={styles.galleryContainer}>
          <ScrollView
            ref={galleryScrollRef}
            horizontal
            pagingEnabled
            showsHorizontalScrollIndicator={false}
            onScroll={(e) => {
              const offsetX = e.nativeEvent.contentOffset.x;
              const idx = Math.round(offsetX / SCREEN_WIDTH);
              setActiveImageIndex(idx);
            }}
            scrollEventThrottle={16}
          >
            {galleryImages.map((imgUri, idx) => (
              <Pressable
                key={idx}
                style={styles.slideWrapper}
                onPress={() => setImageViewerVisible(true)}
                accessibilityRole="button"
                accessibilityLabel="View full-screen photography"
              >
                <Image
                  source={{ uri: imgUri }}
                  style={styles.slideImage}
                  resizeMode="cover"
                />
              </Pressable>
            ))}
          </ScrollView>

          {/* Pagination Indicators */}
          {galleryImages.length > 1 && (
            <View style={styles.paginationDots}>
              {galleryImages.map((_, idx) => (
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

          {/* Full Screen View Button */}
          <Pressable
            style={styles.expandButton}
            onPress={() => setImageViewerVisible(true)}
            accessibilityRole="button"
            accessibilityLabel="Expand photography"
          >
            <Maximize2 size={16} color={colors.shopPrimaryText} />
          </Pressable>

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

        {/* Thumbnail Navigation Row */}
        {galleryImages.length > 1 && (
          <View style={styles.thumbnailRow}>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              {galleryImages.map((imgUri, idx) => {
                const isActiveThumb = activeImageIndex === idx;
                return (
                  <Pressable
                    key={idx}
                    style={[
                      styles.thumbnailBox,
                      isActiveThumb && styles.thumbnailBoxActive,
                    ]}
                    onPress={() => handleThumbnailPress(idx)}
                  >
                    <Image source={{ uri: imgUri }} style={styles.thumbnailImage} />
                  </Pressable>
                );
              })}
            </ScrollView>
          </View>
        )}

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
            <Text style={styles.priceCurrent}>
              {formatPrice(
                selectedVariant ? selectedVariant.price : product.price
              )}
            </Text>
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

          {/* Real-time Inventory Alert */}
          {isSelectedVariantOutOfStock ? (
            <View style={styles.outOfStockAlert}>
              <AlertTriangle size={14} color="#C0392B" />
              <Text style={styles.outOfStockAlertText}>
                OUT OF STOCK IN SIZE {selectedSize.toUpperCase()} — Awaiting atelier replenishment
              </Text>
            </View>
          ) : selectedVariantStock <= 3 && selectedVariantStock > 0 ? (
            <View style={styles.lowStockAlert}>
              <Sparkles size={13} color={colors.accentDark} />
              <Text style={styles.lowStockAlertText}>
                LIMITED RUN — Only {selectedVariantStock} pieces remaining in size {selectedSize}
              </Text>
            </View>
          ) : null}
        </View>

        {/* Divider */}
        <View style={styles.divider} />

        {/* Functional Color Variant Selector */}
        {product.colors && product.colors.length > 0 && (
          <View style={styles.selectorSection}>
            <View style={styles.selectorLabelRow}>
              <Text style={styles.selectorTitle}>COLOR VARIANT</Text>
              <Text style={styles.selectorSelectedValue}>{selectedColor}</Text>
            </View>
            <View style={styles.colorSwatchesRow}>
              {product.colors.map((c) => {
                const isSelected = selectedColor.toLowerCase() === c.name.toLowerCase();
                return (
                  <Pressable
                    key={c.name}
                    style={[
                      styles.colorSwatchRing,
                      isSelected && styles.colorSwatchRingSelected,
                    ]}
                    onPress={() => setSelectedColor(c.name)}
                    accessibilityRole="button"
                    accessibilityLabel={`Select color ${c.name}`}
                  >
                    <View
                      style={[
                        styles.colorSwatchCircle,
                        { backgroundColor: c.hex },
                        c.name.toLowerCase() === 'white' && styles.whiteSwatchBorder,
                      ]}
                    />
                  </Pressable>
                );
              })}
            </View>
          </View>
        )}

        {/* Functional Size Selector with Stock Intelligence */}
        {product.sizes && product.sizes.length > 0 && (
          <View style={styles.selectorSection}>
            <View style={styles.selectorLabelRow}>
              <Text style={styles.selectorTitle}>SELECT SIZE</Text>
              <Pressable
                style={styles.sizeGuideLinkWrap}
                onPress={() => setSizeGuideVisible(true)}
              >
                <Ruler size={13} color={colors.accentDark} />
                <Text style={styles.sizeGuideLink}>Size Guide</Text>
              </Pressable>
            </View>

            <View style={styles.sizesRow}>
              {product.sizes.map((sizeName) => {
                const isSelected = selectedSize === sizeName;
                const { available, stock } = checkSizeAvailability(sizeName);

                return (
                  <Pressable
                    key={sizeName}
                    style={[
                      styles.sizePill,
                      isSelected && styles.sizePillSelected,
                      !available && styles.sizePillUnavailable,
                    ]}
                    onPress={() => setSelectedSize(sizeName)}
                    accessibilityRole="button"
                    accessibilityLabel={`Size ${sizeName} ${available ? 'in stock' : 'unavailable'}`}
                  >
                    <Text
                      style={[
                        styles.sizePillText,
                        isSelected && styles.sizePillTextSelected,
                        !available && styles.sizePillTextUnavailable,
                      ]}
                    >
                      {sizeName}
                    </Text>
                    {!available && <View style={styles.sizePillSlash} />}
                  </Pressable>
                );
              })}
            </View>
          </View>
        )}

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

          <Text style={styles.aiCoordinationTitle}>Works With Your Wardrobe</Text>

          {wardrobeMatch && wardrobeMatch.hasWardrobe && wardrobeMatch.compatibleItems.length > 0 ? (
            <>
              <Text style={styles.aiCoordinationDesc}>
                Our neural styling engine analysed your digital closet. This piece creates{' '}
                <Text style={styles.aiBoldText}>
                  {wardrobeMatch.possibleOutfitCount} new verified outfit combinations
                </Text>{' '}
                with garments you already own.
              </Text>

              {/* Compatible Wardrobe Pieces Scroller */}
              <View style={styles.compatibleScrollerWrap}>
                <Text style={styles.compatibleHeaderLabel}>
                  AUTHENTIC CLOSET COMPATIBILITY:
                </Text>
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={styles.compatibleList}
                >
                  {wardrobeMatch.compatibleItems.map((item) => (
                    <View key={item.clothingItemId} style={styles.compatibleCard}>
                      <Image
                        source={{ uri: item.imageUrl }}
                        style={styles.compatibleThumb}
                        resizeMode="cover"
                      />
                      <View style={styles.compatibleMeta}>
                        <Text style={styles.compatibleName} numberOfLines={1}>
                          {item.name}
                        </Text>
                        <Text style={styles.compatibleCat}>
                          {item.category.toUpperCase()} • {item.primaryColor}
                        </Text>
                        <Text style={styles.compatibleReason} numberOfLines={2}>
                          {item.reason}
                        </Text>
                      </View>
                    </View>
                  ))}
                </ScrollView>
              </View>

              {/* Styling Advice Suggestion */}
              {wardrobeMatch.stylingSuggestions && wardrobeMatch.stylingSuggestions.length > 0 && (
                <View style={styles.stylingTipBox}>
                  <Text style={styles.stylingTipText}>
                    💡 {wardrobeMatch.stylingSuggestions[0]}
                  </Text>
                </View>
              )}

              <Pressable
                style={styles.askStylistButton}
                onPress={() => router.push('/(tabs)/chat')}
                accessibilityRole="button"
              >
                <Text style={styles.askStylistButtonText}>
                  ASK AI STYLIST FOR DETAILED PAIRINGS
                </Text>
                <ArrowRight size={14} color={colors.shopPrimaryText} strokeWidth={1.8} />
              </Pressable>
            </>
          ) : (
            <View style={styles.emptyWardrobeNotice}>
              <Shirt size={22} color={colors.accentDark} />
              <Text style={styles.emptyWardrobeText}>
                Your digital wardrobe is currently empty. Add your favourite pieces in My Closet to unlock AI outfit synergy.
              </Text>
              <Pressable
                style={styles.emptyWardrobeButton}
                onPress={() => router.push('/(tabs)/closet')}
              >
                <Text style={styles.emptyWardrobeButtonText}>GO TO MY CLOSET</Text>
              </Pressable>
            </View>
          )}
        </View>

        {/* Divider */}
        <View style={styles.divider} />

        {/* Accordions */}
        <View style={styles.accordionContainer}>
          {/* Description & Fit */}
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
              {product.fitInformation ? (
                <>
                  <Text style={[styles.accordionSubhead, { marginTop: spacing.md }]}>
                    FIT INFORMATION
                  </Text>
                  <Text style={styles.accordionBodyText}>{product.fitInformation}</Text>
                </>
              ) : null}
            </View>
          )}

          {/* Composition & Care */}
          <Pressable
            style={styles.accordionHeader}
            onPress={() => toggleSection('materials')}
          >
            <Text style={styles.accordionHeaderText}>MATERIALS & SUSTAINABILITY</Text>
            {expandedSection === 'materials' ? (
              <ChevronUp size={18} color={colors.shopPrimaryText} />
            ) : (
              <ChevronDown size={18} color={colors.shopPrimaryText} />
            )}
          </Pressable>
          {expandedSection === 'materials' && (
            <View style={styles.accordionBody}>
              <Text style={styles.accordionSubhead}>COMPOSITION</Text>
              <Text style={styles.accordionBodyText}>
                {product.material || product.composition || '100% Certified Organic Natural Fibres.'}
              </Text>
              <Text style={[styles.accordionSubhead, { marginTop: spacing.md }]}>
                CARE GUIDELINES
              </Text>
              <Text style={styles.accordionBodyText}>
                {product.careInstructions || product.care || 'Specialist eco dry clean or gentle hand wash.'}
              </Text>
            </View>
          )}

          {/* Atelier Details */}
          {product.details && product.details.length > 0 && (
            <>
              <Pressable
                style={styles.accordionHeader}
                onPress={() => toggleSection('details')}
              >
                <Text style={styles.accordionHeaderText}>ATELIER CRAFTSMANSHIP</Text>
                {expandedSection === 'details' ? (
                  <ChevronUp size={18} color={colors.shopPrimaryText} />
                ) : (
                  <ChevronDown size={18} color={colors.shopPrimaryText} />
                )}
              </Pressable>
              {expandedSection === 'details' && (
                <View style={styles.accordionBody}>
                  {product.details.map((bullet, idx) => (
                    <View key={idx} style={styles.bulletRow}>
                      <Text style={styles.bulletDot}>•</Text>
                      <Text style={styles.bulletText}>{bullet}</Text>
                    </View>
                  ))}
                </View>
              )}
            </>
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
                  Automatic sync: Garments purchased are automatically registered into your ReWear AI digital wardrobe.
                </Text>
              </View>
            </View>
          )}
        </View>

        {/* Related Products Carousel */}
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
            isSelectedVariantOutOfStock && styles.bottomBuyButtonDisabled,
            addedSuccess && styles.bottomBuyButtonSuccess,
          ]}
          onPress={isSelectedVariantOutOfStock ? undefined : handleAddToCart}
          disabled={isSelectedVariantOutOfStock}
          accessibilityRole="button"
          accessibilityLabel={
            isSelectedVariantOutOfStock
              ? 'Out of stock in selected size'
              : 'Add to Bag'
          }
        >
          {isSelectedVariantOutOfStock ? (
            <Text style={styles.buttonText}>OUT OF STOCK IN THIS SIZE</Text>
          ) : addedSuccess ? (
            <View style={styles.buttonSuccessRow}>
              <Check size={18} color={colors.white} strokeWidth={2.4} />
              <Text style={styles.buttonText}>ADDED TO BAG</Text>
            </View>
          ) : (
            <Text style={styles.buttonText}>
              ADD TO BAG •{' '}
              {formatPrice(
                selectedVariant ? selectedVariant.price : product.price
              )}
            </Text>
          )}
        </Pressable>
      </View>

      {/* Size Guide Modal */}
      <SizeGuideModal
        visible={sizeGuideVisible}
        onClose={() => setSizeGuideVisible(false)}
        category={product.category}
        sizeGuide={product.sizeGuide}
      />

      {/* Full-Screen Image Viewer Modal */}
      <ImageViewerModal
        visible={imageViewerVisible}
        onClose={() => setImageViewerVisible(false)}
        images={galleryImages}
        initialIndex={activeImageIndex}
      />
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
  galleryContainer: {
    width: SCREEN_WIDTH,
    height: SCREEN_WIDTH * 1.25,
    backgroundColor: '#F5F5F5',
    position: 'relative',
  },
  slideWrapper: {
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
  expandButton: {
    position: 'absolute',
    bottom: 14,
    right: 14,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(255,255,255,0.85)',
    alignItems: 'center',
    justifyContent: 'center',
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
  thumbnailRow: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    backgroundColor: colors.white,
    borderBottomWidth: 1,
    borderBottomColor: colors.shopBorder,
  },
  thumbnailBox: {
    width: 52,
    height: 64,
    marginRight: 8,
    borderWidth: 1,
    borderColor: 'transparent',
    borderRadius: 2,
    overflow: 'hidden',
  },
  thumbnailBoxActive: {
    borderColor: colors.shopPrimaryText,
  },
  thumbnailImage: {
    width: '100%',
    height: '100%',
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
    paddingVertical: 7,
    borderRadius: 2,
    marginTop: 10,
  },
  outOfStockAlertText: {
    fontFamily: fonts.sans.bold,
    fontSize: 10,
    color: '#C0392B',
    letterSpacing: letterSpacing.wide,
    flex: 1,
  },
  lowStockAlert: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#FAF7F2',
    borderWidth: 1,
    borderColor: '#E8DFD3',
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 2,
    marginTop: 10,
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
  selectorSection: {
    paddingHorizontal: spacing.lg,
    marginBottom: spacing.md,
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
  sizeGuideLinkWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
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
  },
  whiteSwatchBorder: {
    borderWidth: 1,
    borderColor: '#D0D0D0',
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
    position: 'relative',
  },
  sizePillSelected: {
    backgroundColor: colors.shopPrimaryText,
    borderColor: colors.shopPrimaryText,
  },
  sizePillUnavailable: {
    backgroundColor: '#F8F8F8',
    borderColor: '#EAEAEA',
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
  sizePillTextUnavailable: {
    color: '#B0B0B0',
  },
  sizePillSlash: {
    position: 'absolute',
    width: '100%',
    height: 1,
    backgroundColor: '#CCCCCC',
    transform: [{ rotate: '-25deg' }],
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
  compatibleScrollerWrap: {
    marginVertical: spacing.xs,
  },
  compatibleHeaderLabel: {
    fontFamily: fonts.sans.bold,
    fontSize: 9,
    color: colors.shopSecondaryText,
    letterSpacing: letterSpacing.wider,
    marginBottom: 8,
  },
  compatibleList: {
    gap: 10,
  },
  compatibleCard: {
    width: 200,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: '#E2D9CC',
    borderRadius: 3,
    overflow: 'hidden',
  },
  compatibleThumb: {
    width: '100%',
    height: 120,
    backgroundColor: '#F5F5F5',
  },
  compatibleMeta: {
    padding: 8,
  },
  compatibleName: {
    fontFamily: fonts.sans.bold,
    fontSize: 11,
    color: colors.shopPrimaryText,
    marginBottom: 2,
  },
  compatibleCat: {
    fontFamily: fonts.sans.medium,
    fontSize: 9,
    color: colors.accentDark,
    letterSpacing: 0.5,
    marginBottom: 4,
  },
  compatibleReason: {
    fontFamily: fonts.sans.regular,
    fontSize: 10,
    color: colors.shopSecondaryText,
    lineHeight: 14,
  },
  stylingTipBox: {
    backgroundColor: colors.white,
    borderLeftWidth: 3,
    borderLeftColor: colors.accentDark,
    padding: 10,
    marginTop: spacing.xs,
    marginBottom: spacing.xs,
  },
  stylingTipText: {
    fontFamily: fonts.sans.regular,
    fontSize: 12,
    color: colors.shopPrimaryText,
    lineHeight: 17,
  },
  emptyWardrobeNotice: {
    paddingVertical: spacing.md,
    alignItems: 'center',
    gap: 8,
  },
  emptyWardrobeText: {
    fontFamily: fonts.sans.regular,
    fontSize: 12,
    color: colors.shopSecondaryText,
    textAlign: 'center',
    lineHeight: 18,
    paddingHorizontal: spacing.md,
  },
  emptyWardrobeButton: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    backgroundColor: colors.shopPrimaryText,
    borderRadius: 2,
    marginTop: 4,
  },
  emptyWardrobeButtonText: {
    fontFamily: fonts.sans.bold,
    fontSize: 10,
    color: colors.white,
    letterSpacing: letterSpacing.wider,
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
    marginTop: 6,
  },
  askStylistButtonText: {
    fontFamily: fonts.sans.bold,
    fontSize: 11,
    color: colors.shopPrimaryText,
    letterSpacing: letterSpacing.wider,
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
  bulletRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    marginBottom: 6,
  },
  bulletDot: {
    fontSize: 14,
    color: colors.accentDark,
    lineHeight: 18,
  },
  bulletText: {
    flex: 1,
    fontFamily: fonts.sans.regular,
    fontSize: 13,
    color: colors.shopSecondaryText,
    lineHeight: 18,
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
    backgroundColor: '#9E9E9E',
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
