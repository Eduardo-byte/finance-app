import React, { useState } from "react";
import {
  ActivityIndicator,
  StyleSheet,
  TouchableOpacity,
  View,
} from "react-native";
import { RefreshCw, User, Users } from "lucide-react-native";
import { useCalendarAndBills } from "../../hooks/useCalendarAndBills";
import type { CalendarEventRecord } from "../../services/calendar/calendar";
import type { IncomeSourceRecord } from "../../services/income/incomeSources";
import type { RecurringRecord } from "../../services/transactions/recurring";
import { useAppTheme } from "../../theme";
import { AppSectionHeader } from "../ui/AppSectionHeader";
import { AppText } from "../ui/AppText";
import { CalendarProjectionView } from "./CalendarProjectionView";
import { IncomeSourceModal } from "./IncomeSourceModal";
import { PlannedEventModal } from "./PlannedEventModal";
import {
  IncomeSourcesSection,
  RecurringBillsSection,
} from "./RecurringAndIncomeSections";
import { RecurringBillModal } from "./RecurringBillModal";

type HubSection = "calendar" | "recurring" | "income";

export const BillsAndCalendarTab = () => {
  const { colors, radius } = useAppTheme();
  const state = useCalendarAndBills();

  const [section, setSection] = useState<HubSection>("calendar");
  const [isEventModalOpen, setIsEventModalOpen] = useState(false);
  const [editingEvent, setEditingEvent] = useState<CalendarEventRecord | null>(
    null,
  );
  const [isBillModalOpen, setIsBillModalOpen] = useState(false);
  const [editingBill, setEditingBill] = useState<RecurringRecord | null>(null);
  const [isIncomeModalOpen, setIsIncomeModalOpen] = useState(false);
  const [editingIncome, setEditingIncome] =
    useState<IncomeSourceRecord | null>(null);

  if (state.isLoading) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator size="small" color={colors.primary} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View
        style={[
          styles.viewBar,
          { backgroundColor: colors.surfaceMuted, borderRadius: radius.md },
        ]}
      >
        {(
          [
            { id: "personal", label: "Personal", Icon: User },
            { id: "household", label: "Household", Icon: Users },
          ] as const
        ).map(({ id, label, Icon }) => {
          const active = state.viewMode === id;
          return (
            <TouchableOpacity
              key={id}
              accessibilityRole="button"
              accessibilityLabel={`Switch calendar scope to ${label}`}
              style={[
                styles.viewBtn,
                {
                  backgroundColor: active ? colors.surface : "transparent",
                  borderRadius: radius.sm,
                },
              ]}
              onPress={() => state.setViewMode(id)}
            >
              <Icon
                size={14}
                color={active ? colors.primary : colors.textSecondary}
              />
              <AppText
                variant="caption"
                weight="bold"
                color={active ? "primary" : "textSecondary"}
                style={{ marginLeft: 6 }}
              >
                {label}
              </AppText>
            </TouchableOpacity>
          );
        })}
      </View>

      <View
        style={[
          styles.sectionBar,
          { backgroundColor: colors.surfaceMuted, borderRadius: radius.md },
        ]}
      >
        {(
          [
            { id: "calendar", label: "Calendar" },
            { id: "recurring", label: `Bills (${state.bills.length})` },
            { id: "income", label: `Income (${state.incomeSources.length})` },
          ] as { id: HubSection; label: string }[]
        ).map((tab) => {
          const active = section === tab.id;
          return (
            <TouchableOpacity
              key={tab.id}
              accessibilityRole="button"
              accessibilityLabel={`Open ${tab.label} section`}
              style={[
                styles.sectionBtn,
                {
                  backgroundColor: active ? colors.surface : "transparent",
                  borderRadius: radius.sm,
                },
              ]}
              onPress={() => setSection(tab.id)}
            >
              <AppText
                variant="caption"
                weight="bold"
                color={active ? "primary" : "textSecondary"}
              >
                {tab.label}
              </AppText>
            </TouchableOpacity>
          );
        })}
      </View>

      {state.loadError ? (
        <TouchableOpacity
          accessibilityRole="button"
          onPress={state.loadData}
          style={[
            styles.errorBanner,
            {
              backgroundColor: colors.surface,
              borderColor: colors.warning,
              borderRadius: radius.md,
            },
          ]}
        >
          <RefreshCw size={15} color={colors.warning} />
          <AppText
            variant="caption"
            color="textSecondary"
            style={{ flex: 1, marginLeft: 8 }}
          >
            {state.loadError} Tap to retry.
          </AppText>
        </TouchableOpacity>
      ) : null}

      {section === "calendar" && (
        <View>
          <AppSectionHeader
            title="Financial Calendar"
            actionTitle="+ Planned Event"
            onActionPress={() => {
              setEditingEvent(null);
              setIsEventModalOpen(true);
            }}
          />
          <CalendarProjectionView
            mode={state.displayMode}
            onModeChange={state.setDisplayMode}
            periodLabel={state.periodLabel}
            onStepPeriod={state.handleStepPeriod}
            calendarYear={state.calendarYear}
            calendarMonth={state.calendarMonth}
            selectedDate={state.selectedDate}
            onSelectDate={state.setSelectedDate}
            projection={state.projection}
            events={state.events}
            busyEventId={state.busyEventId}
            onReconcile={state.handleReconcileEvent}
            onEditEvent={(ev) => {
              setEditingEvent(ev);
              setIsEventModalOpen(true);
            }}
            onDeleteEvent={state.handleDeleteEvent}
            onAddPlannedEvent={() => {
              setEditingEvent(null);
              setIsEventModalOpen(true);
            }}
          />
        </View>
      )}

      {section === "recurring" && (
        <RecurringBillsSection
          bills={state.bills}
          totalMonthlyBills={state.totalMonthlyBills}
          busyBillId={state.busyEventId}
          onAddBill={() => {
            setEditingBill(null);
            setIsBillModalOpen(true);
          }}
          onEditBill={(bill) => {
            setEditingBill(bill);
            setIsBillModalOpen(true);
          }}
          onPayBill={state.handlePayBill}
          onDeleteBill={state.handleDeleteBill}
        />
      )}

      {section === "income" && (
        <IncomeSourcesSection
          incomeSources={state.incomeSources}
          onAddIncome={() => {
            setEditingIncome(null);
            setIsIncomeModalOpen(true);
          }}
          onEditIncome={(src) => {
            setEditingIncome(src);
            setIsIncomeModalOpen(true);
          }}
        />
      )}

      <PlannedEventModal
        visible={isEventModalOpen}
        editingEvent={editingEvent}
        defaultDate={state.selectedDate}
        accounts={state.accounts}
        categories={state.categories}
        onClose={() => setIsEventModalOpen(false)}
        onSaved={state.loadData}
      />

      <RecurringBillModal
        visible={isBillModalOpen}
        editingBill={editingBill}
        accounts={state.accounts}
        categories={state.categories}
        onClose={() => setIsBillModalOpen(false)}
        onSaved={state.loadData}
      />

      <IncomeSourceModal
        visible={isIncomeModalOpen}
        editingSource={editingIncome}
        accounts={state.accounts}
        onClose={() => setIsIncomeModalOpen(false)}
        onSaved={state.loadData}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: { marginBottom: 24 },
  loading: {
    paddingVertical: 40,
    alignItems: "center",
    justifyContent: "center",
  },
  viewBar: { flexDirection: "row", padding: 3, marginBottom: 8 },
  viewBtn: {
    flex: 1,
    minHeight: 38,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },
  sectionBar: { flexDirection: "row", padding: 3, marginBottom: 12 },
  sectionBtn: {
    flex: 1,
    minHeight: 38,
    alignItems: "center",
    justifyContent: "center",
  },
  errorBanner: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    padding: 10,
    marginBottom: 12,
  },
});
