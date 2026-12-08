import React, { useMemo } from "react";
import { StyleSheet, TouchableOpacity, View } from "react-native";
import {
  AlertTriangle,
  ChevronLeft,
  ChevronRight,
  ShieldCheck,
} from "lucide-react-native";
import type {
  CalendarEventRecord,
  CalendarProjectionDay,
  CalendarProjectionResult,
} from "../../services/calendar/calendar";
import { getDayProjectionTone } from "../../utils/calendarMetrics";
import { formatGbp, formatShortDateUtc } from "../../utils/formatters";
import { useAppTheme } from "../../theme";
import { AppCard } from "../ui/AppCard";
import { AppText } from "../ui/AppText";
import { EmptyState } from "../ui/EmptyState";
import { CalendarEventRow } from "./CalendarEventRow";
import { CalendarMonthGrid } from "./CalendarMonthGrid";

export type CalendarDisplayMode = "month" | "week" | "timeline";

interface CalendarProjectionViewProps {
  mode: CalendarDisplayMode;
  onModeChange: (mode: CalendarDisplayMode) => void;
  periodLabel: string;
  onStepPeriod: (delta: number) => void;
  calendarYear: number;
  calendarMonth: number;
  selectedDate: string;
  onSelectDate: (isoDate: string) => void;
  projection: CalendarProjectionResult | null;
  events: CalendarEventRecord[];
  busyEventId: string | null;
  onReconcile: (event: CalendarEventRecord) => void;
  onEditEvent: (event: CalendarEventRecord) => void;
  onDeleteEvent: (event: CalendarEventRecord) => void;
  onAddPlannedEvent: () => void;
}

