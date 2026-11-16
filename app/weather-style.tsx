import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Dimensions,
  Image,
  Modal,
  Platform,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  AlertTriangle,
  ArrowLeft,
  Bookmark,
  Calendar,
  Check,
  ChevronRight,
  Cloud,
  CloudDrizzle,
  CloudFog,
  CloudLightning,
  CloudRain,
  CloudSnow,
  CloudSun,
  Droplets,
  MapPin,
  Plus,
  RotateCw,
  Search,
  Sparkles,
  Sun,
  Sunrise,
  Sunset,
  Tag,
  Thermometer,
  Wind,
  X,
} from 'lucide-react-native';
import Animated, { FadeIn, FadeInDown } from 'react-native-reanimated';

import {
  apiGetCurrentWeather,
  apiGetWeatherRecommendations,
  apiSearchCities,
  getCurrentCoordinates,
  reverseGeocodeLocation,
} from '../src/services';
import { apiSaveOutfit } from '../src/services/outfitService';
import {
  CurrentWeather,
  ForecastDay,
  GeocodingCity,
  WeatherLocation,
} from '../src/types/weather';
import { GeneratedOutfit, GeneratedOutfitItem } from '../src/types/outfit';
import { ClothingItem } from '../src/types/wardrobe';
import {
  borderRadius,
  colors,
  fonts,
  fontSizes,
  letterSpacing,
  shadows,
  spacing,
} from '../src/theme';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

const OCCASIONS = ['Everyday', 'Office', 'Date', 'Party', 'Travel'];

/**
 * Render dynamic weather icon based on icon string / condition
 */
function WeatherIcon({
  icon,
  size = 28,
  color = colors.primaryText,
}: {
  icon: string;
  size?: number;
  color?: string;
}) {
  switch (icon) {
    case 'sun':
      return <Sun size={size} color={color} strokeWidth={1.8} />;
    case 'cloud-sun':
      return <CloudSun size={size} color={color} strokeWidth={1.8} />;
    case 'cloud':
      return <Cloud size={size} color={color} strokeWidth={1.8} />;
    case 'cloud-fog':
      return <CloudFog size={size} color={color} strokeWidth={1.8} />;
    case 'cloud-drizzle':
      return <CloudDrizzle size={size} color={color} strokeWidth={1.8} />;
    case 'cloud-rain':
      return <CloudRain size={size} color={color} strokeWidth={1.8} />;
    case 'cloud-snow':
    case 'snowflake':
      return <CloudSnow size={size} color={color} strokeWidth={1.8} />;
    case 'cloud-lightning':
      return <CloudLightning size={size} color={color} strokeWidth={1.8} />;
    default:
      return <CloudSun size={size} color={color} strokeWidth={1.8} />;
  }
}

