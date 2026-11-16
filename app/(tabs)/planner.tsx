import React, { useCallback, useEffect, useMemo, useState } from 'react';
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
  Switch,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useRouter, useFocusEffect } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  AlertTriangle,
  Award,
  Bell,
  Calendar as CalendarIcon,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  FileText,
  Plus,
  RotateCcw,
  Sparkles,
  Sun,
  Tag,
  Trash2,
  X,
} from 'lucide-react-native';
import Animated, { FadeIn, FadeInDown } from 'react-native-reanimated';

import {
  apiCreateSchedule,
  apiDeleteSchedule,
  apiGetSchedules,
  apiGetWearHistory,
  apiUpdateScheduleStatus,
} from '../../src/services/plannerService';
import { apiGetSavedOutfits } from '../../src/services/outfitService';
import { apiGetForecast } from '../../src/services/weatherService';
import {
  scheduleOutfitReminder,
  cancelOutfitReminder,
} from '../../src/services/notificationService';
import {
  OutfitSchedule,
  ScheduleStatus,
  WearHistoryItem,
  FrequentlyWornOutfit,
} from '../../src/types/planner';
import { ForecastDay } from '../../src/types/weather';
import { Outfit } from '../../src/types/outfit';
import { ClothingItem } from '../../src/types/wardrobe';
import {
  borderRadius,
  colors,
  fonts,
  fontSizes,
  letterSpacing,
  shadows,
  spacing,
} from '../../src/theme';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

const WEEKDAY_NAMES = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const MONTH_NAMES = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

const OCCASIONS = [
  'Everyday',
  'Office',
  'Party',
  'Date',
  'College',
  'Travel',
  'Formal Event',
  'Wedding',
];

const HISTORY_FILTER_CHIPS = ['All', ...OCCASIONS];

type ViewMode = 'month' | 'week' | 'history';

// Helper to convert Date to YYYY-MM-DD string
function toDateKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

// Helper to format ISO or YYYY-MM-DD into human-readable date
function formatDisplayDate(dateKey: string): string {
  const [y, m, d] = dateKey.split('-').map(Number);
  const date = new Date(y, m - 1, d);
  return date.toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

function formatShortDate(dateKey: string): string {
  const [y, m, d] = dateKey.split('-').map(Number);
  const date = new Date(y, m - 1, d);
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  });
}

// Get Monday of the given date's week
function getWeekMonday(date: Date): Date {
  const d = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const day = d.getDay();
  const diff = d.getDate() - day + (day === 0 ? -6 : 1);
  return new Date(d.setDate(diff));
}

