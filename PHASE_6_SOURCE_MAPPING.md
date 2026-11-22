# Phase 6 Source Mapping: Discover, Catalog & Product Details

This document maps the original FlutterShop Dart implementations to their corresponding React Native + Expo components and routes in `shoplon-expo/`.

| Flutter Source File | Target Expo Route / Component | Status | Notes |
|---|---|---|---|
| `lib/screens/discover/views/discover_screen.dart` | `app/(tabs)/discover.tsx` | In Progress | Discover catalog root screen with SearchForm and category list |
| `lib/screens/discover/views/components/expansion_category.dart` | `src/components/discover/ExpansionCategory.tsx` | In Progress | Accordion category with leading SVG and subcategory list |
| `lib/screens/search/views/components/search_form.dart` | `src/components/search/SearchForm.tsx` | In Progress | Replicated input with Search icon and Filter suffix action |
| `lib/screens/product/views/product_details_screen.dart` | `app/product-details.tsx` | In Progress | Main product details screen with gallery, info, tiles, reviews |
| `lib/screens/product/views/components/product_images.dart` | `src/components/product/ProductImageGallery.tsx` | In Progress | 1:1 AspectRatio gallery with 0.9 viewport peek and dot pill |
| `lib/screens/product/views/components/product_info.dart` | `src/components/product/ProductInfoSection.tsx` | In Progress | Brand, title, stock tag, rating stars, and description |
| `lib/screens/product/views/components/product_availability_tag.dart` | `src/components/product/ProductAvailabilityTag.tsx` | In Progress | Success (#00C569) or error badge for stock status |
| `lib/screens/product/views/components/product_list_tile.dart` | `src/components/product/ProductListTile.tsx` | In Progress | Navigation row with leading SVG, title, and miniRight chevron |
| `lib/components/cart_button.dart` | `src/components/product/ProductCartButton.tsx` | In Progress | Two-tone 64dp bottom bar with price and action button |
| `lib/screens/product/views/product_buy_now_screen.dart` | `app/buy-now.tsx` & `ProductBuyNowModal.tsx` | In Progress | Buy Now bottom sheet / screen with size, color, quantity |
| `lib/screens/product/views/components/selected_colors.dart` | `src/components/product/ProductColorSelector.tsx` | In Progress | Horizontal color dots with active ring and checkmark |
| `lib/screens/product/views/components/selected_size.dart` | `src/components/product/ProductSizeSelector.tsx` | In Progress | Circular 40x40 size pills (S, M, L, XL, XXL) |
| `lib/screens/product/views/components/product_quantity.dart` | `src/components/product/ProductQuantitySelector.tsx` | In Progress | Minus / Count / Plus quantity controller |
| `lib/screens/product/views/components/unit_price.dart` | `src/components/product/ProductUnitPrice.tsx` | In Progress | Regular and strikethrough price display |
| `lib/screens/product/views/size_guide_screen.dart` & `inches_size_table.dart` | `app/size-guide.tsx` & `SizeGuideTable.tsx` | In Progress | Measurements table (Size, Bust, Waist, Hips) with in/cm toggle |
| `lib/screens/product/views/product_returns_screen.dart` | `app/product-returns.tsx` | In Progress | Returns & exchange policy screen with back navigation |
| `lib/screens/product/views/added_to_cart_message_screen.dart` | `src/components/product/AddedToCartModal.tsx` | In Progress | Success illustration modal with checkout & continue actions |
| `lib/components/review_card.dart` | `src/components/product/ReviewCard.tsx` | In Progress | Rating breakdown card with star distribution progress bars |
| `lib/models/category_model.dart` | `src/data/categories.ts` | In Progress | Typed category hierarchies and subcategories |
