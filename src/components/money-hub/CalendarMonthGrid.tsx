import React, { useMemo } from "react";
import { StyleSheet, TouchableOpacity, View } from "react-native";
import type {
  CalendarEventRecord,
  CalendarProjectionDay,
} from "../../services/calendar/calendar";
import {
  buildUkMonthGrid,
  getDayProjectionTone,
  UK_WEEKDAY_HEADERS,
} from "../../utils/calendarMetrics";
import { formatGbp, formatShortDateUtc } from "../../utils/formatters";
import { useAppTheme } from "../../theme";
import { AppCard } from "../ui/AppCard";
import { AppText } from "../ui/AppText";
import { CalendarEventRow } from "./CalendarEventRow";

interface CalendarMonthGridProps {
  calendarYear: number;
  calendarMonth: number;
  selectedDate: string;
  onSelectDate: (isoDate: string) => void;
  daysByDate: Record<string, CalendarProjectionDay>;
  eventsByDate: Record<string, CalendarEventRecord[]>;
  busyEventId: string | null;
  onReconcile: (event: CalendarEventRecord) => void;
  onEditEvent: (event: CalendarEventRecord) => void;
  onDeleteEvent: (event: CalendarEventRecord) => void;
}

function formatCompactBalance(value: number): string {
  const abs = Math.abs(value);
  const sign = value < 0 ? "-" : "";
  if (abs >= 10000) return `${sign}£${(abs / 1000).toFixed(0)}k`;
  if (abs >= 1000) return `${sign}£${(abs / 1000).toFixed(1)}k`;
  return `${sign}£${Math.round(abs)}`;
}

export const CalendarMonthGrid = ({
  calendarYear,
  calendarMonth,
  selectedDate,
  onSelectDate,
  daysByDate,
  eventsByDate,
  busyEventId,
  onReconcile,
  onEditEvent,
  onDeleteEvent,
}: CalendarMonthGridProps) => {
  const { colors, radius } = useAppTheme();

  const monthCells = useMemo(
    () => buildUkMonthGrid(calendarYear, calendarMonth),
    [calendarYear, calendarMonth],
  );

  const selectedDay = daysByDate[selectedDate] ?? null;
  const selectedDayEvents = eventsByDate[selectedDate] ?? [];

  return (
    <View>
      <AppCard variant="default" style={styles.gridCard}>
        <View style={styles.weekdayRow}>
          {UK_WEEKDAY_HEADERS.map((dayName) => (
            <View key={dayName} style={styles.weekdayCell}>
              <AppText variant="caption" weight="bold" color="textSecondary">
                {dayName}
              </AppText>
            </View>
          ))}
        </View>
        <View style={styles.gridWrap}>
          {monthCells.map((cell, idx) => {
            if (!cell.isoDate) {
              return <View key={`blank-${idx}`} style={styles.blankCell} />;
            }
            const day = daysByDate[cell.isoDate];
            const dayEvents = eventsByDate[cell.isoDate] ?? [];
            const tone = getDayProjectionTone(day);
            const selected = cell.isoDate === selectedDate;
            const cellBg = selected
              ? colors.primary + "1F"
              : tone === "negative"
                ? colors.danger + "14"
                : tone === "low_buffer"
                  ? colors.warning + "16"
                  : "transparent";
            const cellBorder = selected
              ? colors.primary
              : day?.isToday
                ? colors.primary + "70"
                : "transparent";

            return (
              <TouchableOpacity
                key={cell.isoDate}
                accessibilityRole="button"
                accessibilityLabel={`Inspect ${cell.isoDate}`}
                onPress={() => onSelectDate(cell.isoDate!)}
                style={[
                  styles.dayCell,
                  {
                    backgroundColor: cellBg,
                    borderColor: cellBorder,
                    borderRadius: radius.sm,
                  },
                ]}
              >
                <AppText
                  variant="caption"
                  weight={selected || day?.isToday ? "bold" : "medium"}
                  style={{
                    color:
                      tone === "negative"
                        ? colors.danger
                        : selected
                          ? colors.primary
                          : colors.textPrimary,
                  }}
                >
                  {cell.dayNumber}
                </AppText>
                {day ? (
                  <AppText
                    variant="caption"
                    style={{
                      fontSize: 9,
                      color:
                        tone === "negative"
                          ? colors.danger
                          : tone === "low_buffer"
                            ? colors.warning
                            : colors.textSecondary,
                    }}
                    numberOfLines={1}
                  >
                    {formatCompactBalance(day.projectedBalance)}
                  </AppText>
                ) : null}
                <View style={styles.dotRow}>
                  {dayEvents.slice(0, 3).map((ev) => (
                    <View
                      key={ev.id}
                      style={[
                        styles.dot,
                        {
                          backgroundColor:
                            ev.direction === "inflow"
                              ? colors.success
                              : ev.status === "overdue"
                                ? colors.danger
                                : ev.direction === "milestone"
                                  ? colors.warning
                                  : colors.primary,
                        },
                      ]}
                    />
                  ))}
                </View>
              </TouchableOpacity>
            );
          })}
        </View>
      </AppCard>

      <View style={styles.dayDetailHeader}>
        <AppText variant="body" weight="bold">
          {formatShortDateUtc(selectedDate)}
        </AppText>
        {selectedDay ? (
          <AppText variant="caption" weight="semibold" color="textSecondary">
            End of day: {formatGbp(selectedDay.projectedBalance)}
          </AppText>
        ) : null}
      </View>

      {selectedDayEvents.length > 0 ? (
        selectedDayEvents.map((ev) => (
          <CalendarEventRow
            key={ev.id}
            event={ev}
            isBusy={busyEventId === ev.id}
            onReconcile={onReconcile}
            onEdit={onEditEvent}
            onDelete={onDeleteEvent}
          />
        ))
      ) : (
        <AppCard variant="default" style={styles.emptyDayCard}>
          <AppText variant="caption" color="textSecondary">
            No scheduled events on {formatShortDateUtc(selectedDate)}.
          </AppText>
        </AppCard>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  gridCard: { padding: 10, marginBottom: 12 },
  weekdayRow: { flexDirection: "row", marginBottom: 6 },
  weekdayCell: { width: "14.285%", alignItems: "center" },
  gridWrap: { flexDirection: "row", flexWrap: "wrap" },
  blankCell: {
    width: "14.285%",
    minHeight: 54,
    borderWidth: 0,
  },
  dayCell: {
    width: "14.285%",
    minHeight: 54,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "transparent",
    paddingVertical: 4,
    paddingHorizontal: 2,
  },
  dotRow: { flexDirection: "row", gap: 3, marginTop: 3, minHeight: 5 },
  dot: { width: 5, height: 5, borderRadius: 3 },
  dayDetailHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  emptyDayCard: { padding: 14, alignItems: "center", marginBottom: 12 },
});