export default function WeatherStyleScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  // Weather State
  const [weatherLocation, setWeatherLocation] = useState<WeatherLocation>({
    name: 'New York',
    country: 'United States',
    latitude: 40.7128,
    longitude: -74.006,
    timezone: 'America/New_York',
  });
  const [currentWeather, setCurrentWeather] = useState<CurrentWeather | null>(null);
  const [forecast, setForecast] = useState<ForecastDay[]>([]);
  const [weatherAdvice, setWeatherAdvice] = useState<string>('');
  const [recommendedOutfits, setRecommendedOutfits] = useState<GeneratedOutfit[]>([]);

  // UI State
  const [loading, setLoading] = useState<boolean>(true);
  const [refreshing, setRefreshing] = useState<boolean>(false);
  const [activeOccasion, setActiveOccasion] = useState<string>('Everyday');
  const [locatingGPS, setLocatingGPS] = useState<boolean>(false);
  const [savedOutfitIds, setSavedOutfitIds] = useState<Set<string>>(new Set());
  const [savingOutfitId, setSavingOutfitId] = useState<string | null>(null);

  // Search Modal State
  const [searchModalVisible, setSearchModalVisible] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [searchResults, setSearchResults] = useState<GeocodingCity[]>([]);
  const [searchingCities, setSearchingCities] = useState<boolean>(false);

  // Load weather & recommendations
  const loadWeatherData = useCallback(
    async (
      coords?: { latitude: number; longitude: number },
      cityLabel?: string,
      countryLabel?: string,
      isRefresh = false
    ) => {
      try {
        if (!isRefresh) setLoading(true);

        const lat = coords?.latitude ?? weatherLocation.latitude;
        const lon = coords?.longitude ?? weatherLocation.longitude;
        const city = cityLabel ?? weatherLocation.name;
        const country = countryLabel ?? weatherLocation.country;

        // 1. Fetch current weather and 7-day forecast
        const weatherRes = await apiGetCurrentWeather({
          lat,
          lon,
          city,
          country,
        });

        if (weatherRes.success) {
          setWeatherLocation(weatherRes.location);
          setCurrentWeather(weatherRes.current);
          setForecast(weatherRes.forecast || []);
        }

        // 2. Fetch weather-based styling recommendations
        try {
          const recoRes = await apiGetWeatherRecommendations({
            latitude: lat,
            longitude: lon,
            cityName: city,
            countryName: country,
            occasion: activeOccasion,
          });

          if (recoRes.success) {
            setWeatherAdvice(recoRes.weatherAdvice);
            setRecommendedOutfits(recoRes.outfits || []);
          }
        } catch (rErr) {
          console.warn('[WeatherStyle] Recommendations error:', rErr);
        }
      } catch (err: any) {
        console.error('[WeatherStyle] Error loading weather:', err);
        Alert.alert('Weather Retrieval Notice', 'Could not retrieve live weather. Displaying recent weather report.');
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [weatherLocation, activeOccasion]
  );

  useEffect(() => {
    loadWeatherData();
  }, []);

  const handleRefresh = () => {
    setRefreshing(true);
    loadWeatherData(undefined, undefined, undefined, true);
  };

  // GPS Location handler
  const handleUseCurrentLocation = async () => {
    try {
      setLocatingGPS(true);
      const coords = await getCurrentCoordinates();

      if (!coords) {
        Alert.alert(
          'Location Permission',
          'GPS location access was not granted. You can select your city manually using the search button above.',
          [{ text: 'Search City', onPress: () => setSearchModalVisible(true) }, { text: 'Cancel', style: 'cancel' }]
        );
        return;
      }

      // Reverse geocode
      const geocoded = await reverseGeocodeLocation(coords);
      const cityName = geocoded?.city || 'Current Location';
      const countryName = geocoded?.country || '';

      await loadWeatherData(coords, cityName, countryName);
      setSearchModalVisible(false);
    } catch (err) {
      console.warn('[WeatherStyle] GPS location error:', err);
    } finally {
      setLocatingGPS(false);
    }
  };

  // City Search handler
  const handleSearchCities = async (queryText: string) => {
    setSearchQuery(queryText);
    if (!queryText.trim() || queryText.trim().length < 2) {
      setSearchResults([]);
      return;
    }

    try {
      setSearchingCities(true);
      const res = await apiSearchCities(queryText.trim());
      if (res.success) {
        setSearchResults(res.results || []);
      }
    } catch (err) {
      console.warn('[WeatherStyle] City search error:', err);
    } finally {
      setSearchingCities(false);
    }
  };

  const handleSelectCity = async (city: GeocodingCity) => {
    setSearchModalVisible(false);
    setSearchQuery('');
    setSearchResults([]);

    await loadWeatherData(
      { latitude: city.latitude, longitude: city.longitude },
      city.name,
      city.country
    );
  };

  // Save recommended outfit to Wardrobe Saved Looks
  const handleSaveOutfit = async (outfit: GeneratedOutfit, index: number) => {
    const key = `${outfit.name}-${index}`;
    try {
      setSavingOutfitId(key);
      const clothingItems = outfit.items.map((it: GeneratedOutfitItem) => ({
        clothingItemId: it.clothingItemId,
        role: it.role,
      }));

      const res = await apiSaveOutfit({
        name: outfit.name,
        description: outfit.description,
        style: outfit.style,
        occasion: outfit.occasion || activeOccasion,
        mood: outfit.mood,
        clothingItems,
        stylingTips: outfit.stylingTips,
        colorHarmony: outfit.colorHarmony,
        matchScore: outfit.matchScore,
      });

      if (res.success) {
        setSavedOutfitIds((prev) => new Set(prev).add(key));
        Alert.alert('Look Saved', 'Ensemble saved to your Curated Capsule.');
      }
    } catch (err: any) {
      Alert.alert('Save Failed', err.message || 'Could not save outfit');
    } finally {
      setSavingOutfitId(null);
    }
  };

  // Plan to Calendar: Navigates to Planner with target date
  const handlePlanLook = (dateStr?: string) => {
    router.push('/(tabs)/planner');
  };

  // Format short weekday + date
  const formatForecastDate = (dateStr: string) => {
    const [y, m, d] = dateStr.split('-').map(Number);
    const date = new Date(y, m - 1, d);
    return {
      weekday: date.toLocaleDateString('en-US', { weekday: 'short' }),
      dayNum: date.getDate(),
    };
  };

  return (
    <View style={styles.container}>
      <ScrollView
        contentContainerStyle={[
          styles.scrollContent,
          { paddingTop: insets.top + spacing.sm, paddingBottom: insets.bottom + 40 },
        ]}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            tintColor={colors.accent}
          />
        }
      >
        {/* TOP BAR / NAVIGATION */}
        <View style={styles.topBar}>
          <Pressable
            style={styles.backButton}
            onPress={() => router.back()}
            accessibilityLabel="Back"
          >
            <ArrowLeft size={20} color={colors.primaryText} />
          </Pressable>

          <View style={styles.locationSelectorGroup}>
            <Pressable
              style={styles.locationPill}
              onPress={() => setSearchModalVisible(true)}
            >
              <MapPin size={13} color={colors.accentDark} style={{ marginRight: 4 }} />
              <Text style={styles.locationPillText} numberOfLines={1}>
                {weatherLocation.name}
              </Text>
            </Pressable>

            <Pressable
              style={styles.iconCircleBtn}
              onPress={handleRefresh}
              accessibilityLabel="Refresh weather"
            >
              <RotateCw size={15} color={colors.primaryText} />
            </Pressable>
          </View>
        </View>

        {/* HEADER SECTION */}
        <View style={styles.header}>
          <Text style={styles.headerKicker}>METEOROLOGICAL STYLING</Text>
          <Text style={styles.headerTitle}>Weather & Style</Text>
          <Text style={styles.headerDescription}>
            Intelligent fashion recommendations calibrated to live weather conditions and your authentic wardrobe.
          </Text>
        </View>

        {/* LOADING INDICATOR */}
        {loading && !refreshing && (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color={colors.accent} />
            <Text style={styles.loadingText}>Fetching meteorological observations...</Text>
          </View>
        )}

        {/* HERO WEATHER CARD */}
        {!loading && currentWeather && (
          <Animated.View entering={FadeIn.duration(400)} style={styles.heroCard}>
            {/* Top row: Condition badge & Time */}
            <View style={styles.heroTopRow}>
              <View style={styles.conditionBadge}>
                <WeatherIcon
                  icon={currentWeather.icon}
                  size={16}
                  color={colors.accentDark}
                />
                <Text style={styles.conditionBadgeText}>
                  {currentWeather.condition.toUpperCase()}
                </Text>
              </View>

              <Text style={styles.feelsLikeText}>
                Feels like {currentWeather.feelsLike}°C
              </Text>
            </View>

            {/* Main Temperature Display */}
            <View style={styles.tempRow}>
              <Text style={styles.heroTemperature}>
                {currentWeather.temperature}°
              </Text>
              <View style={styles.tempRangeCol}>
                <Text style={styles.tempRangeText}>
                  H: {currentWeather.tempMax}°
                </Text>
                <Text style={styles.tempRangeText}>
                  L: {currentWeather.tempMin}°
                </Text>
              </View>
            </View>

            {/* Location Label */}
            <Text style={styles.heroLocationSub}>
              {weatherLocation.name}, {weatherLocation.country}
            </Text>

            {/* 4-Metric Weather Grid */}
            <View style={styles.metricsGrid}>
              <View style={styles.metricItem}>
                <CloudRain size={16} color={colors.accent} style={{ marginBottom: 4 }} />
                <Text style={styles.metricVal}>
                  {currentWeather.rainProbability}%
                </Text>
                <Text style={styles.metricLabel}>RAIN RISK</Text>
              </View>

              <View style={styles.metricDivider} />

              <View style={styles.metricItem}>
                <Wind size={16} color={colors.accent} style={{ marginBottom: 4 }} />
                <Text style={styles.metricVal}>
                  {currentWeather.windSpeed} km/h
                </Text>
                <Text style={styles.metricLabel}>WIND</Text>
              </View>

              <View style={styles.metricDivider} />

              <View style={styles.metricItem}>
                <Droplets size={16} color={colors.accent} style={{ marginBottom: 4 }} />
                <Text style={styles.metricVal}>
                  {currentWeather.humidity}%
                </Text>
                <Text style={styles.metricLabel}>HUMIDITY</Text>
              </View>

              <View style={styles.metricDivider} />

              <View style={styles.metricItem}>
                <Sun size={16} color={colors.accent} style={{ marginBottom: 4 }} />
                <Text style={styles.metricVal}>
                  {currentWeather.sunset ? currentWeather.sunset.split('T')[1] : '18:00'}
                </Text>
                <Text style={styles.metricLabel}>SUNSET</Text>
              </View>
            </View>
          </Animated.View>
        )}

        {/* EDITORIAL STYLING ADVISORY CARD */}
        {!loading && weatherAdvice ? (
          <Animated.View entering={FadeInDown.delay(100).duration(400)} style={styles.advisoryCard}>
            <View style={styles.advisoryHeader}>
              <Sparkles size={16} color={colors.accent} style={{ marginRight: 6 }} />
              <Text style={styles.advisoryKicker}>TODAY'S CLIMATE DIRECTION</Text>
            </View>
            <Text style={styles.advisoryText}>{weatherAdvice}</Text>
          </Animated.View>
        ) : null}

        {/* 7-DAY WEATHER & STYLE FORECAST OUTLOOK */}
        {!loading && forecast.length > 0 && (
          <View style={styles.forecastSection}>
            <View style={styles.sectionHeaderRow}>
              <Text style={styles.sectionKicker}>7-DAY OUTLOOK</Text>
              <Pressable onPress={() => router.push('/(tabs)/planner')}>
                <Text style={styles.sectionLink}>Open Style Calendar →</Text>
              </Pressable>
            </View>

            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.forecastScroll}
            >
              {forecast.map((fDay, idx) => {
                const dateObj = formatForecastDate(fDay.date);
                const isToday = idx === 0;

                return (
                  <View
                    key={fDay.date}
                    style={[
                      styles.forecastDayCard,
                      isToday && styles.forecastDayCardToday,
                    ]}
                  >
                    <Text
                      style={[
                        styles.forecastDayWeekday,
                        isToday && styles.forecastDayWeekdayToday,
                      ]}
                    >
                      {isToday ? 'TODAY' : dateObj.weekday.toUpperCase()}
                    </Text>
                    <Text style={styles.forecastDayNum}>{dateObj.dayNum}</Text>

                    <View style={styles.forecastIconBox}>
                      <WeatherIcon
                        icon={fDay.icon}
                        size={22}
                        color={isToday ? colors.accentDark : colors.primaryText}
                      />
                    </View>

                    <Text style={styles.forecastTempMax}>{fDay.tempMax}°</Text>
                    <Text style={styles.forecastTempMin}>{fDay.tempMin}°</Text>

                    {fDay.rainProbability >= 30 && (
                      <View style={styles.rainProbBadge}>
                        <CloudRain size={9} color={colors.info} style={{ marginRight: 2 }} />
                        <Text style={styles.rainProbText}>{fDay.rainProbability}%</Text>
                      </View>
                    )}
                  </View>
                );
              })}
            </ScrollView>
          </View>
        )}

        {/* WEATHER-AWARE OUTFIT RECOMMENDATIONS */}
        <View style={styles.recommendationsSection}>
          <View style={styles.sectionHeaderRow}>
            <View>
              <Text style={styles.sectionKicker}>WEATHER-CALIBRATED CAPSULE</Text>
              <Text style={styles.sectionTitle}>Curated Looks for Today</Text>
            </View>
          </View>

          {/* Occasion Filter Tabs */}
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.occasionChipsScroll}
          >
            {OCCASIONS.map((occ) => {
              const isSelected = activeOccasion === occ;
              return (
                <Pressable
                  key={occ}
                  style={[
                    styles.occasionChip,
                    isSelected && styles.occasionChipSelected,
                  ]}
                  onPress={() => {
                    setActiveOccasion(occ);
                    loadWeatherData(undefined, undefined, undefined, false);
                  }}
                >
                  <Text
                    style={[
                      styles.occasionChipText,
                      isSelected && styles.occasionChipTextSelected,
                    ]}
                  >
                    {occ}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>

          {/* Recommended Outfits List */}
          {!loading && recommendedOutfits.length === 0 && (
            <View style={styles.emptyOutfitsCard}>
              <Sparkles size={32} color={colors.accent} style={{ marginBottom: spacing.xs }} />
              <Text style={styles.emptyOutfitsTitle}>No Matching Looks Found</Text>
              <Text style={styles.emptyOutfitsDesc}>
                Add more complementary pieces to your wardrobe to unlock curated looks for this climate.
              </Text>
              <Pressable
                style={styles.emptyOutfitsCTA}
                onPress={() => router.push('/add-clothing')}
              >
                <Plus size={14} color={colors.white} style={{ marginRight: 4 }} />
                <Text style={styles.emptyOutfitsCTAText}>Add Wardrobe Piece</Text>
              </Pressable>
            </View>
          )}

          {!loading &&
            recommendedOutfits.map((outfit, index) => {
              const saveKey = `${outfit.name}-${index}`;
              const isSaved = savedOutfitIds.has(saveKey);
              const isSaving = savingOutfitId === saveKey;

              return (
                <Animated.View
                  key={saveKey}
                  entering={FadeInDown.delay(index * 100).duration(400)}
                  style={styles.outfitCard}
                >
                  {/* Top Bar: Match Score & Occasion */}
                  <View style={styles.outfitCardTop}>
                    <View style={styles.affinityPill}>
                      <Sun size={11} color={colors.accentDark} style={{ marginRight: 4 }} />
                      <Text style={styles.affinityPillText}>
                        {outfit.matchScore}% WEATHER MATCH
                      </Text>
                    </View>

                    <View style={styles.outfitOccasionPill}>
                      <Text style={styles.outfitOccasionText}>
                        {outfit.occasion || activeOccasion}
                      </Text>
                    </View>
                  </View>

                  {/* Outfit Name & Description */}
                  <Text style={styles.outfitName}>{outfit.name}</Text>
                  <Text style={styles.outfitDescription}>{outfit.description}</Text>

                  {/* Garment Thumbnails Row */}
                  <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={styles.outfitGarmentsScroll}
                  >
                    {outfit.items.map((itemRef: GeneratedOutfitItem, gIdx: number) => {
                      const garment = itemRef.item;
                      return (
                        <View key={`${garment._id}-${gIdx}`} style={styles.garmentCard}>
                          <Image
                            source={{ uri: garment.imageUrl }}
                            style={styles.garmentImage}
                            resizeMode="cover"
                          />
                          <View style={styles.garmentRoleBadge}>
                            <Text style={styles.garmentRoleText}>
                              {itemRef.role.toUpperCase()}
                            </Text>
                          </View>
                          <Text style={styles.garmentName} numberOfLines={1}>
                            {garment.name}
                          </Text>
                        </View>
                      );
                    })}
                  </ScrollView>

                  {/* Styling Tips */}
                  {outfit.stylingTips && outfit.stylingTips.length > 0 && (
                    <View style={styles.tipsBox}>
                      <Text style={styles.tipsText}>
                        "{outfit.stylingTips[0]}"
                      </Text>
                    </View>
                  )}

                  {/* Action Buttons Row */}
                  <View style={styles.outfitActionsRow}>
                    <Pressable
                      style={[
                        styles.saveLookButton,
                        isSaved && styles.saveLookButtonDone,
                        isSaving && { opacity: 0.6 },
                      ]}
                      onPress={() => handleSaveOutfit(outfit, index)}
                      disabled={isSaved || isSaving}
                    >
                      {isSaved ? (
                        <>
                          <Check size={14} color={colors.success} style={{ marginRight: 5 }} />
                          <Text style={styles.saveLookButtonTextDone}>Saved in Capsule</Text>
                        </>
                      ) : isSaving ? (
                        <ActivityIndicator size="small" color={colors.primaryText} />
                      ) : (
                        <>
                          <Bookmark size={14} color={colors.primaryText} style={{ marginRight: 5 }} />
                          <Text style={styles.saveLookButtonText}>Save Look</Text>
                        </>
                      )}
                    </Pressable>

                    <Pressable
                      style={styles.planLookButton}
                      onPress={() => handlePlanLook()}
                    >
                      <Calendar size={14} color={colors.white} style={{ marginRight: 5 }} />
                      <Text style={styles.planLookButtonText}>Schedule in Diary</Text>
                    </Pressable>
                  </View>
                </Animated.View>
              );
            })}
        </View>
      </ScrollView>

      {/* ========================================================================= */}
      {/* CITY SEARCH MODAL */}
      {/* ========================================================================= */}
      <Modal
        visible={searchModalVisible}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setSearchModalVisible(false)}
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <Pressable
              style={styles.modalCloseButton}
              onPress={() => setSearchModalVisible(false)}
            >
              <X size={20} color={colors.primaryText} />
            </Pressable>
            <Text style={styles.modalTitle}>Select Location</Text>
            <View style={{ width: 28 }} />
          </View>

          <View style={styles.modalContent}>
            {/* GPS Location Shortcut */}
            <Pressable
              style={[
                styles.gpsLocationButton,
                locatingGPS && { opacity: 0.6 },
              ]}
              onPress={handleUseCurrentLocation}
              disabled={locatingGPS}
            >
              {locatingGPS ? (
                <ActivityIndicator size="small" color={colors.accentDark} style={{ marginRight: 8 }} />
              ) : (
                <MapPin size={16} color={colors.accentDark} style={{ marginRight: 8 }} />
              )}
              <Text style={styles.gpsLocationButtonText}>
                {locatingGPS ? 'Detecting coordinates...' : 'Use Current GPS Location'}
              </Text>
            </Pressable>

            {/* City Search Bar */}
            <View style={styles.searchBar}>
              <Search size={18} color={colors.secondaryText} style={{ marginRight: 8 }} />
              <TextInput
                style={styles.searchInput}
                value={searchQuery}
                onChangeText={handleSearchCities}
                placeholder="Search city (e.g. Paris, Tokyo, London, Milan)..."
                placeholderTextColor={colors.secondaryText}
                autoFocus
                autoCorrect={false}
              />
              {searchQuery.length > 0 && (
                <Pressable onPress={() => handleSearchCities('')}>
                  <X size={16} color={colors.secondaryText} />
                </Pressable>
              )}
            </View>

            {/* Loading Indicator */}
            {searchingCities && (
              <View style={styles.searchLoadingBox}>
                <ActivityIndicator size="small" color={colors.accent} />
                <Text style={styles.searchLoadingText}>Searching global fashion capitals...</Text>
              </View>
            )}

            {/* Results List */}
            <ScrollView
              style={styles.resultsScroll}
              showsVerticalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
            >
              {searchResults.map((city) => (
                <Pressable
                  key={`${city.id}-${city.name}`}
                  style={styles.cityResultItem}
                  onPress={() => handleSelectCity(city)}
                >
                  <MapPin size={16} color={colors.accent} style={{ marginRight: 10 }} />
                  <View style={{ flex: 1 }}>
                    <Text style={styles.cityNameText}>{city.name}</Text>
                    <Text style={styles.cityCountryText}>
                      {[city.admin1, city.country].filter(Boolean).join(', ')}
                    </Text>
                  </View>
                  <ChevronRight size={16} color={colors.secondaryText} />
                </Pressable>
              ))}

              {!searchingCities && searchQuery.length >= 2 && searchResults.length === 0 && (
                <View style={styles.searchEmptyBox}>
                  <Text style={styles.searchEmptyTitle}>No Cities Found</Text>
                  <Text style={styles.searchEmptySub}>
                    Try searching for another city name.
                  </Text>
                </View>
              )}
            </ScrollView>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scrollContent: {
    paddingHorizontal: spacing.lg,
  },

  /* Top Navigation Bar */
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.sm,
  },
  backButton: {
    width: 38,
    height: 38,
    borderRadius: borderRadius.full,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  locationSelectorGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  locationPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.white,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: borderRadius.full,
    borderWidth: 1,
    borderColor: colors.border,
    maxWidth: 180,
  },
  locationPillText: {
    fontFamily: fonts.sans.bold,
    fontSize: fontSizes.caption,
    color: colors.primaryText,
  },
  iconCircleBtn: {
    width: 34,
    height: 34,
    borderRadius: borderRadius.full,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },

  /* Header */
  header: {
    marginTop: spacing.xs,
    marginBottom: spacing.md,
  },
  headerKicker: {
    fontFamily: fonts.sans.bold,
    fontSize: fontSizes.overline,
    color: colors.accentDark,
    letterSpacing: letterSpacing.editorial,
    marginBottom: 2,
  },
  headerTitle: {
    fontFamily: fonts.serif.bold,
    fontSize: fontSizes.h1,
    color: colors.primaryText,
    letterSpacing: letterSpacing.tight,
    marginBottom: 4,
  },
  headerDescription: {
    fontFamily: fonts.sans.regular,
    fontSize: fontSizes.bodySmall,
    color: colors.secondaryText,
    lineHeight: 18,
  },

  /* Hero Weather Card */
  heroCard: {
    backgroundColor: colors.white,
    borderRadius: borderRadius.card,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: spacing.md,
    ...shadows.card,
  },
  heroTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.sm,
  },
  conditionBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.secondaryBackground,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: borderRadius.full,
    gap: 5,
  },
  conditionBadgeText: {
    fontFamily: fonts.sans.bold,
    fontSize: 9,
    color: colors.accentDark,
    letterSpacing: letterSpacing.wide,
  },
  feelsLikeText: {
    fontFamily: fonts.sans.regular,
    fontSize: fontSizes.caption,
    color: colors.secondaryText,
  },
  tempRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 2,
  },
  heroTemperature: {
    fontFamily: fonts.serif.bold,
    fontSize: 72,
    color: colors.primaryText,
    lineHeight: 80,
  },
  tempRangeCol: {
    marginLeft: spacing.sm,
    marginTop: 12,
  },
  tempRangeText: {
    fontFamily: fonts.sans.bold,
    fontSize: fontSizes.caption,
    color: colors.secondaryText,
    lineHeight: 18,
  },
  heroLocationSub: {
    fontFamily: fonts.sans.medium,
    fontSize: fontSizes.bodySmall,
    color: colors.secondaryText,
    marginBottom: spacing.lg,
  },
  metricsGrid: {
    flexDirection: 'row',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: colors.borderSubtle,
    paddingTop: spacing.md,
  },
  metricItem: {
    flex: 1,
    alignItems: 'center',
  },
  metricVal: {
    fontFamily: fonts.sans.bold,
    fontSize: fontSizes.caption,
    color: colors.primaryText,
    marginBottom: 2,
  },
  metricLabel: {
    fontFamily: fonts.sans.bold,
    fontSize: 8,
    color: colors.secondaryText,
    letterSpacing: letterSpacing.wide,
  },
  metricDivider: {
    width: 1,
    height: 32,
    backgroundColor: colors.borderSubtle,
  },

  /* Climate Advisory Card */
  advisoryCard: {
    backgroundColor: colors.backgroundDeep || '#EDE5D8',
    borderRadius: borderRadius.card,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    marginBottom: spacing.lg,
  },
  advisoryHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  advisoryKicker: {
    fontFamily: fonts.sans.bold,
    fontSize: 9,
    color: colors.accentDark,
    letterSpacing: letterSpacing.editorial,
  },
  advisoryText: {
    fontFamily: fonts.sans.regular,
    fontSize: fontSizes.bodySmall,
    color: colors.primaryText,
    lineHeight: 20,
  },

  /* 7-Day Forecast Section */
  forecastSection: {
    marginBottom: spacing.xl,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.sm,
  },
  sectionKicker: {
    fontFamily: fonts.sans.bold,
    fontSize: fontSizes.overline,
    color: colors.accentDark,
    letterSpacing: letterSpacing.editorial,
  },
  sectionTitle: {
    fontFamily: fonts.serif.bold,
    fontSize: fontSizes.h3,
    color: colors.primaryText,
    marginTop: 2,
  },
  sectionLink: {
    fontFamily: fonts.sans.bold,
    fontSize: fontSizes.caption,
    color: colors.accentDark,
  },
  forecastScroll: {
    gap: spacing.xs,
    paddingVertical: 4,
  },
  forecastDayCard: {
    width: 72,
    backgroundColor: colors.white,
    borderRadius: borderRadius.card,
    paddingVertical: 10,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
  },
  forecastDayCardToday: {
    borderColor: colors.accent,
    backgroundColor: colors.accentSubtle,
    borderWidth: 1.5,
  },
  forecastDayWeekday: {
    fontFamily: fonts.sans.bold,
    fontSize: 9,
    color: colors.secondaryText,
    letterSpacing: letterSpacing.wide,
  },
  forecastDayWeekdayToday: {
    color: colors.accentDark,
  },
  forecastDayNum: {
    fontFamily: fonts.serif.bold,
    fontSize: fontSizes.bodySmall,
    color: colors.primaryText,
    marginTop: 2,
  },
  forecastIconBox: {
    marginVertical: 6,
  },
  forecastTempMax: {
    fontFamily: fonts.sans.bold,
    fontSize: fontSizes.caption,
    color: colors.primaryText,
  },
  forecastTempMin: {
    fontFamily: fonts.sans.regular,
    fontSize: 10,
    color: colors.secondaryText,
  },
  rainProbBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
  },
  rainProbText: {
    fontFamily: fonts.sans.bold,
    fontSize: 8,
    color: colors.info,
  },

  /* Recommendations Section */
  recommendationsSection: {
    marginBottom: spacing.xxl,
  },
  occasionChipsScroll: {
    gap: spacing.xs,
    paddingVertical: spacing.xs,
    marginBottom: spacing.md,
  },
  occasionChip: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: borderRadius.full,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
  },
  occasionChipSelected: {
    backgroundColor: colors.primaryText,
    borderColor: colors.primaryText,
  },
  occasionChipText: {
    fontFamily: fonts.sans.medium,
    fontSize: fontSizes.caption,
    color: colors.secondaryText,
  },
  occasionChipTextSelected: {
    color: colors.white,
    fontFamily: fonts.sans.bold,
  },

  /* Outfit Card */
  outfitCard: {
    backgroundColor: colors.white,
    borderRadius: borderRadius.card,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: spacing.md,
    ...shadows.card,
  },
  outfitCardTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.xs,
  },
  affinityPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.secondaryBackground,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: borderRadius.sm,
  },
  affinityPillText: {
    fontFamily: fonts.sans.bold,
    fontSize: 9,
    color: colors.accentDark,
    letterSpacing: letterSpacing.wide,
  },
  outfitOccasionPill: {
    backgroundColor: colors.background,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: borderRadius.full,
  },
  outfitOccasionText: {
    fontFamily: fonts.sans.medium,
    fontSize: 9,
    color: colors.secondaryText,
  },
  outfitName: {
    fontFamily: fonts.serif.bold,
    fontSize: fontSizes.h3,
    color: colors.primaryText,
    marginTop: 2,
    marginBottom: 4,
  },
  outfitDescription: {
    fontFamily: fonts.sans.regular,
    fontSize: fontSizes.bodySmall,
    color: colors.secondaryText,
    lineHeight: 18,
    marginBottom: spacing.sm,
  },
  outfitGarmentsScroll: {
    gap: spacing.sm,
    paddingVertical: 4,
    marginBottom: spacing.sm,
  },
  garmentCard: {
    width: 80,
    alignItems: 'center',
  },
  garmentImage: {
    width: 72,
    height: 72,
    borderRadius: borderRadius.md,
    backgroundColor: colors.secondaryBackground,
    marginBottom: 4,
  },
  garmentRoleBadge: {
    backgroundColor: colors.secondaryBackground,
    paddingHorizontal: 5,
    paddingVertical: 1,
    borderRadius: 3,
    marginBottom: 2,
  },
  garmentRoleText: {
    fontFamily: fonts.sans.bold,
    fontSize: 8,
    color: colors.accentDark,
    letterSpacing: letterSpacing.wide,
  },
  garmentName: {
    fontFamily: fonts.sans.regular,
    fontSize: 10,
    color: colors.secondaryText,
    textAlign: 'center',
  },
  tipsBox: {
    backgroundColor: colors.background,
    padding: spacing.sm,
    borderRadius: borderRadius.sm,
    marginBottom: spacing.md,
  },
  tipsText: {
    fontFamily: fonts.sans.italic,
    fontSize: fontSizes.caption,
    color: colors.secondaryText,
    lineHeight: 16,
  },
  outfitActionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: colors.borderSubtle,
    paddingTop: spacing.sm,
  },
  saveLookButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
    paddingVertical: 9,
    borderRadius: borderRadius.md,
  },
  saveLookButtonDone: {
    backgroundColor: colors.successSubtle,
    borderColor: colors.successSubtle,
  },
  saveLookButtonText: {
    fontFamily: fonts.sans.medium,
    fontSize: fontSizes.bodySmall,
    color: colors.primaryText,
  },
  saveLookButtonTextDone: {
    fontFamily: fonts.sans.bold,
    fontSize: fontSizes.bodySmall,
    color: colors.success,
  },
  planLookButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primaryText,
    paddingVertical: 9,
    borderRadius: borderRadius.md,
  },
  planLookButtonText: {
    fontFamily: fonts.sans.bold,
    fontSize: fontSizes.bodySmall,
    color: colors.white,
    letterSpacing: letterSpacing.wide,
  },

  /* Empty Outfits Card */
  emptyOutfitsCard: {
    backgroundColor: colors.white,
    borderRadius: borderRadius.card,
    padding: spacing.xl,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
    borderStyle: 'dashed',
  },
  emptyOutfitsTitle: {
    fontFamily: fonts.serif.bold,
    fontSize: fontSizes.h4,
    color: colors.primaryText,
    marginBottom: 4,
  },
  emptyOutfitsDesc: {
    fontFamily: fonts.sans.regular,
    fontSize: fontSizes.bodySmall,
    color: colors.secondaryText,
    textAlign: 'center',
    lineHeight: 18,
    marginBottom: spacing.md,
  },
  emptyOutfitsCTA: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.primaryText,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: borderRadius.full,
  },
  emptyOutfitsCTAText: {
    fontFamily: fonts.sans.medium,
    fontSize: fontSizes.caption,
    color: colors.white,
  },

  /* Loading State */
  loadingContainer: {
    paddingVertical: spacing.xxl,
    alignItems: 'center',
  },
  loadingText: {
    fontFamily: fonts.sans.regular,
    fontSize: fontSizes.caption,
    color: colors.secondaryText,
    marginTop: spacing.sm,
  },

  /* Modal Styles */
  modalContainer: {
    flex: 1,
    backgroundColor: colors.background,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingTop: Platform.OS === 'ios' ? 16 : 20,
    paddingBottom: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    backgroundColor: colors.white,
  },
  modalCloseButton: {
    padding: 6,
  },
  modalTitle: {
    fontFamily: fonts.serif.bold,
    fontSize: fontSizes.h4,
    color: colors.primaryText,
  },
  modalContent: {
    flex: 1,
    padding: spacing.lg,
  },
  gpsLocationButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.accent,
    paddingVertical: 12,
    borderRadius: borderRadius.md,
    marginBottom: spacing.md,
  },
  gpsLocationButtonText: {
    fontFamily: fonts.sans.bold,
    fontSize: fontSizes.bodySmall,
    color: colors.accentDark,
    letterSpacing: letterSpacing.wide,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: borderRadius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: 10,
    marginBottom: spacing.md,
  },
  searchInput: {
    flex: 1,
    fontFamily: fonts.sans.regular,
    fontSize: fontSizes.bodySmall,
    color: colors.primaryText,
  },
  searchLoadingBox: {
    paddingVertical: spacing.md,
    alignItems: 'center',
  },
  searchLoadingText: {
    fontFamily: fonts.sans.regular,
    fontSize: fontSizes.caption,
    color: colors.secondaryText,
    marginTop: 4,
  },
  resultsScroll: {
    flex: 1,
  },
  cityResultItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.white,
    padding: spacing.md,
    borderRadius: borderRadius.md,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
    marginBottom: spacing.xs,
  },
  cityNameText: {
    fontFamily: fonts.sans.bold,
    fontSize: fontSizes.bodySmall,
    color: colors.primaryText,
  },
  cityCountryText: {
    fontFamily: fonts.sans.regular,
    fontSize: fontSizes.caption,
    color: colors.secondaryText,
    marginTop: 1,
  },
  searchEmptyBox: {
    paddingVertical: spacing.xl,
    alignItems: 'center',
  },
  searchEmptyTitle: {
    fontFamily: fonts.serif.bold,
    fontSize: fontSizes.bodyLarge,
    color: colors.primaryText,
    marginBottom: 4,
  },
  searchEmptySub: {
    fontFamily: fonts.sans.regular,
    fontSize: fontSizes.caption,
    color: colors.secondaryText,
  },
});
