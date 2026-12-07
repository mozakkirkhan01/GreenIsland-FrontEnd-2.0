import type { PdfBuildContext } from '../../quotation-pdf-engine';
import { buildSectionBanner, buildSubTitle } from '../../components/section-title.component';
import { buildHotelCard, HotelCardData } from '../../components/hotel-card.component';
import { forcePageBreakBefore } from '../../helpers/page-break';
import { borderedBoxLayout } from '../../helpers/layout';
import { formatCheckInDate, parseStarRating, normalizeMealPlanName } from '../../helpers/formatter';
import { COLORS } from '../../theme/colors';

export function buildAccommodationSection(ctx: PdfBuildContext, hasPriorContent = true): any[] {
  const out: any[] = [];
  let printedBanner = false;
  const multiOption = ctx.packageTypes.length > 1;
  const hotelCfg = ctx.design?.hotels;
  const colors = ctx.design?.colors;
  const sectionTitle = (hotelCfg?.title || ctx.sectionTitle?.('hotels', 'Hotels / Accommodations') || 'Hotels / Accommodations').trim();

  for (const [idx, pkg] of ctx.packageTypes.entries()) {
    const hotels = ctx.hotelsByPackage(pkg.QuotePackageTypeId);
    if (!hotels.length) continue;

    if (!printedBanner) {
      const banner = buildSectionBanner(sectionTitle, undefined, colors, ctx.design?.bannerRadius);
      out.push(hasPriorContent ? forcePageBreakBefore(banner) : banner);
      printedBanner = true;
    }

    if (multiOption) {
      out.push(buildSubTitle(`Option ${idx + 1}: ${pkg.PackageTypeName}`, colors?.primary));
    }

    for (const group of groupConsecutiveSameHotelNights(hotels)) {
      out.push(buildHotelCard(toHotelCardData(ctx, group)));
    }

    const pkgInclusions = ctx.specialInclusions.filter(
      (si: any) => Number(si.QuotePackageTypeId || 0) === Number(pkg.QuotePackageTypeId),
    );
    if (pkgInclusions.length) {
      out.push(buildSubTitle('Hotel Special Inclusions', colors?.primary));
      for (const si of pkgInclusions) {
        out.push({
          table: {
            widths: ['*'],
            body: [[{
              stack: [
                { text: si.SpecialInclusionName || '', fontSize: 10, bold: true, color: COLORS.textPrimary },
                {
                  text: `${si.NightNumber ? `${si.NightNumber}${ctx.ordinal(si.NightNumber)} Night` : ''} at ${si.HotelName || ''}`.trim(),
                  fontSize: 8.5,
                  color: COLORS.textSecondary,
                  margin: [0, 2, 0, 0],
                },
                ...(si.Comments ? [{ text: si.Comments, fontSize: 8, color: COLORS.textMuted, margin: [0, 2, 0, 0] }] : []),
              ],
              margin: [12, 8, 12, 8],
            }]],
          },
          layout: borderedBoxLayout,
          unbreakable: true,
          margin: [0, 0, 0, 8],
        });
      }
    }
  }

  return out;
}

function groupConsecutiveSameHotelNights(hotels: any[]): any[][] {
  const groups: any[][] = [];
  for (const hotel of hotels) {
    const currentGroup = groups[groups.length - 1];
    const prev = currentGroup?.[currentGroup.length - 1];
    const isConsecutiveNight = prev && Number(hotel.NightNumber) === Number(prev.NightNumber) + 1;
    const isSameHotel = prev && hotel.HotelName === prev.HotelName && (hotel.LocationName || '') === (prev.LocationName || '');
    if (currentGroup && isConsecutiveNight && isSameHotel) {
      currentGroup.push(hotel);
    } else {
      groups.push([hotel]);
    }
  }
  return groups;
}

function toHotelCardData(ctx: PdfBuildContext, group: any[]): HotelCardData {
  const first = group[0];
  const hotelCfg = ctx.design?.hotels;
  const similarNames = ctx.hasSimilarHotels(first.QuoteHotelId)
    ? ctx.similarHotels
        .filter((s: any) => Number(s.ParentQuoteHotelId) === Number(first.QuoteHotelId))
        .map((s: any) => s.HotelName)
        .filter(Boolean)
    : [];

  const starRating = parseStarRating(first.StarRating ?? first.HotelCategoryName);
  const hotelImage = (first.HotelId && ctx.hotelImages?.[Number(first.HotelId)])
    || ctx.defaultHotelImage
    || null;

  return {
    nightOrdinals: group.map(h => `${h.NightNumber}${ctx.ordinal(h.NightNumber)}`),
    locationName: first.LocationName || '',
    checkInDate: `Check-in on ${formatCheckInDate(first.StayDate)}`,
    hotelName: first.HotelName || '',
    starRating,
    categoryLabel: !starRating ? first.HotelCategoryName : undefined,
    roomsText: [first.NoOfRooms || 1, first.RoomTypeName || 'Room'].filter(Boolean).join(' '),
    paxText: ctx.paxSummary ? ctx.paxSummary(first) : (first.PaxPerRoom ? `${first.PaxPerRoom} Pax` : ''),
    mealPlanText: normalizeMealPlanName(first.MealPlan),
    similarHotels: similarNames,
    addSimilarWord: !!hotelCfg?.addSimilarWord,
    similarLabel: hotelCfg?.similarOptionsLabel || 'Similar Options',
    cardStyle: hotelCfg?.cardStyle || 'text-only',
    imagePosition: hotelCfg?.imagePosition || 'right',
    hotelImage,
    colors: ctx.design?.colors,
  };
}