export const CalendarProjectionView = ({
  mode,
  onModeChange,
  periodLabel,
  onStepPeriod,
  calendarYear,
  calendarMonth,
  selectedDate,
  onSelectDate,
  projection,
  events,
  busyEventId,
  onReconcile,
  onEditEvent,
  onDeleteEvent,
  onAddPlannedEvent,
}: CalendarProjectionViewProps) => {
  const { colors, radius } = useAppTheme();

  const daysByDate = useMemo(() => {
    const map: Record<string, CalendarProjectionDay> = {};
    for (const day of projection?.days ?? []) {
      map[day.date] = day;
    }
    return map;
  }, [projection]);

  const eventsByDate = useMemo(() => {
    const map: Record<string, CalendarEventRecord[]> = {};
    for (const event of events) {
      if (!map[event.due_date]) map[event.due_date] = [];
      map[event.due_date].push(event);
    }
    return map;
  }, [events]);

  const hasNegative = (projection?.negativeBalanceDaysCount ?? 0) > 0;
  const hasLowBuffer = (projection?.belowBufferDaysCount ?? 0) > 0;
  const hasOverdue = (projection?.overdueUnpaidCount ?? 0) > 0;

  return (
    <View>
      <View
        style={[
          styles.segmented,
          { backgroundColor: colors.surfaceMuted, borderRadius: radius.md },
        ]}
      >
        {(
          [
            { id: "month", label: "Month" },
            { id: "week", label: "Week" },
            { id: "timeline", label: "Timeline" },
          ] as { id: CalendarDisplayMode; label: string }[]
        ).map((item) => {
          const active = mode === item.id;
          return (
            <TouchableOpacity
              key={item.id}
              accessibilityRole="button"
              accessibilityLabel={`Switch calendar to ${item.label} view`}
              style={[
                styles.segBtn,
                {
                  backgroundColor: active ? colors.surface : "transparent",
                  borderRadius: radius.sm,
                },
              ]}
              onPress={() => onModeChange(item.id)}
            >
              <AppText
                variant="caption"
                weight="bold"
                color={active ? "primary" : "textSecondary"}
              >
                {item.label}
              </AppText>
            </TouchableOpacity>
          );
        })}
      </View>

      <View
        style={[
          styles.stepper,
          {
            backgroundColor: colors.surface,
            borderColor: colors.border,
            borderRadius: radius.md,
          },
        ]}
      >
        <TouchableOpacity
          accessibilityRole="button"
          accessibilityLabel="Previous period"
          onPress={() => onStepPeriod(-1)}
          style={styles.stepBtn}
        >
          <ChevronLeft size={18} color={colors.primary} />
        </TouchableOpacity>
        <AppText variant="body" weight="bold">
          {periodLabel}
        </AppText>
        <TouchableOpacity
          accessibilityRole="button"
          accessibilityLabel="Next period"
          onPress={() => onStepPeriod(1)}
          style={styles.stepBtn}
        >
          <ChevronRight size={18} color={colors.primary} />
        </TouchableOpacity>
      </View>

      {projection ? (
        <AppCard variant="elevated" style={styles.summaryCard}>
          <View style={styles.summaryRow}>
            <View style={styles.summaryMetric}>
              <AppText variant="caption" color="textSecondary">
                Opening
              </AppText>
              <AppText variant="body" weight="bold">
                {formatGbp(projection.openingBalance)}
              </AppText>
            </View>
            <View style={styles.summaryMetric}>
              <AppText variant="caption" color="textSecondary">
                Lowest Point
              </AppText>
              <AppText
                variant="body"
                weight="bold"
                style={{
                  color: hasNegative
                    ? colors.danger
                    : hasLowBuffer
                      ? colors.warning
                      : colors.success,
                }}
              >
                {formatGbp(projection.lowestBalance)}
              </AppText>
              <AppText variant="caption" color="textSecondary">
                {formatShortDateUtc(projection.lowestBalanceDate)}
              </AppText>
            </View>
            <View style={styles.summaryMetric}>
              <AppText variant="caption" color="textSecondary">
                Ending
              </AppText>
              <AppText variant="body" weight="bold">
                {formatGbp(projection.endingBalance)}
              </AppText>
            </View>
          </View>

          {hasNegative || hasLowBuffer || hasOverdue ? (
            <View
              style={[
                styles.alertStrip,
                {
                  backgroundColor:
                    (hasNegative ? colors.danger : colors.warning) + "15",
                  borderRadius: radius.sm,
                },
              ]}
            >
              <AlertTriangle
                size={15}
                color={hasNegative ? colors.danger : colors.warning}
              />
              <AppText
                variant="caption"
                style={{
                  flex: 1,
                  marginLeft: 8,
                  color: hasNegative ? colors.danger : colors.warning,
                }}
              >
                {hasNegative
                  ? `Projected negative balance on ${projection.negativeBalanceDaysCount} day(s) starting ${formatShortDateUtc(projection.firstNegativeBalanceDate)}.`
                  : hasLowBuffer
                    ? `Balance dips below your ${formatGbp(projection.minimumSafeBuffer)} safety buffer on ${projection.belowBufferDaysCount} day(s) from ${formatShortDateUtc(projection.firstBelowBufferDate)}.`
                    : `${projection.overdueUnpaidCount} overdue item(s) totalling ${formatGbp(projection.overdueUnpaid)} still need reconciling.`}
              </AppText>
            </View>
          ) : (
            <View
              style={[
                styles.alertStrip,
                {
                  backgroundColor: colors.success + "12",
                  borderRadius: radius.sm,
                },
              ]}
            >
              <ShieldCheck size={15} color={colors.success} />
              <AppText
                variant="caption"
                style={{ flex: 1, marginLeft: 8, color: colors.success }}
              >
                Projected balance stays above your{" "}
                {formatGbp(projection.minimumSafeBuffer)} safety buffer across
                this window.
              </AppText>
            </View>
          )}
        </AppCard>
      ) : null}

      {mode === "month" && (
        <CalendarMonthGrid
          calendarYear={calendarYear}
          calendarMonth={calendarMonth}
          selectedDate={selectedDate}
          onSelectDate={onSelectDate}
          daysByDate={daysByDate}
          eventsByDate={eventsByDate}
          busyEventId={busyEventId}
          onReconcile={onReconcile}
          onEditEvent={onEditEvent}
          onDeleteEvent={onDeleteEvent}
        />
      )}

      {mode === "week" && (
        <View>
          {(projection?.days ?? []).map((day) => {
            const tone = getDayProjectionTone(day);
            const dayEvents = eventsByDate[day.date] ?? [];
            return (
              <AppCard
                key={day.date}
                variant="default"
                style={[
                  styles.weekCard,
                  tone === "negative"
                    ? { borderColor: colors.danger, borderWidth: 1 }
                    : tone === "low_buffer"
                      ? { borderColor: colors.warning, borderWidth: 1 }
                      : undefined,
                ]}
              >
                <View style={styles.weekHeader}>
                  <View>
                    <AppText variant="body" weight="bold">
                      {formatShortDateUtc(day.date)}
                      {day.isToday ? " • Today" : ""}
                    </AppText>
                    <AppText variant="caption" color="textSecondary">
                      In {formatGbp(day.inflow)} • Out {formatGbp(day.outflow)}
                    </AppText>
                  </View>
                  <View style={{ alignItems: "flex-end" }}>
                    <AppText
                      variant="body"
                      weight="bold"
                      style={{
                        color:
                          tone === "negative"
                            ? colors.danger
                            : tone === "low_buffer"
                              ? colors.warning
                              : colors.success,
                      }}
                    >
                      {formatGbp(day.projectedBalance)}
                    </AppText>
                    <AppText variant="caption" color="textSecondary">
                      Projected EOD
                    </AppText>
                  </View>
                </View>
                {dayEvents.length > 0 ? (
                  <View style={{ marginTop: 8 }}>
                    {dayEvents.map((ev) => (
                      <CalendarEventRow
                        key={ev.id}
                        event={ev}
                        isBusy={busyEventId === ev.id}
                        onReconcile={onReconcile}
                        onEdit={onEditEvent}
                        onDelete={onDeleteEvent}
                      />
                    ))}
                  </View>
                ) : null}
              </AppCard>
            );
          })}
        </View>
      )}

      {mode === "timeline" && (
        <View>
          {events.length > 0 ? (
            events.map((ev) => (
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
            <EmptyState
              title="No scheduled events in this window"
              description="Add a planned expense, bill, or income date to forecast your cash balance."
              buttonTitle="Add Planned Event"
              onButtonPress={onAddPlannedEvent}
            />
          )}
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  segmented: { flexDirection: "row", padding: 3, marginBottom: 10 },
  segBtn: {
    flex: 1,
    minHeight: 38,
    alignItems: "center",
    justifyContent: "center",
  },
  stepper: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderWidth: 1,
    paddingHorizontal: 8,
    paddingVertical: 6,
    marginBottom: 10,
  },
  stepBtn: {
    minWidth: 44,
    minHeight: 40,
    alignItems: "center",
    justifyContent: "center",
  },
  summaryCard: { padding: 14, marginBottom: 12 },
  summaryRow: { flexDirection: "row", justifyContent: "space-between" },
  summaryMetric: { flex: 1 },
  alertStrip: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 10,
    padding: 9,
  },
  weekCard: { padding: 12, marginBottom: 10 },
  weekHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
});
