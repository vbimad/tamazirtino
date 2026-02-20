// ============================================================================
// Tamazirtino — Itinerary Optimizer
// Pure algorithm module: nearest-neighbor TSP + day packing
// ============================================================================

import { addDays, format } from 'date-fns';
import type { Tour, Attraction, Destination } from '../types/index';
import type { WishlistItem } from '../contexts/WishlistContext';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface EnrichedItem {
  id: string;
  type: 'tour' | 'attraction' | 'destination';
  slug: string;
  titleEn: string;
  titleAr: string;
  image: string;
  price: number;
  durationHours: number;
  citySlug: string;
  cityNameEn: string;
  cityNameAr: string;
}

export interface ItineraryActivity {
  item: EnrichedItem;
  startTime: string; // "09:00"
  endTime: string;   // "12:00"
}

export interface ItineraryDay {
  dayNumber: number;
  date: string; // "2026-03-15"
  citySlug: string;
  cityNameEn: string;
  cityNameAr: string;
  activities: ItineraryActivity[];
  travelFromPrev?: {
    fromCityEn: string;
    fromCityAr: string;
    toCityEn: string;
    toCityAr: string;
    drivingHours: number;
  };
  totalActivityHours: number;
}

export interface Itinerary {
  days: ItineraryDay[];
  totalCost: number;
  unscheduledItems: EnrichedItem[];
  totalDays: number;
}

// ---------------------------------------------------------------------------
// Distance matrix (driving hours between Moroccan cities)
// ---------------------------------------------------------------------------

type CitySlug =
  | 'marrakech' | 'casablanca' | 'fez' | 'chefchaouen'
  | 'essaouira' | 'agadir' | 'tangier' | 'rabat' | 'taghazout';

// Symmetric matrix — driving hours between cities (approximate)
const DISTANCES: Record<CitySlug, Record<CitySlug, number>> = {
  marrakech:   { marrakech: 0, casablanca: 2.5, fez: 5.5, chefchaouen: 7, essaouira: 2.5, agadir: 3, tangier: 6, rabat: 3.5, taghazout: 2.5 },
  casablanca:  { marrakech: 2.5, casablanca: 0, fez: 3, chefchaouen: 4.5, essaouira: 5, agadir: 5.5, tangier: 3.5, rabat: 1, taghazout: 5 },
  fez:         { marrakech: 5.5, casablanca: 3, fez: 0, chefchaouen: 3.5, essaouira: 7, agadir: 8, tangier: 3.5, rabat: 2.5, taghazout: 7.5 },
  chefchaouen: { marrakech: 7, casablanca: 4.5, fez: 3.5, chefchaouen: 0, essaouira: 9, agadir: 10, tangier: 2, rabat: 4, taghazout: 9.5 },
  essaouira:   { marrakech: 2.5, casablanca: 5, fez: 7, chefchaouen: 9, essaouira: 0, agadir: 3, tangier: 8, rabat: 6, taghazout: 2.5 },
  agadir:      { marrakech: 3, casablanca: 5.5, fez: 8, chefchaouen: 10, essaouira: 3, agadir: 0, tangier: 9, rabat: 6.5, taghazout: 0.5 },
  tangier:     { marrakech: 6, casablanca: 3.5, fez: 3.5, chefchaouen: 2, essaouira: 8, agadir: 9, tangier: 0, rabat: 2.5, taghazout: 8.5 },
  rabat:       { marrakech: 3.5, casablanca: 1, fez: 2.5, chefchaouen: 4, essaouira: 6, agadir: 6.5, tangier: 2.5, rabat: 0, taghazout: 6 },
  taghazout:   { marrakech: 2.5, casablanca: 5, fez: 7.5, chefchaouen: 9.5, essaouira: 2.5, agadir: 0.5, tangier: 8.5, rabat: 6, taghazout: 0 },
};

function getDrivingHours(a: string, b: string): number {
  const ca = a as CitySlug;
  const cb = b as CitySlug;
  if (DISTANCES[ca]?.[cb] != null) return DISTANCES[ca][cb];
  // Unknown city — assume 4h travel
  return 4;
}