export default function PlannerScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  // Navigation & View Mode
  const [viewMode, setViewMode] = useState<ViewMode>('month');

  // Calendar State
  const today = useMemo(() => new Date(), []);
  const todayKey = useMemo(() => toDateKey(today), [today]);
  const [currentMonthDate, setCurrentMonthDate] = useState<Date>(
    new Date(today.getFullYear(), today.getMonth(), 1)
  );
  const [selectedDateKey, setSelectedDateKey] = useState<string>(todayKey);
  const [currentWeekMonday, setCurrentWeekMonday] = useState<Date>(
    getWeekMonday(today)
  );

  // Data State
  const [schedules, setSchedules] = useState<OutfitSchedule[]>([]);
  const [loadingSchedules, setLoadingSchedules] = useState<boolean>(true);
  const [refreshing, setRefreshing] = useState<boolean>(false);
  const [forecastMap, setForecastMap] = useState<Map<string, ForecastDay>>(new Map());

  // Wear History State
  const [historyOccasion, setHistoryOccasion] = useState<string>('All');
  const [historyItems, setHistoryItems] = useState<WearHistoryItem[]>([]);
  const [frequentlyWorn, setFrequentlyWorn] = useState<FrequentlyWornOutfit[]>([]);
  const [totalWornCount, setTotalWornCount] = useState<number>(0);
  const [loadingHistory, setLoadingHistory] = useState<boolean>(false);

  // Schedule Modal State
  const [modalVisible, setModalVisible] = useState<boolean>(false);
  const [modalDateKey, setModalDateKey] = useState<string>(todayKey);
  const [savedOutfits, setSavedOutfits] = useState<Outfit[]>([]);
  const [loadingSavedOutfits, setLoadingSavedOutfits] = useState<boolean>(false);
  const [selectedOutfitId, setSelectedOutfitId] = useState<string | null>(null);
  const [selectedOccasion, setSelectedOccasion] = useState<string>('Everyday');
  const [eventName, setEventName] = useState<string>('');
  const [stylingNotes, setStylingNotes] = useState<string>('');
  const [reminderEnabled, setReminderEnabled] = useState<boolean>(false);
  const [submittingSchedule, setSubmittingSchedule] = useState<boolean>(false);

  // Action Loading state (for Wear / Skip buttons)
  const [actionLoadingId, setActionLoadingId] = useState<string | null>(null);

  // Map schedules by date string (YYYY-MM-DD)
  const schedulesByDate = useMemo(() => {
    const map = new Map<string, OutfitSchedule[]>();
    schedules.forEach((item) => {
      const datePart = item.scheduledDate.split('T')[0];
      const list = map.get(datePart) || [];
      list.push(item);
      map.set(datePart, list);
    });
    return map;
  }, [schedules]);

  // Load schedules for current month / period
  const loadSchedules = useCallback(async (isRefresh = false) => {
    try {
      if (!isRefresh) setLoadingSchedules(true);
      const res = await apiGetSchedules();
      if (res.success) {
        setSchedules(res.schedules);
      }

      // Fetch 7-day live weather forecast for planner calendar
      try {
        const fRes = await apiGetForecast();
        if (fRes.success && fRes.forecast) {
          const map = new Map<string, ForecastDay>();
          fRes.forecast.forEach((f) => map.set(f.date, f));
          setForecastMap(map);
        }
      } catch (fErr) {
        console.warn('[Planner] Weather forecast retrieval error:', fErr);
      }
    } catch (err) {
      console.warn('[Planner] Error loading schedules:', err);
    } finally {
      setLoadingSchedules(false);
      setRefreshing(false);
    }
  }, []);

  // Load wear history
  const loadHistory = useCallback(async (occasion: string = historyOccasion) => {
    try {
      setLoadingHistory(true);
      const res = await apiGetWearHistory({
        occasion: occasion !== 'All' ? occasion : undefined,
      });
      if (res.success) {
        setHistoryItems(res.history);
        setFrequentlyWorn(res.frequentlyWorn);
        setTotalWornCount(res.totalWornCount);
      }
    } catch (err) {
      console.warn('[Planner] Error loading history:', err);
    } finally {
      setLoadingHistory(false);
    }
  }, [historyOccasion]);

  // Focus effect to reload active view data
  useFocusEffect(
    useCallback(() => {
      loadSchedules(false);
      if (viewMode === 'history') {
        loadHistory(historyOccasion);
      }
    }, [loadSchedules, loadHistory, viewMode, historyOccasion])
  );

  const handleRefresh = () => {
    setRefreshing(true);
    if (viewMode === 'history') {
      loadHistory(historyOccasion);
      setRefreshing(false);
    } else {
      loadSchedules(true);
    }
  };

  // Month navigation
  const handlePrevMonth = () => {
    setCurrentMonthDate(
      (prev) => new Date(prev.getFullYear(), prev.getMonth() - 1, 1)
    );
  };

  const handleNextMonth = () => {
    setCurrentMonthDate(
      (prev) => new Date(prev.getFullYear(), prev.getMonth() + 1, 1)
    );
  };

  const handleGoToToday = () => {
    const now = new Date();
    setCurrentMonthDate(new Date(now.getFullYear(), now.getMonth(), 1));
    setSelectedDateKey(todayKey);
    setCurrentWeekMonday(getWeekMonday(now));
  };

  // Week navigation
  const handlePrevWeek = () => {
    setCurrentWeekMonday((prev) => {
      const next = new Date(prev);
      next.setDate(next.getDate() - 7);
      return next;
    });
  };

  const handleNextWeek = () => {
    setCurrentWeekMonday((prev) => {
      const next = new Date(prev);
      next.setDate(next.getDate() + 7);
      return next;
    });
  };

  // Mark outfit as worn
  const handleMarkWorn = async (scheduleId: string) => {
    try {
      setActionLoadingId(scheduleId);
      const res = await apiUpdateScheduleStatus(scheduleId, 'worn');
      if (res.success) {
        // Update local state immediately
        setSchedules((prev) =>
          prev.map((s) => (s._id === scheduleId ? res.schedule : s))
        );
        Alert.alert(
          'Ensemble Worn',
          'Logged to your wear diary. Wardrobe pieces wear counts have been updated.'
        );
      }
    } catch (err: any) {
      Alert.alert('Update Failed', err.message || 'Could not update status');
    } finally {
      setActionLoadingId(null);
    }
  };

  // Skip scheduled outfit
  const handleSkipOutfit = async (scheduleId: string) => {
    try {
      setActionLoadingId(scheduleId);
      const res = await apiUpdateScheduleStatus(scheduleId, 'skipped');
      if (res.success) {
        setSchedules((prev) =>
          prev.map((s) => (s._id === scheduleId ? res.schedule : s))
        );
      }
    } catch (err: any) {
      Alert.alert('Update Failed', err.message || 'Could not skip outfit');
    } finally {
      setActionLoadingId(null);
    }
  };

  // Re-plan scheduled outfit (back to planned)
  const handleRePlanOutfit = async (scheduleId: string) => {
    try {
      setActionLoadingId(scheduleId);
      const res = await apiUpdateScheduleStatus(scheduleId, 'planned');
      if (res.success) {
        setSchedules((prev) =>
          prev.map((s) => (s._id === scheduleId ? res.schedule : s))
        );
      }
    } catch (err: any) {
      Alert.alert('Update Failed', err.message || 'Could not reset outfit');
    } finally {
      setActionLoadingId(null);
    }
  };

  // Delete scheduled outfit
  const handleDeleteSchedule = (scheduleId: string) => {
    Alert.alert(
      'Remove from Calendar',
      'Are you sure you want to remove this scheduled look from your agenda?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Remove',
          style: 'destructive',
          onPress: async () => {
            try {
              setActionLoadingId(scheduleId);
              const res = await apiDeleteSchedule(scheduleId);
              if (res.success) {
                setSchedules((prev) => prev.filter((s) => s._id !== scheduleId));
              }
            } catch (err: any) {
              Alert.alert('Error', err.message || 'Could not delete schedule');
            } finally {
              setActionLoadingId(null);
            }
          },
        },
      ]
    );
  };

  // Open Add Outfit Modal
  const openScheduleModal = async (dateKey: string = selectedDateKey) => {
    setModalDateKey(dateKey);
    setSelectedOutfitId(null);
    setEventName('');
    setStylingNotes('');
    setReminderEnabled(false);
    setSelectedOccasion('Everyday');
    setModalVisible(true);

    try {
      setLoadingSavedOutfits(true);
      const res = await apiGetSavedOutfits();
      if (res.success) {
        setSavedOutfits(res.outfits);
        if (res.outfits.length > 0) {
          setSelectedOutfitId(res.outfits[0]._id);
          if (res.outfits[0].occasion) {
            setSelectedOccasion(res.outfits[0].occasion);
          }
        }
      }
    } catch (err) {
      console.warn('[Planner] Failed to load saved outfits for modal:', err);
    } finally {
      setLoadingSavedOutfits(false);
    }
  };

  // Submit Schedule
  const handleSaveSchedule = async () => {
    if (!selectedOutfitId) {
      Alert.alert('Selection Required', 'Please select an outfit to schedule.');
      return;
    }

    try {
      setSubmittingSchedule(true);
      const res = await apiCreateSchedule({
        outfitId: selectedOutfitId,
        scheduledDate: modalDateKey,
        occasion: selectedOccasion,
        eventName: eventName.trim() || undefined,
        notes: stylingNotes.trim() || undefined,
        reminderEnabled,
        reminderTime: reminderEnabled ? '08:00 AM' : undefined,
      });

      if (res.success) {
        // If reminder enabled, schedule local notification
        if (reminderEnabled) {
          const [y, m, d] = modalDateKey.split('-').map(Number);
          const reminderTrigger = new Date(y, m - 1, d, 8, 0, 0); // 8:00 AM on scheduled day
          await scheduleOutfitReminder({
            title: 'Your Planned Outfit Today',
            body: eventName
              ? `Ready for ${eventName}? Tap to view your curated look.`
              : `Your ${selectedOccasion} ensemble is ready for today.`,
            triggerDate: reminderTrigger,
          });
        }

        // Add newly scheduled item
        setSchedules((prev) => [res.schedule, ...prev]);
        setModalVisible(false);
        Alert.alert(
          'Ensemble Scheduled',
          `Your outfit has been added to your calendar for ${formatDisplayDate(
            modalDateKey
          )}.`
        );
      }
    } catch (err: any) {
      if (err.message && err.message.includes('already scheduled')) {
        Alert.alert(
          'Duplicate Entry',
          'This outfit is already scheduled for this date. You can edit or remove the existing schedule.'
        );
      } else {
        Alert.alert(
          'Scheduling Failed',
          err.message || 'Could not schedule outfit.'
        );
      }
    } finally {
      setSubmittingSchedule(false);
    }
  };

  // Render Month Calendar Grid
  const calendarCells = useMemo(() => {
    const year = currentMonthDate.getFullYear();
    const month = currentMonthDate.getMonth();

    const firstDayOfMonth = new Date(year, month, 1);
    // Monday as first day: Mon = 0, Sun = 6
    const startDayIndex = (firstDayOfMonth.getDay() + 6) % 7;
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const daysInPrevMonth = new Date(year, month, 0).getDate();

    const cells: {
      key: string;
      dayNumber: number;
      isCurrentMonth: boolean;
      isToday: boolean;
      isSelected: boolean;
      statusTypes: Set<ScheduleStatus>;
      count: number;
    }[] = [];

    // Previous month filler days
    for (let i = startDayIndex - 1; i >= 0; i--) {
      const dayNum = daysInPrevMonth - i;
      const prevDate = new Date(year, month - 1, dayNum);
      const key = toDateKey(prevDate);
      const daySchedules = schedulesByDate.get(key) || [];
      const statusTypes = new Set(daySchedules.map((s) => s.status));

      cells.push({
        key,
        dayNumber: dayNum,
        isCurrentMonth: false,
        isToday: key === todayKey,
        isSelected: key === selectedDateKey,
        statusTypes,
        count: daySchedules.length,
      });
    }

    // Current month days
    for (let d = 1; d <= daysInMonth; d++) {
      const date = new Date(year, month, d);
      const key = toDateKey(date);
      const daySchedules = schedulesByDate.get(key) || [];
      const statusTypes = new Set(daySchedules.map((s) => s.status));

      cells.push({
        key,
        dayNumber: d,
        isCurrentMonth: true,
        isToday: key === todayKey,
        isSelected: key === selectedDateKey,
        statusTypes,
        count: daySchedules.length,
      });
    }

    // Next month filler days to complete rows (multiples of 7)
    const remaining = 7 - (cells.length % 7);
    if (remaining < 7) {
      for (let n = 1; n <= remaining; n++) {
        const nextDate = new Date(year, month + 1, n);
        const key = toDateKey(nextDate);
        const daySchedules = schedulesByDate.get(key) || [];
        const statusTypes = new Set(daySchedules.map((s) => s.status));

        cells.push({
          key,
          dayNumber: n,
          isCurrentMonth: false,
          isToday: key === todayKey,
          isSelected: key === selectedDateKey,
          statusTypes,
          count: daySchedules.length,
        });
      }
    }

    return cells;
  }, [currentMonthDate, schedulesByDate, todayKey, selectedDateKey]);

  // Selected date scheduled looks
  const selectedDateSchedules = useMemo(() => {
    return schedulesByDate.get(selectedDateKey) || [];
  }, [schedulesByDate, selectedDateKey]);

  // Week View Days (7 days from currentWeekMonday)
  const weekDays = useMemo(() => {
    const days: {
      date: Date;
      key: string;
      weekdayName: string;
      dayNumber: number;
      isToday: boolean;
      schedules: OutfitSchedule[];
    }[] = [];

    for (let i = 0; i < 7; i++) {
      const d = new Date(currentWeekMonday);
      d.setDate(d.getDate() + i);
      const key = toDateKey(d);
      days.push({
        date: d,
        key,
        weekdayName: WEEKDAY_NAMES[i],
        dayNumber: d.getDate(),
        isToday: key === todayKey,
        schedules: schedulesByDate.get(key) || [],
      });
    }

    return days;
  }, [currentWeekMonday, schedulesByDate, todayKey]);

  // Helper to extract garments list safely from outfit
  const getOutfitGarments = (outfit: Outfit | string | null | undefined): ClothingItem[] => {
    if (!outfit || typeof outfit === 'string' || !outfit.clothingItems) {
      return [];
    }
    return outfit.clothingItems
      .map((itemRef) => {
        if (typeof itemRef.clothingItemId === 'object' && itemRef.clothingItemId !== null) {
          return itemRef.clothingItemId as ClothingItem;
        }
        return null;
      })
      .filter((g): g is ClothingItem => g !== null);
  };

  // Helper to extract outfit name
  const getOutfitName = (outfit: Outfit | string | null | undefined): string => {
    if (!outfit) return 'Curated Ensemble';
    if (typeof outfit === 'string') return 'Curated Look';
    return outfit.name || 'Curated Ensemble';
  };

  // Helper to check forecast suitability for planned looks
  const checkOutfitWeatherSuitability = (
    outfit: Outfit | string | null | undefined,
    forecastDay?: ForecastDay
  ) => {
    if (!forecastDay || !outfit || typeof outfit === 'string' || !outfit.clothingItems) {
      return null;
    }
    const garments = outfit.clothingItems
      .map((ci) => (typeof ci.clothingItemId === 'object' ? ci.clothingItemId : null))
      .filter(Boolean) as ClothingItem[];

    const hasOuterwear = garments.some((g) => (g.category || '').toLowerCase() === 'outerwear');
    const hasWarmKnit = garments.some((g) => {
      const text = `${g.name || ''} ${g.subcategory || ''}`.toLowerCase();
      return text.includes('sweater') || text.includes('knit') || text.includes('wool') || text.includes('cashmere');
    });
    const hasOpenShoes = garments.some((g) => {
      const text = `${g.name || ''} ${g.subcategory || ''}`.toLowerCase();
      return text.includes('sandal') || text.includes('slide') || text.includes('open');
    });

    if (forecastDay.rainProbability >= 40) {
      if (!hasOuterwear) {
        return {
          type: 'warning',
          text: `Rain forecast (${forecastDay.rainProbability}%) — Consider carrying an umbrella or trench coat.`,
        };
      }
      if (hasOpenShoes) {
        return {
          type: 'warning',
          text: `Rain forecast (${forecastDay.rainProbability}%) — Swap open footwear for closed leather shoes.`,
        };
      }
    }

    if (forecastDay.tempMax < 12 && !hasOuterwear && !hasWarmKnit) {
      return {
        type: 'warning',
        text: `Cold forecast (${forecastDay.tempMax}°C) — We recommend layering with an overcoat.`,
      };
    }

    return {
      type: 'optimal',
      text: `Calibrated for ${forecastDay.tempMax}°C • ${forecastDay.condition}`,
    };
  };

  return (
    <View style={styles.container}>
      <ScrollView
        contentContainerStyle={[
          styles.scrollContent,
          { paddingTop: insets.top + spacing.md, paddingBottom: insets.bottom + 90 },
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
        {/* HEADER SECTION */}
        <View style={styles.header}>
          <Text style={styles.headerKicker}>EDITORIAL AGENDA</Text>
          <Text style={styles.headerTitle}>Your Style Calendar</Text>
          <Text style={styles.headerDescription}>
            Curate what you wear, organize upcoming moments, and build an intentional wardrobe diary.
          </Text>

          {/* Weather & Style Link Banner */}
          <Pressable
            style={styles.plannerWeatherBanner}
            onPress={() => router.push('/weather-style')}
          >
            <View style={styles.plannerWeatherBannerLeft}>
              <Sun size={14} color={colors.accentDark} style={{ marginRight: 6 }} />
              <Text style={styles.plannerWeatherBannerText}>
                Live Weather & Style • Meteorological forecasts & styling
              </Text>
            </View>
            <ChevronRight size={14} color={colors.accentDark} />
          </Pressable>
        </View>

        {/* VIEW MODE SELECTOR (MONTH / WEEK / HISTORY) */}
        <View style={styles.modeTabsWrapper}>
          <View style={styles.modeTabs}>
            <Pressable
              style={[styles.modeTab, viewMode === 'month' && styles.modeTabActive]}
              onPress={() => setViewMode('month')}
            >
              <Text
                style={[
                  styles.modeTabText,
                  viewMode === 'month' && styles.modeTabTextActive,
                ]}
              >
                Month
              </Text>
            </Pressable>
            <Pressable
              style={[styles.modeTab, viewMode === 'week' && styles.modeTabActive]}
              onPress={() => setViewMode('week')}
            >
              <Text
                style={[
                  styles.modeTabText,
                  viewMode === 'week' && styles.modeTabTextActive,
                ]}
              >
                Week
              </Text>
            </Pressable>
            <Pressable
              style={[styles.modeTab, viewMode === 'history' && styles.modeTabActive]}
              onPress={() => {
                setViewMode('history');
                loadHistory(historyOccasion);
              }}
            >
              <Text
                style={[
                  styles.modeTabText,
                  viewMode === 'history' && styles.modeTabTextActive,
                ]}
              >
                Wear Diary
              </Text>
            </Pressable>
          </View>
        </View>

        {/* ========================================================================= */}
        {/* 1. MONTH VIEW */}
        {/* ========================================================================= */}
        {viewMode === 'month' && (
          <Animated.View entering={FadeIn.duration(300)}>
            {/* Month Navigation Row */}
            <View style={styles.calendarNavRow}>
              <View style={styles.navControls}>
                <Pressable
                  style={styles.navIconButton}
                  onPress={handlePrevMonth}
                  accessibilityLabel="Previous month"
                >
                  <ChevronLeft size={20} color={colors.primaryText} />
                </Pressable>
                <Text style={styles.monthTitle}>
                  {MONTH_NAMES[currentMonthDate.getMonth()]}{' '}
                  <Text style={styles.yearTitle}>{currentMonthDate.getFullYear()}</Text>
                </Text>
                <Pressable
                  style={styles.navIconButton}
                  onPress={handleNextMonth}
                  accessibilityLabel="Next month"
                >
                  <ChevronRight size={20} color={colors.primaryText} />
                </Pressable>
              </View>

              <Pressable style={styles.todayButton} onPress={handleGoToToday}>
                <Text style={styles.todayButtonText}>Today</Text>
              </Pressable>
            </View>

            {/* Calendar Container */}
            <View style={styles.calendarCard}>
              {/* Day of Week Header */}
              <View style={styles.weekdayHeaderRow}>
                {WEEKDAY_NAMES.map((dayName, idx) => (
                  <View key={`weekday-${idx}`} style={styles.weekdayCol}>
                    <Text style={styles.weekdayLabel}>{dayName}</Text>
                  </View>
                ))}
              </View>

              {/* Day Grid */}
              <View style={styles.gridContainer}>
                {calendarCells.map((cell) => {
                  const hasWorn = cell.statusTypes.has('worn');
                  const hasPlanned = cell.statusTypes.has('planned');
                  const hasSkipped = cell.statusTypes.has('skipped');

                  return (
                    <Pressable
                      key={cell.key}
                      style={[
                        styles.dayCell,
                        cell.isSelected && styles.dayCellSelected,
                        cell.isToday && !cell.isSelected && styles.dayCellToday,
                      ]}
                      onPress={() => setSelectedDateKey(cell.key)}
                    >
                      <Text
                        style={[
                          styles.dayNumber,
                          !cell.isCurrentMonth && styles.dayNumberMuted,
                          cell.isToday && !cell.isSelected && styles.dayNumberToday,
                          cell.isSelected && styles.dayNumberSelected,
                        ]}
                      >
                        {cell.dayNumber}
                      </Text>

                      {/* Dot indicators */}
                      <View style={styles.indicatorRow}>
                        {hasWorn && (
                          <View
                            style={[
                              styles.indicatorDot,
                              { backgroundColor: colors.success },
                              cell.isSelected && styles.indicatorDotSelected,
                            ]}
                          />
                        )}
                        {hasPlanned && (
                          <View
                            style={[
                              styles.indicatorDot,
                              { backgroundColor: colors.accent },
                              cell.isSelected && styles.indicatorDotSelected,
                            ]}
                          />
                        )}
                        {hasSkipped && !hasWorn && !hasPlanned && (
                          <View
                            style={[
                              styles.indicatorDot,
                              { backgroundColor: colors.secondaryText },
                              cell.isSelected && styles.indicatorDotSelected,
                            ]}
                          />
                        )}
                      </View>
                    </Pressable>
                  );
                })}
              </View>
            </View>

            {/* Selected Date Summary & Planned Looks */}
            <View style={styles.selectedDateSection}>
              <View style={styles.selectedDateHeader}>
                <View style={{ flex: 1, paddingRight: spacing.sm }}>
                  <Text style={styles.selectedDateKicker}>SELECTED DATE</Text>
                  <Text style={styles.selectedDateTitle}>
                    {formatDisplayDate(selectedDateKey)}
                  </Text>
                  {/* Weather forecast indicator for this date */}
                  {forecastMap.get(selectedDateKey) ? (
                    <View style={styles.selectedDateForecastBadge}>
                      <Sun size={12} color={colors.accentDark} style={{ marginRight: 4 }} />
                      <Text style={styles.selectedDateForecastText}>
                        {forecastMap.get(selectedDateKey)!.tempMax}°C / {forecastMap.get(selectedDateKey)!.tempMin}°C • {forecastMap.get(selectedDateKey)!.condition}
                        {forecastMap.get(selectedDateKey)!.rainProbability >= 20 ? ` (${forecastMap.get(selectedDateKey)!.rainProbability}% rain)` : ''}
                      </Text>
                    </View>
                  ) : (
                    <Text style={styles.selectedDateForecastPending}>
                      Beyond 7-day live forecast horizon
                    </Text>
                  )}
                </View>
                <Pressable
                  style={styles.planDateButton}
                  onPress={() => openScheduleModal(selectedDateKey)}
                >
                  <Plus size={15} color={colors.white} style={{ marginRight: 4 }} />
                  <Text style={styles.planDateButtonText}>Plan Look</Text>
                </Pressable>
              </View>

              {/* Loading State */}
              {loadingSchedules && !refreshing && (
                <View style={styles.loadingBox}>
                  <ActivityIndicator size="small" color={colors.accent} />
                  <Text style={styles.loadingText}>Fetching planned ensembles...</Text>
                </View>
              )}

              {/* Empty State for Date */}
              {!loadingSchedules && selectedDateSchedules.length === 0 && (
                <View style={styles.emptyDateCard}>
                  <CalendarIcon size={32} color={colors.accent} style={{ marginBottom: spacing.xs }} />
                  <Text style={styles.emptyDateTitle}>No Outfit Scheduled</Text>
                  <Text style={styles.emptyDateDesc}>
                    Choose an ensemble from your wardrobe or generate a new look for this day.
                  </Text>
                  <Pressable
                    style={styles.emptyDateCTA}
                    onPress={() => openScheduleModal(selectedDateKey)}
                  >
                    <Plus size={14} color={colors.accentDark} style={{ marginRight: 4 }} />
                    <Text style={styles.emptyDateCTAText}>Schedule Ensemble</Text>
                  </Pressable>
                </View>
              )}

              {/* Scheduled Outfits List */}
              {!loadingSchedules &&
                selectedDateSchedules.map((schedule, idx) => {
                  const outfitObj =
                    typeof schedule.outfitId === 'object' ? schedule.outfitId : null;
                  const outfitTitle = getOutfitName(schedule.outfitId);
                  const garments = getOutfitGarments(schedule.outfitId);
                  const isActionLoading = actionLoadingId === schedule._id;

                  return (
                    <Animated.View
                      key={schedule._id}
                      entering={FadeInDown.delay(idx * 80).duration(350)}
                      style={styles.scheduleCard}
                    >
                      {/* Top Row: Occasion, Status, Delete */}
                      <View style={styles.scheduleCardHeader}>
                        <View style={styles.occasionBadge}>
                          <Tag size={11} color={colors.accentDark} style={{ marginRight: 4 }} />
                          <Text style={styles.occasionBadgeText}>
                            {schedule.occasion.toUpperCase()}
                          </Text>
                        </View>

                        {/* Status Tag */}
                        <View style={styles.headerRightActions}>
                          <View
                            style={[
                              styles.statusPill,
                              schedule.status === 'worn' && styles.statusPillWorn,
                              schedule.status === 'skipped' && styles.statusPillSkipped,
                            ]}
                          >
                            {schedule.status === 'worn' ? (
                              <>
                                <Check size={11} color={colors.success} style={{ marginRight: 3 }} />
                                <Text style={styles.statusPillTextWorn}>Worn</Text>
                              </>
                            ) : schedule.status === 'skipped' ? (
                              <Text style={styles.statusPillTextSkipped}>Skipped</Text>
                            ) : (
                              <Text style={styles.statusPillTextPlanned}>Planned</Text>
                            )}
                          </View>

                          <Pressable
                            style={styles.deleteIconButton}
                            onPress={() => handleDeleteSchedule(schedule._id)}
                            accessibilityLabel="Delete scheduled look"
                          >
                            <Trash2 size={16} color={colors.secondaryText} />
                          </Pressable>
                        </View>
                      </View>

                      {/* Event Name & Outfit Title */}
                      {schedule.eventName ? (
                        <Text style={styles.scheduleEventName}>{schedule.eventName}</Text>
                      ) : null}

                      <Pressable
                        onPress={() => {
                          if (outfitObj?._id) {
                            router.push({
                              pathname: '/outfit/[id]',
                              params: { id: outfitObj._id },
                            });
                          }
                        }}
                      >
                        <Text style={styles.scheduleOutfitTitle}>{outfitTitle}</Text>
                      </Pressable>

                      {/* Weather Suitability Advisory */}
                      {(() => {
                        const advisory = checkOutfitWeatherSuitability(
                          schedule.outfitId,
                          forecastMap.get(selectedDateKey)
                        );
                        if (!advisory) return null;
                        return (
                          <View
                            style={[
                              styles.weatherAdvisoryPill,
                              advisory.type === 'warning' && styles.weatherAdvisoryWarning,
                            ]}
                          >
                            {advisory.type === 'warning' ? (
                              <AlertTriangle size={12} color={colors.warning} style={{ marginRight: 5 }} />
                            ) : (
                              <Sun size={12} color={colors.accentDark} style={{ marginRight: 5 }} />
                            )}
                            <Text
                              style={[
                                styles.weatherAdvisoryText,
                                advisory.type === 'warning' && styles.weatherAdvisoryTextWarning,
                              ]}
                            >
                              {advisory.text}
                            </Text>
                          </View>
                        );
                      })()}

                      {/* Notes & Reminder details */}
                      {schedule.notes ? (
                        <View style={styles.notesRow}>
                          <FileText size={13} color={colors.secondaryText} style={{ marginRight: 5 }} />
                          <Text style={styles.notesText}>{schedule.notes}</Text>
                        </View>
                      ) : null}

                      {schedule.reminderEnabled ? (
                        <View style={styles.reminderRow}>
                          <Bell size={13} color={colors.accent} style={{ marginRight: 5 }} />
                          <Text style={styles.reminderText}>
                            Morning reminder active ({schedule.reminderTime || '08:00 AM'})
                          </Text>
                        </View>
                      ) : null}

                      {/* Garment Thumbnails Row */}
                      {garments.length > 0 && (
                        <ScrollView
                          horizontal
                          showsHorizontalScrollIndicator={false}
                          contentContainerStyle={styles.garmentThumbnailsScroll}
                        >
                          {garments.map((garment, gIdx) => (
                            <View key={`${garment._id}-${gIdx}`} style={styles.garmentThumbBox}>
                              <Image
                                source={{ uri: garment.imageUrl }}
                                style={styles.garmentThumbImage}
                                resizeMode="cover"
                              />
                              <Text
                                style={styles.garmentThumbName}
                                numberOfLines={1}
                              >
                                {garment.name}
                              </Text>
                            </View>
                          ))}
                        </ScrollView>
                      )}

                      {/* Action Buttons Row */}
                      <View style={styles.scheduleActionsRow}>
                        {schedule.status === 'planned' && (
                          <>
                            <Pressable
                              style={[
                                styles.markWornButton,
                                isActionLoading && { opacity: 0.6 },
                              ]}
                              onPress={() => handleMarkWorn(schedule._id)}
                              disabled={isActionLoading}
                            >
                              <Check size={14} color={colors.white} style={{ marginRight: 5 }} />
                              <Text style={styles.markWornButtonText}>Mark as Worn</Text>
                            </Pressable>

                            <Pressable
                              style={[
                                styles.skipButton,
                                isActionLoading && { opacity: 0.6 },
                              ]}
                              onPress={() => handleSkipOutfit(schedule._id)}
                              disabled={isActionLoading}
                            >
                              <Text style={styles.skipButtonText}>Skip Look</Text>
                            </Pressable>
                          </>
                        )}

                        {schedule.status === 'worn' && (
                          <View style={styles.statusSuccessBanner}>
                            <Check size={14} color={colors.success} style={{ marginRight: 6 }} />
                            <Text style={styles.statusSuccessBannerText}>
                              Ensemble worn and logged to wardrobe history
                            </Text>
                            <Pressable
                              style={styles.revertButton}
                              onPress={() => handleRePlanOutfit(schedule._id)}
                              disabled={isActionLoading}
                            >
                              <RotateCcw size={12} color={colors.secondaryText} />
                            </Pressable>
                          </View>
                        )}

                        {schedule.status === 'skipped' && (
                          <View style={styles.statusSkippedBanner}>
                            <Text style={styles.statusSkippedBannerText}>
                              Look skipped for this date
                            </Text>
                            <Pressable
                              style={styles.replanPillButton}
                              onPress={() => handleRePlanOutfit(schedule._id)}
                              disabled={isActionLoading}
                            >
                              <Text style={styles.replanPillButtonText}>Re-Plan</Text>
                            </Pressable>
                          </View>
                        )}
                      </View>
                    </Animated.View>
                  );
                })}
            </View>
          </Animated.View>
        )}

        {/* ========================================================================= */}
        {/* 2. WEEKLY VIEW */}
        {/* ========================================================================= */}
        {viewMode === 'week' && (
          <Animated.View entering={FadeIn.duration(300)}>
            {/* Week Navigation Header */}
            <View style={styles.calendarNavRow}>
              <View style={styles.navControls}>
                <Pressable
                  style={styles.navIconButton}
                  onPress={handlePrevWeek}
                  accessibilityLabel="Previous week"
                >
                  <ChevronLeft size={20} color={colors.primaryText} />
                </Pressable>
                <Text style={styles.weekRangeTitle}>
                  {formatShortDate(toDateKey(currentWeekMonday))} —{' '}
                  {formatShortDate(
                    toDateKey(
                      new Date(
                        currentWeekMonday.getFullYear(),
                        currentWeekMonday.getMonth(),
                        currentWeekMonday.getDate() + 6
                      )
                    )
                  )}
                </Text>
                <Pressable
                  style={styles.navIconButton}
                  onPress={handleNextWeek}
                  accessibilityLabel="Next week"
                >
                  <ChevronRight size={20} color={colors.primaryText} />
                </Pressable>
              </View>

              <Pressable style={styles.todayButton} onPress={handleGoToToday}>
                <Text style={styles.todayButtonText}>This Week</Text>
              </Pressable>
            </View>

            {/* 7 Days of the Week */}
            <View style={styles.weekContainer}>
              {weekDays.map((dayItem, idx) => {
                const daySchedules = dayItem.schedules;
                const hasOutfits = daySchedules.length > 0;

                return (
                  <View
                    key={dayItem.key}
                    style={[
                      styles.weekDayCard,
                      dayItem.isToday && styles.weekDayCardToday,
                    ]}
                  >
                    {/* Day Header Row */}
                    <View style={styles.weekDayHeader}>
                      <View style={styles.weekDayDateGroup}>
                        <Text
                          style={[
                            styles.weekDayName,
                            dayItem.isToday && styles.weekDayNameToday,
                          ]}
                        >
                          {dayItem.weekdayName.toUpperCase()}
                        </Text>
                        <Text
                          style={[
                            styles.weekDayNumber,
                            dayItem.isToday && styles.weekDayNumberToday,
                          ]}
                        >
                          {dayItem.dayNumber} {MONTH_NAMES[dayItem.date.getMonth()].substring(0, 3)}
                        </Text>
                      </View>

                      {dayItem.isToday && (
                        <View style={styles.todayBadge}>
                          <Text style={styles.todayBadgeText}>TODAY</Text>
                        </View>
                      )}

                      {/* Live forecast pill if available for this day */}
                      {forecastMap.get(dayItem.key) && (
                        <View style={styles.weekForecastPill}>
                          <Sun size={11} color={colors.accentDark} style={{ marginRight: 3 }} />
                          <Text style={styles.weekForecastText}>
                            {forecastMap.get(dayItem.key)!.tempMax}°
                          </Text>
                        </View>
                      )}

                      <Pressable
                        style={styles.quickAddWeekButton}
                        onPress={() => openScheduleModal(dayItem.key)}
                      >
                        <Plus size={14} color={colors.accentDark} />
                      </Pressable>
                    </View>

                    {/* Day Content */}
                    {!hasOutfits ? (
                      <Pressable
                        style={styles.weekEmptySlot}
                        onPress={() => openScheduleModal(dayItem.key)}
                      >
                        <Text style={styles.weekEmptySlotText}>
                          No ensemble scheduled — Tap to plan
                        </Text>
                      </Pressable>
                    ) : (
                      <View style={styles.weekSchedulesList}>
                        {daySchedules.map((schedule) => {
                          const outfitTitle = getOutfitName(schedule.outfitId);
                          const garments = getOutfitGarments(schedule.outfitId);

                          return (
                            <View key={schedule._id} style={styles.weekScheduleItem}>
                              <View style={styles.weekScheduleTop}>
                                <View style={styles.weekOccasionChip}>
                                  <Text style={styles.weekOccasionChipText}>
                                    {schedule.occasion}
                                  </Text>
                                </View>

                                <View
                                  style={[
                                    styles.statusPillSmall,
                                    schedule.status === 'worn' && styles.statusPillWorn,
                                    schedule.status === 'skipped' && styles.statusPillSkipped,
                                  ]}
                                >
                                  <Text
                                    style={[
                                      styles.statusPillSmallText,
                                      schedule.status === 'worn' && styles.statusPillTextWorn,
                                      schedule.status === 'skipped' && styles.statusPillTextSkipped,
                                    ]}
                                  >
                                    {schedule.status}
                                  </Text>
                                </View>
                              </View>

                              <Text style={styles.weekScheduleTitle} numberOfLines={1}>
                                {schedule.eventName ? `${schedule.eventName} • ` : ''}
                                {outfitTitle}
                              </Text>

                              {/* Small Garment Strip */}
                              {garments.length > 0 && (
                                <View style={styles.weekThumbRow}>
                                  {garments.slice(0, 4).map((g, gIdx) => (
                                    <Image
                                      key={`${g._id}-${gIdx}`}
                                      source={{ uri: g.imageUrl }}
                                      style={styles.weekThumbImage}
                                    />
                                  ))}
                                  {garments.length > 4 && (
                                    <View style={styles.weekThumbMore}>
                                      <Text style={styles.weekThumbMoreText}>
                                        +{garments.length - 4}
                                      </Text>
                                    </View>
                                  )}
                                </View>
                              )}

                              {schedule.status === 'planned' && (
                                <Pressable
                                  style={styles.weekMarkWornBtn}
                                  onPress={() => handleMarkWorn(schedule._id)}
                                >
                                  <Check size={12} color={colors.accentDark} style={{ marginRight: 4 }} />
                                  <Text style={styles.weekMarkWornBtnText}>Mark Worn</Text>
                                </Pressable>
                              )}
                            </View>
                          );
                        })}
                      </View>
                    )}
                  </View>
                );
              })}
            </View>
          </Animated.View>
        )}

        {/* ========================================================================= */}
        {/* 3. WEAR HISTORY VIEW */}
        {/* ========================================================================= */}
        {viewMode === 'history' && (
          <Animated.View entering={FadeIn.duration(300)}>
            {/* Occasion Filter Bar */}
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.historyFilterScroll}
            >
              {HISTORY_FILTER_CHIPS.map((chip) => {
                const isSelected = historyOccasion === chip;
                return (
                  <Pressable
                    key={chip}
                    style={[
                      styles.historyFilterChip,
                      isSelected && styles.historyFilterChipSelected,
                    ]}
                    onPress={() => {
                      setHistoryOccasion(chip);
                      loadHistory(chip);
                    }}
                  >
                    <Text
                      style={[
                        styles.historyFilterChipText,
                        isSelected && styles.historyFilterChipTextSelected,
                      ]}
                    >
                      {chip}
                    </Text>
                  </Pressable>
                );
              })}
            </ScrollView>

            {/* Statistics Banner */}
            <View style={styles.statsBanner}>
              <View style={styles.statBox}>
                <Text style={styles.statNumber}>{totalWornCount}</Text>
                <Text style={styles.statLabel}>LOOKS WORN</Text>
              </View>
              <View style={styles.statDivider} />
              <View style={styles.statBox}>
                <Text style={styles.statNumber}>{frequentlyWorn.length}</Text>
                <Text style={styles.statLabel}>FAVORITE ENSEMBLES</Text>
              </View>
            </View>

            {/* Section 1: Frequently Worn Outfits Rankings */}
            {frequentlyWorn.length > 0 && (
              <View style={styles.historySection}>
                <View style={styles.sectionHeaderRow}>
                  <Award size={18} color={colors.accent} style={{ marginRight: 6 }} />
                  <Text style={styles.historySectionTitle}>
                    MOST FREQUENTLY WORN
                  </Text>
                </View>

                {frequentlyWorn.map((item, index) => {
                  const garments = item.clothingItems
                    ?.map((ci) => (typeof ci.clothingItemId === 'object' ? ci.clothingItemId : null))
                    .filter((g): g is ClothingItem => g !== null) || [];

                  return (
                    <View key={item.outfitId || `freq-${index}`} style={styles.freqCard}>
                      <View style={styles.rankPill}>
                        <Text style={styles.rankPillText}>#{index + 1}</Text>
                      </View>

                      <View style={styles.freqInfo}>
                        <Text style={styles.freqOutfitTitle} numberOfLines={1}>
                          {item.name}
                        </Text>
                        <Text style={styles.freqSub}>
                          {item.occasion || 'Everyday'} • Worn {item.wearCount}{' '}
                          {item.wearCount === 1 ? 'time' : 'times'}
                        </Text>
                      </View>

                      {garments.length > 0 && (
                        <View style={styles.freqThumbRow}>
                          {garments.slice(0, 3).map((g, gIdx) => (
                            <Image
                              key={`${g._id}-${gIdx}`}
                              source={{ uri: g.imageUrl }}
                              style={styles.freqThumbImage}
                            />
                          ))}
                        </View>
                      )}
                    </View>
                  );
                })}
              </View>
            )}

            {/* Section 2: Chronological Wear Timeline */}
            <View style={styles.historySection}>
              <View style={styles.sectionHeaderRow}>
                <Clock size={18} color={colors.accent} style={{ marginRight: 6 }} />
                <Text style={styles.historySectionTitle}>WEAR CHRONOLOGY</Text>
              </View>

              {loadingHistory && (
                <View style={styles.loadingBox}>
                  <ActivityIndicator size="small" color={colors.accent} />
                  <Text style={styles.loadingText}>Loading wear timeline...</Text>
                </View>
              )}

              {!loadingHistory && historyItems.length === 0 && (
                <View style={styles.emptyHistoryBox}>
                  <CalendarIcon size={36} color={colors.accent} style={{ marginBottom: spacing.xs }} />
                  <Text style={styles.emptyHistoryTitle}>No Wear History Yet</Text>
                  <Text style={styles.emptyHistoryDesc}>
                    When you wear your scheduled outfits and mark them as worn, they will appear here in your style chronology.
                  </Text>
                </View>
              )}

              {!loadingHistory &&
                historyItems.map((historyItem, idx) => {
                  const outfit = historyItem.outfit;
                  const outfitTitle = outfit?.name || 'Curated Ensemble';
                  const garments = getOutfitGarments(outfit);

                  return (
                    <View
                      key={historyItem._id || `hist-${idx}`}
                      style={styles.timelineCard}
                    >
                      <View style={styles.timelineDateRow}>
                        <Text style={styles.timelineDateText}>
                          {formatDisplayDate(historyItem.scheduledDate.split('T')[0])}
                        </Text>
                        <View style={styles.timelineOccasionBadge}>
                          <Text style={styles.timelineOccasionText}>
                            {historyItem.occasion}
                          </Text>
                        </View>
                      </View>

                      {historyItem.eventName ? (
                        <Text style={styles.timelineEventText}>
                          {historyItem.eventName}
                        </Text>
                      ) : null}

                      <Text style={styles.timelineOutfitTitle}>{outfitTitle}</Text>

                      {historyItem.notes ? (
                        <Text style={styles.timelineNotesText}>
                          "{historyItem.notes}"
                        </Text>
                      ) : null}

                      {garments.length > 0 && (
                        <ScrollView
                          horizontal
                          showsHorizontalScrollIndicator={false}
                          contentContainerStyle={styles.timelineThumbScroll}
                        >
                          {garments.map((g, gIdx) => (
                            <View key={`${g._id}-${gIdx}`} style={styles.timelineThumbBox}>
                              <Image
                                source={{ uri: g.imageUrl }}
                                style={styles.timelineThumbImage}
                              />
                              <Text
                                style={styles.timelineThumbName}
                                numberOfLines={1}
                              >
                                {g.name}
                              </Text>
                            </View>
                          ))}
                        </ScrollView>
                      )}
                    </View>
                  );
                })}
            </View>
          </Animated.View>
        )}
      </ScrollView>

      {/* ========================================================================= */}
      {/* 4. SCHEDULE OUTFIT MODAL */}
      {/* ========================================================================= */}
      <Modal
        visible={modalVisible}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalContainer}>
          {/* Modal Header */}
          <View style={styles.modalHeader}>
            <Pressable
              style={styles.modalCloseButton}
              onPress={() => setModalVisible(false)}
            >
              <X size={20} color={colors.primaryText} />
            </Pressable>
            <Text style={styles.modalTitle}>Plan Outfit</Text>
            <Pressable
              style={[
                styles.modalSaveButton,
                (submittingSchedule || !selectedOutfitId) && { opacity: 0.5 },
              ]}
              onPress={handleSaveSchedule}
              disabled={submittingSchedule || !selectedOutfitId}
            >
              {submittingSchedule ? (
                <ActivityIndicator size="small" color={colors.white} />
              ) : (
                <Text style={styles.modalSaveButtonText}>Save</Text>
              )}
            </Pressable>
          </View>

          <ScrollView
            style={styles.modalScroll}
            contentContainerStyle={styles.modalScrollContent}
            showsVerticalScrollIndicator={false}
          >
            {/* Target Date Header */}
            <View style={styles.modalDateCard}>
              <CalendarIcon size={18} color={colors.accent} style={{ marginRight: 8 }} />
              <View>
                <Text style={styles.modalDateKicker}>DATE OF OCCASION</Text>
                <Text style={styles.modalDateVal}>
                  {formatDisplayDate(modalDateKey)}
                </Text>
              </View>
            </View>

            {/* Select Outfit Section */}
            <View style={styles.modalSection}>
              <Text style={styles.modalSectionLabel}>CHOOSE FROM SAVED LOOKS *</Text>

              {loadingSavedOutfits ? (
                <View style={styles.modalLoading}>
                  <ActivityIndicator size="small" color={colors.accent} />
                  <Text style={styles.modalLoadingText}>Loading saved looks...</Text>
                </View>
              ) : savedOutfits.length === 0 ? (
                <View style={styles.modalEmptyOutfits}>
                  <Text style={styles.modalEmptyOutfitsTitle}>
                    No Saved Outfits Found
                  </Text>
                  <Text style={styles.modalEmptyOutfitsSub}>
                    Curate and save an outfit combination first in the Curate tab to schedule it here.
                  </Text>
                  <Pressable
                    style={styles.modalGoToCurate}
                    onPress={() => {
                      setModalVisible(false);
                      router.push('/(tabs)/outfits');
                    }}
                  >
                    <Sparkles size={14} color={colors.white} style={{ marginRight: 4 }} />
                    <Text style={styles.modalGoToCurateText}>Go to Curate</Text>
                  </Pressable>
                </View>
              ) : (
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={styles.modalOutfitsScroll}
                >
                  {savedOutfits.map((outfit) => {
                    const isSelected = selectedOutfitId === outfit._id;
                    const garments = getOutfitGarments(outfit);

                    return (
                      <Pressable
                        key={outfit._id}
                        style={[
                          styles.modalOutfitCard,
                          isSelected && styles.modalOutfitCardSelected,
                        ]}
                        onPress={() => {
                          setSelectedOutfitId(outfit._id);
                          if (outfit.occasion) {
                            setSelectedOccasion(outfit.occasion);
                          }
                        }}
                      >
                        {isSelected && (
                          <View style={styles.selectedCheckBadge}>
                            <Check size={12} color={colors.white} />
                          </View>
                        )}

                        <Text
                          style={[
                            styles.modalOutfitName,
                            isSelected && styles.modalOutfitNameSelected,
                          ]}
                          numberOfLines={1}
                        >
                          {outfit.name}
                        </Text>
                        <Text style={styles.modalOutfitOccasion}>
                          {outfit.occasion || 'Curated'}
                        </Text>

                        {/* Garment thumb row */}
                        <View style={styles.modalOutfitThumbs}>
                          {garments.slice(0, 3).map((g, gIdx) => (
                            <Image
                              key={`${g._id}-${gIdx}`}
                              source={{ uri: g.imageUrl }}
                              style={styles.modalOutfitThumb}
                            />
                          ))}
                        </View>
                      </Pressable>
                    );
                  })}
                </ScrollView>
              )}
            </View>

            {/* Occasion Selector */}
            <View style={styles.modalSection}>
              <Text style={styles.modalSectionLabel}>OCCASION</Text>
              <View style={styles.occasionsWrap}>
                {OCCASIONS.map((occ) => {
                  const isSelected = selectedOccasion === occ;
                  return (
                    <Pressable
                      key={occ}
                      style={[
                        styles.occasionChip,
                        isSelected && styles.occasionChipSelected,
                      ]}
                      onPress={() => setSelectedOccasion(occ)}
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
              </View>
            </View>

            {/* Event Name Input */}
            <View style={styles.modalSection}>
              <Text style={styles.modalSectionLabel}>EVENT OR ENGAGEMENT (OPTIONAL)</Text>
              <TextInput
                style={styles.textInput}
                value={eventName}
                onChangeText={setEventName}
                placeholder="e.g. Gallery Opening, Board Strategy Meeting"
                placeholderTextColor={colors.secondaryText}
                maxLength={60}
              />
            </View>

            {/* Styling Notes Input */}
            <View style={styles.modalSection}>
              <Text style={styles.modalSectionLabel}>STYLING & ACCESSORY NOTES (OPTIONAL)</Text>
              <TextInput
                style={[styles.textInput, styles.textArea]}
                value={stylingNotes}
                onChangeText={setStylingNotes}
                placeholder="e.g. Bring camel trench coat if rain is forecast. Pair with pearl earrings."
                placeholderTextColor={colors.secondaryText}
                multiline
                numberOfLines={3}
                maxLength={200}
              />
            </View>

            {/* Reminder Notification Toggle */}
            <View style={styles.modalReminderRow}>
              <View style={styles.reminderInfo}>
                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                  <Bell size={16} color={colors.accent} style={{ marginRight: 6 }} />
                  <Text style={styles.reminderToggleTitle}>Morning Outfit Reminder</Text>
                </View>
                <Text style={styles.reminderToggleDesc}>
                  Receive an alert at 08:00 AM on the day of your event.
                </Text>
              </View>
              <Switch
                value={reminderEnabled}
                onValueChange={setReminderEnabled}
                trackColor={{ false: colors.border, true: colors.accent }}
                thumbColor={colors.white}
              />
            </View>
          </ScrollView>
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

  /* Header */
  header: {
    marginTop: spacing.md,
    marginBottom: spacing.lg,
  },
  headerKicker: {
    fontFamily: fonts.sans.medium,
    fontSize: fontSizes.overline,
    color: colors.accentDark,
    letterSpacing: letterSpacing.editorial,
    marginBottom: 4,
  },
  headerTitle: {
    fontFamily: fonts.serif.bold,
    fontSize: fontSizes.h1,
    color: colors.primaryText,
    letterSpacing: letterSpacing.tight,
    marginBottom: 6,
  },
  headerDescription: {
    fontFamily: fonts.sans.regular,
    fontSize: fontSizes.bodySmall,
    color: colors.secondaryText,
    lineHeight: 20,
    marginBottom: spacing.xs,
  },
  plannerWeatherBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: borderRadius.full,
    paddingHorizontal: 14,
    paddingVertical: 8,
    marginTop: spacing.sm,
    ...shadows.subtle,
  },
  plannerWeatherBannerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  plannerWeatherBannerText: {
    fontFamily: fonts.sans.medium,
    fontSize: fontSizes.caption,
    color: colors.primaryText,
    letterSpacing: letterSpacing.wide,
  },

  /* Mode Switcher Tabs */
  modeTabsWrapper: {
    marginBottom: spacing.lg,
  },
  modeTabs: {
    flexDirection: 'row',
    backgroundColor: colors.secondaryBackground,
    borderRadius: borderRadius.full,
    padding: 4,
    borderWidth: 1,
    borderColor: colors.border,
  },
  modeTab: {
    flex: 1,
    paddingVertical: 9,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: borderRadius.full,
  },
  modeTabActive: {
    backgroundColor: colors.white,
    ...shadows.subtle,
  },
  modeTabText: {
    fontFamily: fonts.sans.medium,
    fontSize: fontSizes.bodySmall,
    color: colors.secondaryText,
    letterSpacing: letterSpacing.wide,
  },
  modeTabTextActive: {
    color: colors.primaryText,
    fontFamily: fonts.sans.bold,
  },

  /* Calendar Nav Controls */
  calendarNavRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.md,
  },
  navControls: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  navIconButton: {
    width: 36,
    height: 36,
    borderRadius: borderRadius.full,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  monthTitle: {
    fontFamily: fonts.serif.bold,
    fontSize: fontSizes.h3,
    color: colors.primaryText,
    marginHorizontal: spacing.sm,
  },
  yearTitle: {
    fontFamily: fonts.serif.regular,
    color: colors.secondaryText,
  },
  weekRangeTitle: {
    fontFamily: fonts.serif.bold,
    fontSize: fontSizes.bodyLarge,
    color: colors.primaryText,
    marginHorizontal: spacing.sm,
  },
  todayButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: borderRadius.full,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
  },
  todayButtonText: {
    fontFamily: fonts.sans.medium,
    fontSize: fontSizes.caption,
    color: colors.accentDark,
    letterSpacing: letterSpacing.wide,
  },

  /* Calendar Grid Card */
  calendarCard: {
    backgroundColor: colors.white,
    borderRadius: borderRadius.card,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: spacing.xl,
    ...shadows.subtle,
  },
  weekdayHeaderRow: {
    flexDirection: 'row',
    paddingBottom: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.borderSubtle,
    marginBottom: spacing.xs,
  },
  weekdayCol: {
    flex: 1,
    alignItems: 'center',
  },
  weekdayLabel: {
    fontFamily: fonts.sans.medium,
    fontSize: fontSizes.caption,
    color: colors.secondaryText,
    letterSpacing: letterSpacing.wide,
  },
  gridContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  dayCell: {
    width: `${100 / 7}%`,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: borderRadius.md,
    marginVertical: 2,
  },
  dayCellSelected: {
    backgroundColor: colors.primaryText,
  },
  dayCellToday: {
    borderWidth: 1.5,
    borderColor: colors.accent,
    backgroundColor: colors.accentSubtle,
  },
  dayNumber: {
    fontFamily: fonts.sans.medium,
    fontSize: fontSizes.bodySmall,
    color: colors.primaryText,
  },
  dayNumberMuted: {
    color: colors.tertiaryText,
    opacity: 0.45,
  },
  dayNumberToday: {
    color: colors.accentDark,
    fontFamily: fonts.sans.bold,
  },
  dayNumberSelected: {
    color: colors.inverseText,
    fontFamily: fonts.sans.bold,
  },
  indicatorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    height: 6,
    marginTop: 2,
    gap: 2,
  },
  indicatorDot: {
    width: 4,
    height: 4,
    borderRadius: 2,
  },
  indicatorDotSelected: {
    backgroundColor: colors.accent,
  },

  /* Selected Date Section */
  selectedDateSection: {
    marginBottom: spacing.xxl,
  },
  selectedDateHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.md,
  },
  selectedDateKicker: {
    fontFamily: fonts.sans.medium,
    fontSize: fontSizes.overline,
    color: colors.accentDark,
    letterSpacing: letterSpacing.editorial,
    marginBottom: 2,
  },
  selectedDateTitle: {
    fontFamily: fonts.serif.bold,
    fontSize: fontSizes.h3,
    color: colors.primaryText,
  },
  selectedDateForecastBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
  },
  selectedDateForecastText: {
    fontFamily: fonts.sans.medium,
    fontSize: fontSizes.caption,
    color: colors.accentDark,
  },
  selectedDateForecastPending: {
    fontFamily: fonts.sans.regular,
    fontSize: 10,
    color: colors.secondaryText,
    marginTop: 2,
    fontStyle: 'italic',
  },
  planDateButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.primaryText,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: borderRadius.full,
  },
  planDateButtonText: {
    fontFamily: fonts.sans.medium,
    fontSize: fontSizes.caption,
    color: colors.white,
    letterSpacing: letterSpacing.wide,
  },

  /* Empty State for Date */
  emptyDateCard: {
    backgroundColor: colors.white,
    borderRadius: borderRadius.card,
    padding: spacing.xl,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
    borderStyle: 'dashed',
    ...shadows.subtle,
  },
  emptyDateTitle: {
    fontFamily: fonts.serif.bold,
    fontSize: fontSizes.h4,
    color: colors.primaryText,
    marginBottom: 4,
  },
  emptyDateDesc: {
    fontFamily: fonts.sans.regular,
    fontSize: fontSizes.bodySmall,
    color: colors.secondaryText,
    textAlign: 'center',
    lineHeight: 18,
    marginBottom: spacing.md,
  },
  emptyDateCTA: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.secondaryBackground,
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: borderRadius.full,
  },
  emptyDateCTAText: {
    fontFamily: fonts.sans.medium,
    fontSize: fontSizes.caption,
    color: colors.accentDark,
    letterSpacing: letterSpacing.wide,
  },

  /* Schedule Card */
  scheduleCard: {
    backgroundColor: colors.white,
    borderRadius: borderRadius.card,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: spacing.md,
    ...shadows.card,
  },
  scheduleCardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.xs,
  },
  occasionBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.secondaryBackground,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: borderRadius.sm,
  },
  occasionBadgeText: {
    fontFamily: fonts.sans.medium,
    fontSize: 9,
    color: colors.accentDark,
    letterSpacing: letterSpacing.wider,
  },
  headerRightActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  statusPill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: borderRadius.full,
    backgroundColor: colors.accentSubtle,
  },
  statusPillWorn: {
    backgroundColor: colors.successSubtle,
  },
  statusPillSkipped: {
    backgroundColor: colors.secondaryBackground,
  },
  statusPillTextPlanned: {
    fontFamily: fonts.sans.medium,
    fontSize: 10,
    color: colors.accentDark,
    letterSpacing: letterSpacing.wide,
  },
  statusPillTextWorn: {
    fontFamily: fonts.sans.bold,
    fontSize: 10,
    color: colors.success,
    letterSpacing: letterSpacing.wide,
  },
  statusPillTextSkipped: {
    fontFamily: fonts.sans.medium,
    fontSize: 10,
    color: colors.secondaryText,
    letterSpacing: letterSpacing.wide,
  },
  deleteIconButton: {
    padding: 4,
  },
  scheduleEventName: {
    fontFamily: fonts.sans.bold,
    fontSize: fontSizes.body,
    color: colors.primaryText,
    marginTop: 4,
  },
  scheduleOutfitTitle: {
    fontFamily: fonts.serif.bold,
    fontSize: fontSizes.h3,
    color: colors.primaryText,
    marginTop: 2,
    marginBottom: 6,
  },
  weatherAdvisoryPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.accentSubtle,
    borderRadius: borderRadius.sm,
    paddingHorizontal: 8,
    paddingVertical: 5,
    marginBottom: spacing.xs,
  },
  weatherAdvisoryWarning: {
    backgroundColor: colors.warningSubtle,
  },
  weatherAdvisoryText: {
    fontFamily: fonts.sans.medium,
    fontSize: fontSizes.caption,
    color: colors.accentDark,
    flex: 1,
    lineHeight: 16,
  },
  weatherAdvisoryTextWarning: {
    color: colors.warning,
    fontFamily: fonts.sans.bold,
  },
  notesRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: colors.background,
    padding: 8,
    borderRadius: borderRadius.sm,
    marginBottom: 6,
  },
  notesText: {
    flex: 1,
    fontFamily: fonts.sans.regular,
    fontSize: fontSizes.caption,
    color: colors.secondaryText,
    lineHeight: 16,
  },
  reminderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  reminderText: {
    fontFamily: fonts.sans.medium,
    fontSize: fontSizes.caption,
    color: colors.accentDark,
  },

  /* Garment Thumbnails Strip */
  garmentThumbnailsScroll: {
    paddingVertical: spacing.xs,
    gap: spacing.sm,
    marginBottom: spacing.md,
  },
  garmentThumbBox: {
    width: 72,
    alignItems: 'center',
  },
  garmentThumbImage: {
    width: 64,
    height: 64,
    borderRadius: borderRadius.md,
    backgroundColor: colors.secondaryBackground,
    marginBottom: 4,
  },
  garmentThumbName: {
    fontFamily: fonts.sans.regular,
    fontSize: 10,
    color: colors.secondaryText,
    textAlign: 'center',
  },

  /* Schedule Card Actions Row */
  scheduleActionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: colors.borderSubtle,
    paddingTop: spacing.sm,
  },
  markWornButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.success,
    paddingVertical: 9,
    borderRadius: borderRadius.md,
  },
  markWornButtonText: {
    fontFamily: fonts.sans.bold,
    fontSize: fontSizes.bodySmall,
    color: colors.white,
    letterSpacing: letterSpacing.wide,
  },
  skipButton: {
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: borderRadius.md,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  skipButtonText: {
    fontFamily: fonts.sans.medium,
    fontSize: fontSizes.bodySmall,
    color: colors.secondaryText,
  },
  statusSuccessBanner: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.successSubtle,
    paddingVertical: 8,
    paddingHorizontal: 10,
    borderRadius: borderRadius.md,
  },
  statusSuccessBannerText: {
    flex: 1,
    fontFamily: fonts.sans.medium,
    fontSize: fontSizes.caption,
    color: colors.success,
  },
  revertButton: {
    padding: 4,
  },
  statusSkippedBanner: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.secondaryBackground,
    paddingVertical: 8,
    paddingHorizontal: 10,
    borderRadius: borderRadius.md,
  },
  statusSkippedBannerText: {
    fontFamily: fonts.sans.medium,
    fontSize: fontSizes.caption,
    color: colors.secondaryText,
  },
  replanPillButton: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    backgroundColor: colors.white,
    borderRadius: borderRadius.full,
    borderWidth: 1,
    borderColor: colors.border,
  },
  replanPillButtonText: {
    fontFamily: fonts.sans.medium,
    fontSize: 10,
    color: colors.primaryText,
  },

  /* ========================================================================= */
  /* WEEK VIEW STYLES */
  /* ========================================================================= */
  weekContainer: {
    gap: spacing.md,
    marginBottom: spacing.xxl,
  },
  weekDayCard: {
    backgroundColor: colors.white,
    borderRadius: borderRadius.card,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
    ...shadows.subtle,
  },
  weekDayCardToday: {
    borderColor: colors.accent,
    borderWidth: 1.5,
  },
  weekDayHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.sm,
  },
  weekDayDateGroup: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: spacing.xs,
  },
  weekDayName: {
    fontFamily: fonts.sans.bold,
    fontSize: fontSizes.caption,
    color: colors.secondaryText,
    letterSpacing: letterSpacing.editorial,
  },
  weekDayNameToday: {
    color: colors.accentDark,
  },
  weekDayNumber: {
    fontFamily: fonts.serif.bold,
    fontSize: fontSizes.h4,
    color: colors.primaryText,
  },
  weekDayNumberToday: {
    color: colors.primaryText,
  },
  todayBadge: {
    backgroundColor: colors.accentSubtle,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: borderRadius.sm,
  },
  todayBadgeText: {
    fontFamily: fonts.sans.bold,
    fontSize: 9,
    color: colors.accentDark,
    letterSpacing: letterSpacing.wide,
  },
  weekForecastPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.secondaryBackground,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: borderRadius.sm,
  },
  weekForecastText: {
    fontFamily: fonts.sans.bold,
    fontSize: 9,
    color: colors.accentDark,
  },
  quickAddWeekButton: {
    width: 28,
    height: 28,
    borderRadius: borderRadius.full,
    backgroundColor: colors.secondaryBackground,
    alignItems: 'center',
    justifyContent: 'center',
  },
  weekEmptySlot: {
    borderWidth: 1,
    borderColor: colors.border,
    borderStyle: 'dashed',
    borderRadius: borderRadius.md,
    paddingVertical: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  weekEmptySlotText: {
    fontFamily: fonts.sans.regular,
    fontSize: fontSizes.caption,
    color: colors.secondaryText,
  },
  weekSchedulesList: {
    gap: spacing.sm,
  },
  weekScheduleItem: {
    backgroundColor: colors.background,
    borderRadius: borderRadius.md,
    padding: spacing.sm,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
  },
  weekScheduleTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  weekOccasionChip: {
    backgroundColor: colors.secondaryBackground,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: borderRadius.sm,
  },
  weekOccasionChipText: {
    fontFamily: fonts.sans.medium,
    fontSize: 9,
    color: colors.accentDark,
    letterSpacing: letterSpacing.wide,
  },
  statusPillSmall: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: borderRadius.full,
    backgroundColor: colors.accentSubtle,
  },
  statusPillSmallText: {
    fontFamily: fonts.sans.medium,
    fontSize: 9,
    color: colors.accentDark,
  },
  weekScheduleTitle: {
    fontFamily: fonts.serif.bold,
    fontSize: fontSizes.body,
    color: colors.primaryText,
    marginBottom: 6,
  },
  weekThumbRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 6,
  },
  weekThumbImage: {
    width: 38,
    height: 38,
    borderRadius: borderRadius.sm,
    backgroundColor: colors.secondaryBackground,
  },
  weekThumbMore: {
    width: 38,
    height: 38,
    borderRadius: borderRadius.sm,
    backgroundColor: colors.secondaryBackground,
    alignItems: 'center',
    justifyContent: 'center',
  },
  weekThumbMoreText: {
    fontFamily: fonts.sans.bold,
    fontSize: 10,
    color: colors.secondaryText,
  },
  weekMarkWornBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: borderRadius.full,
    marginTop: 2,
  },
  weekMarkWornBtnText: {
    fontFamily: fonts.sans.medium,
    fontSize: 10,
    color: colors.accentDark,
  },

  /* ========================================================================= */
  /* WEAR HISTORY STYLES */
  /* ========================================================================= */
  historyFilterScroll: {
    paddingVertical: spacing.xs,
    gap: spacing.xs,
    marginBottom: spacing.md,
  },
  historyFilterChip: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: borderRadius.full,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
  },
  historyFilterChipSelected: {
    backgroundColor: colors.primaryText,
    borderColor: colors.primaryText,
  },
  historyFilterChipText: {
    fontFamily: fonts.sans.medium,
    fontSize: fontSizes.caption,
    color: colors.secondaryText,
  },
  historyFilterChipTextSelected: {
    color: colors.white,
    fontFamily: fonts.sans.bold,
  },
  statsBanner: {
    flexDirection: 'row',
    backgroundColor: colors.white,
    borderRadius: borderRadius.card,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: spacing.lg,
    ...shadows.subtle,
  },
  statBox: {
    flex: 1,
    alignItems: 'center',
  },
  statNumber: {
    fontFamily: fonts.serif.bold,
    fontSize: fontSizes.h2,
    color: colors.primaryText,
  },
  statLabel: {
    fontFamily: fonts.sans.medium,
    fontSize: 9,
    color: colors.accentDark,
    letterSpacing: letterSpacing.editorial,
    marginTop: 2,
  },
  statDivider: {
    width: 1,
    backgroundColor: colors.border,
  },
  historySection: {
    marginBottom: spacing.xl,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  historySectionTitle: {
    fontFamily: fonts.sans.bold,
    fontSize: fontSizes.overline,
    color: colors.accentDark,
    letterSpacing: letterSpacing.editorial,
  },
  freqCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.white,
    borderRadius: borderRadius.card,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: spacing.sm,
    ...shadows.subtle,
  },
  rankPill: {
    width: 28,
    height: 28,
    borderRadius: borderRadius.full,
    backgroundColor: colors.secondaryBackground,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.sm,
  },
  rankPillText: {
    fontFamily: fonts.sans.bold,
    fontSize: 11,
    color: colors.accentDark,
  },
  freqInfo: {
    flex: 1,
  },
  freqOutfitTitle: {
    fontFamily: fonts.serif.bold,
    fontSize: fontSizes.bodyLarge,
    color: colors.primaryText,
    marginBottom: 2,
  },
  freqSub: {
    fontFamily: fonts.sans.regular,
    fontSize: fontSizes.caption,
    color: colors.secondaryText,
  },
  freqThumbRow: {
    flexDirection: 'row',
    gap: 4,
    marginLeft: spacing.sm,
  },
  freqThumbImage: {
    width: 40,
    height: 40,
    borderRadius: borderRadius.sm,
    backgroundColor: colors.secondaryBackground,
  },
  timelineCard: {
    backgroundColor: colors.white,
    borderRadius: borderRadius.card,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: spacing.md,
    ...shadows.subtle,
  },
  timelineDateRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  timelineDateText: {
    fontFamily: fonts.sans.bold,
    fontSize: fontSizes.caption,
    color: colors.accentDark,
    letterSpacing: letterSpacing.wide,
  },
  timelineOccasionBadge: {
    backgroundColor: colors.secondaryBackground,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: borderRadius.sm,
  },
  timelineOccasionText: {
    fontFamily: fonts.sans.medium,
    fontSize: 9,
    color: colors.primaryText,
    letterSpacing: letterSpacing.wide,
  },
  timelineEventText: {
    fontFamily: fonts.sans.bold,
    fontSize: fontSizes.bodySmall,
    color: colors.primaryText,
    marginTop: 2,
  },
  timelineOutfitTitle: {
    fontFamily: fonts.serif.bold,
    fontSize: fontSizes.h4,
    color: colors.primaryText,
    marginTop: 2,
    marginBottom: 4,
  },
  timelineNotesText: {
    fontFamily: fonts.sans.italic,
    fontSize: fontSizes.caption,
    color: colors.secondaryText,
    marginBottom: spacing.xs,
  },
  timelineThumbScroll: {
    paddingTop: spacing.xs,
    gap: spacing.sm,
  },
  timelineThumbBox: {
    width: 60,
    alignItems: 'center',
  },
  timelineThumbImage: {
    width: 52,
    height: 52,
    borderRadius: borderRadius.sm,
    backgroundColor: colors.secondaryBackground,
    marginBottom: 2,
  },
  timelineThumbName: {
    fontFamily: fonts.sans.regular,
    fontSize: 9,
    color: colors.secondaryText,
    textAlign: 'center',
  },
  emptyHistoryBox: {
    backgroundColor: colors.white,
    borderRadius: borderRadius.card,
    padding: spacing.xl,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
    borderStyle: 'dashed',
  },
  emptyHistoryTitle: {
    fontFamily: fonts.serif.bold,
    fontSize: fontSizes.h4,
    color: colors.primaryText,
    marginBottom: 4,
  },
  emptyHistoryDesc: {
    fontFamily: fonts.sans.regular,
    fontSize: fontSizes.bodySmall,
    color: colors.secondaryText,
    textAlign: 'center',
    lineHeight: 18,
  },

  /* ========================================================================= */
  /* MODAL STYLES */
  /* ========================================================================= */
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
  modalSaveButton: {
    backgroundColor: colors.primaryText,
    paddingHorizontal: 16,
    paddingVertical: 7,
    borderRadius: borderRadius.full,
  },
  modalSaveButtonText: {
    fontFamily: fonts.sans.bold,
    fontSize: fontSizes.bodySmall,
    color: colors.white,
    letterSpacing: letterSpacing.wide,
  },
  modalScroll: {
    flex: 1,
  },
  modalScrollContent: {
    padding: spacing.lg,
    paddingBottom: 40,
  },
  modalDateCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.white,
    borderRadius: borderRadius.card,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: spacing.lg,
  },
  modalDateKicker: {
    fontFamily: fonts.sans.bold,
    fontSize: 9,
    color: colors.accentDark,
    letterSpacing: letterSpacing.editorial,
  },
  modalDateVal: {
    fontFamily: fonts.serif.bold,
    fontSize: fontSizes.bodyLarge,
    color: colors.primaryText,
    marginTop: 2,
  },
  modalSection: {
    marginBottom: spacing.lg,
  },
  modalSectionLabel: {
    fontFamily: fonts.sans.bold,
    fontSize: fontSizes.overline,
    color: colors.accentDark,
    letterSpacing: letterSpacing.editorial,
    marginBottom: spacing.xs,
  },
  modalLoading: {
    paddingVertical: spacing.lg,
    alignItems: 'center',
  },
  modalLoadingText: {
    fontFamily: fonts.sans.regular,
    fontSize: fontSizes.caption,
    color: colors.secondaryText,
    marginTop: 6,
  },
  modalEmptyOutfits: {
    backgroundColor: colors.white,
    borderRadius: borderRadius.card,
    padding: spacing.lg,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
    borderStyle: 'dashed',
  },
  modalEmptyOutfitsTitle: {
    fontFamily: fonts.serif.bold,
    fontSize: fontSizes.bodyLarge,
    color: colors.primaryText,
    marginBottom: 4,
  },
  modalEmptyOutfitsSub: {
    fontFamily: fonts.sans.regular,
    fontSize: fontSizes.caption,
    color: colors.secondaryText,
    textAlign: 'center',
    lineHeight: 16,
    marginBottom: spacing.md,
  },
  modalGoToCurate: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.primaryText,
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: borderRadius.full,
  },
  modalGoToCurateText: {
    fontFamily: fonts.sans.medium,
    fontSize: fontSizes.caption,
    color: colors.white,
  },
  modalOutfitsScroll: {
    gap: spacing.sm,
    paddingVertical: 4,
  },
  modalOutfitCard: {
    width: 160,
    backgroundColor: colors.white,
    borderRadius: borderRadius.card,
    padding: spacing.sm,
    borderWidth: 1.5,
    borderColor: colors.border,
    position: 'relative',
  },
  modalOutfitCardSelected: {
    borderColor: colors.accent,
    backgroundColor: colors.accentSubtle,
  },
  selectedCheckBadge: {
    position: 'absolute',
    top: 6,
    right: 6,
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 2,
  },
  modalOutfitName: {
    fontFamily: fonts.serif.bold,
    fontSize: fontSizes.bodySmall,
    color: colors.primaryText,
    marginBottom: 2,
    paddingRight: 16,
  },
  modalOutfitNameSelected: {
    color: colors.accentDark,
  },
  modalOutfitOccasion: {
    fontFamily: fonts.sans.regular,
    fontSize: 9,
    color: colors.secondaryText,
    marginBottom: spacing.xs,
  },
  modalOutfitThumbs: {
    flexDirection: 'row',
    gap: 4,
  },
  modalOutfitThumb: {
    width: 44,
    height: 44,
    borderRadius: borderRadius.sm,
    backgroundColor: colors.secondaryBackground,
  },
  occasionsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs,
  },
  occasionChip: {
    paddingHorizontal: 12,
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
  textInput: {
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: borderRadius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: 10,
    fontFamily: fonts.sans.regular,
    fontSize: fontSizes.bodySmall,
    color: colors.primaryText,
  },
  textArea: {
    height: 72,
    textAlignVertical: 'top',
  },
  modalReminderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.white,
    borderRadius: borderRadius.card,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
    marginTop: spacing.xs,
  },
  reminderInfo: {
    flex: 1,
    paddingRight: spacing.md,
  },
  reminderToggleTitle: {
    fontFamily: fonts.sans.bold,
    fontSize: fontSizes.bodySmall,
    color: colors.primaryText,
  },
  reminderToggleDesc: {
    fontFamily: fonts.sans.regular,
    fontSize: fontSizes.caption,
    color: colors.secondaryText,
    marginTop: 2,
    lineHeight: 16,
  },

  /* General Helpers */
  loadingBox: {
    paddingVertical: spacing.xl,
    alignItems: 'center',
  },
  loadingText: {
    fontFamily: fonts.sans.regular,
    fontSize: fontSizes.caption,
    color: colors.secondaryText,
    marginTop: spacing.xs,
  },
});