// ---------------------------------------------------------------------------
// Enrichment — convert WishlistItem + DB data into EnrichedItem
// ---------------------------------------------------------------------------

export function enrichTour(item: WishlistItem, tour: Tour): EnrichedItem {
  let durationHours = 3; // default
  if (tour.duration != null) {
    const raw = typeof tour.duration === 'string' ? parseFloat(tour.duration) : tour.duration;
    if (!isNaN(raw)) {
      durationHours = tour.duration_unit === 'days' ? raw * 8 : raw;
    }
  }

  const city = tour.city;
  return {
    id: item.id,
    type: 'tour',
    slug: item.slug,
    titleEn: tour.title_en,
    titleAr: tour.title_ar,
    image: item.image,
    price: tour.price ?? item.price,
    durationHours: Math.max(0.5, durationHours),
    citySlug: city?.slug ?? 'marrakech',
    cityNameEn: city?.name_en ?? 'Marrakech',
    cityNameAr: city?.name_ar ?? 'مراكش',
  };
}

export function enrichAttraction(item: WishlistItem, attraction: Attraction): EnrichedItem {
  return {
    id: item.id,
    type: 'attraction',
    slug: item.slug,
    titleEn: attraction.name_en,
    titleAr: attraction.name_ar,
    image: item.image,
    price: attraction.price ?? attraction.entry_fee ?? item.price,
    durationHours: 1.5, // default for attractions
    citySlug: attraction.city?.slug ?? 'marrakech',
    cityNameEn: attraction.city?.name_en ?? 'Marrakech',
    cityNameAr: attraction.city?.name_ar ?? 'مراكش',
  };
}

export function enrichDestination(item: WishlistItem, destination: Destination): EnrichedItem {
  return {
    id: item.id,
    type: 'destination',
    slug: item.slug,
    titleEn: destination.name_en,
    titleAr: destination.name_ar,
    image: item.image,
    price: item.price,
    durationHours: 3, // default for destinations
    citySlug: destination.slug ?? 'marrakech',
    cityNameEn: destination.name_en ?? 'Marrakech',
    cityNameAr: destination.name_ar ?? 'مراكش',
  };
}

// ---------------------------------------------------------------------------
// Nearest-Neighbor TSP — orders cities to minimize total driving
// ---------------------------------------------------------------------------

export function solveCityOrder(
  cityGroups: Map<string, EnrichedItem[]>,
): string[] {
  const cities = Array.from(cityGroups.keys());
  if (cities.length <= 1) return cities;

  // Start from city with most items
  let startCity = cities[0];
  let maxItems = 0;
  for (const [city, items] of cityGroups) {
    if (items.length > maxItems) {
      maxItems = items.length;
      startCity = city;
    }
  }

  const visited = new Set<string>();
  const order: string[] = [];
  let current = startCity;

  while (visited.size < cities.length) {
    visited.add(current);
    order.push(current);

    let nearest = '';
    let nearestDist = Infinity;

    for (const city of cities) {
      if (visited.has(city)) continue;
      const dist = getDrivingHours(current, city);
      if (dist < nearestDist) {
        nearestDist = dist;
        nearest = city;
      }
    }

    if (nearest) current = nearest;
  }

  return order;
}

// ---------------------------------------------------------------------------
// Main optimizer — groups, orders, packs into days
// ---------------------------------------------------------------------------

const MAX_HOURS_PER_DAY = 8;
const TRAVEL_DAY_THRESHOLD = 3; // hours — insert travel day if > 3h

function formatTime(hour: number): string {
  const h = Math.floor(hour);
  const m = Math.round((hour - h) * 60);
  return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}`;
}

export function optimizeItinerary(
  items: EnrichedItem[],
  startDate: Date,
  endDate: Date,
): Itinerary {
  if (items.length === 0) {
    return { days: [], totalCost: 0, unscheduledItems: [], totalDays: 0 };
  }

  // 1. Group items by city
  const cityGroups = new Map<string, EnrichedItem[]>();
  for (const item of items) {
    const slug = item.citySlug;
    if (!cityGroups.has(slug)) cityGroups.set(slug, []);
    cityGroups.get(slug)!.push(item);
  }

  // 2. Order cities by nearest-neighbor TSP
  const cityOrder = solveCityOrder(cityGroups);

  // 3. Calculate available days
  const totalAvailDays = Math.max(
    1,
    Math.ceil((endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24)) + 1,
  );

  // 4. Pack activities into days
  const days: ItineraryDay[] = [];
  const unscheduledItems: EnrichedItem[] = [];
  let dayIndex = 0;

  for (let ci = 0; ci < cityOrder.length; ci++) {
    const citySlug = cityOrder[ci];
    const cityItems = cityGroups.get(citySlug)!;
    const prevCitySlug = ci > 0 ? cityOrder[ci - 1] : null;

    // Sort by duration descending — largest-first bin packing
    const sorted = [...cityItems].sort((a, b) => b.durationHours - a.durationHours);

    // Insert travel day if needed
    if (prevCitySlug) {
      const travelHours = getDrivingHours(prevCitySlug, citySlug);
      if (travelHours > TRAVEL_DAY_THRESHOLD && dayIndex < totalAvailDays) {
        const prevItems = cityGroups.get(prevCitySlug)!;
        days.push({
          dayNumber: dayIndex + 1,
          date: format(addDays(startDate, dayIndex), 'yyyy-MM-dd'),
          citySlug,
          cityNameEn: sorted[0]?.cityNameEn ?? citySlug,
          cityNameAr: sorted[0]?.cityNameAr ?? citySlug,
          activities: [],
          travelFromPrev: {
            fromCityEn: prevItems[0]?.cityNameEn ?? prevCitySlug,
            fromCityAr: prevItems[0]?.cityNameAr ?? prevCitySlug,
            toCityEn: sorted[0]?.cityNameEn ?? citySlug,
            toCityAr: sorted[0]?.cityNameAr ?? citySlug,
            drivingHours: travelHours,
          },
          totalActivityHours: 0,
        });
        dayIndex++;
      }
    }

    // Pack activities into day slots
    let currentDayHours = 0;
    let currentStartHour = 9; // Start at 9 AM
    let currentActivities: ItineraryActivity[] = [];

    for (const item of sorted) {
      if (dayIndex >= totalAvailDays) {
        unscheduledItems.push(item);
        continue;
      }

      // Does this fit in the current day?
      if (currentDayHours + item.durationHours > MAX_HOURS_PER_DAY) {
        // Flush current day if it has activities
        if (currentActivities.length > 0) {
          days.push({
            dayNumber: dayIndex + 1,
            date: format(addDays(startDate, dayIndex), 'yyyy-MM-dd'),
            citySlug,
            cityNameEn: item.cityNameEn,
            cityNameAr: item.cityNameAr,
            activities: currentActivities,
            totalActivityHours: currentDayHours,
          });
          dayIndex++;
        }
        currentDayHours = 0;
        currentStartHour = 9;
        currentActivities = [];

        if (dayIndex >= totalAvailDays) {
          unscheduledItems.push(item);
          continue;
        }
      }

      const startTime = formatTime(currentStartHour);
      const endTime = formatTime(currentStartHour + item.durationHours);

      currentActivities.push({ item, startTime, endTime });
      currentStartHour += item.durationHours + 0.5; // 30min gap between activities
      currentDayHours += item.durationHours;
    }

    // Flush remaining activities
    if (currentActivities.length > 0 && dayIndex < totalAvailDays) {
      days.push({
        dayNumber: dayIndex + 1,
        date: format(addDays(startDate, dayIndex), 'yyyy-MM-dd'),
        citySlug,
        cityNameEn: currentActivities[0].item.cityNameEn,
        cityNameAr: currentActivities[0].item.cityNameAr,
        activities: currentActivities,
        totalActivityHours: currentDayHours,
      });
      dayIndex++;
    }
  }

  const totalCost = items.reduce((sum, i) => sum + (i.price || 0), 0);

  return {
    days,
    totalCost,
    unscheduledItems,
    totalDays: days.length,
  };
}
