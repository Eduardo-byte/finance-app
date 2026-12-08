import React, { useEffect, useState } from "react";
import {
  Alert,
  Modal,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  View,
} from "react-native";
import { Info, X } from "lucide-react-native";
import { AccountRecord } from "../../services/accounts/accounts";
import {
  CalendarEventRecord,
  CalendarService,
  EventResponsibilityType,
  PlannedEventDirection,
  PlannedEventScope,
  PlannedEventStatus,
  PlannedEventType,
} from "../../services/calendar/calendar";
import { CategoryRecord } from "../../services/categories/categories";
import { useFinanceRefreshStore } from "../../store/useFinanceRefreshStore";
import {
  getEventTypeMeta,
  getTodayLocalIso,
  PLANNED_EVENT_TYPES,
  validateAndBuildPlannedEventPayload,
} from "../../utils/calendarMetrics";
import { useAppTheme } from "../../theme";
import { AppButton } from "../ui/AppButton";
import { AppText } from "../ui/AppText";
import { ChipOptionGroup } from "../ui/ChipOptionGroup";
import { Input } from "../ui/Input";

interface PlannedEventModalProps {
  visible: boolean;
  editingEvent: CalendarEventRecord | null;
  defaultDate: string;
  accounts: AccountRecord[];
  categories: CategoryRecord[];
  onClose: () => void;
  onSaved: () => void;
}

export const PlannedEventModal = ({
  visible,
  editingEvent,
  defaultDate,
  accounts,
  categories,
  onClose,
  onSaved,
}: PlannedEventModalProps) => {
  const { colors, spacing, radius } = useAppTheme();

  const [title, setTitle] = useState("");
  const [eventType, setEventType] = useState<PlannedEventType>("one_off");
  const [direction, setDirection] = useState<PlannedEventDirection>("outflow");
  const [amount, setAmount] = useState("");
  const [dueDate, setDueDate] = useState(defaultDate || getTodayLocalIso());
  const [status, setStatus] = useState<PlannedEventStatus>("planned");
  const [accountId, setAccountId] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [responsibilityType, setResponsibilityType] =
    useState<EventResponsibilityType>("personal");
  const [scope, setScope] = useState<PlannedEventScope>("shared");
  const [note, setNote] = useState("");
  const [validationError, setValidationError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (!visible) return;
    setValidationError(null);
    if (editingEvent) {
      setTitle(editingEvent.title || "");
      setEventType(editingEvent.event_type || "one_off");
      setDirection(editingEvent.direction || "outflow");
      setAmount(
        editingEvent.amount !== undefined && editingEvent.amount !== null
          ? String(editingEvent.amount)
          : "",
      );
      setDueDate(editingEvent.due_date || getTodayLocalIso());
      setStatus(editingEvent.status || "planned");
      setAccountId(editingEvent.account_id || "");
      setCategoryId(editingEvent.category_id || "");
      setResponsibilityType(
        (editingEvent.responsibility_type as EventResponsibilityType) ||
          "personal",
      );
      setScope((editingEvent.scope as PlannedEventScope) || "shared");
      setNote(editingEvent.note || "");
    } else {
      setTitle("");
      setEventType("one_off");
      setDirection("outflow");
      setAmount("");
      setDueDate(defaultDate || getTodayLocalIso());
      setStatus("planned");
      setAccountId(accounts[0]?.id || "");
      setCategoryId("");
      setResponsibilityType("personal");
      setScope("shared");
      setNote("");
    }
  }, [visible, editingEvent, defaultDate, accounts]);

  const handleSelectEventType = (nextType: PlannedEventType) => {
    setEventType(nextType);
    setDirection(getEventTypeMeta(nextType).defaultDirection);
  };

  const handleSave = async () => {
    const result = validateAndBuildPlannedEventPayload({
      title,
      event_type: eventType,
      direction,
      amount,
      due_date: dueDate,
      status,
      account_id: accountId,
      category_id: categoryId,
      responsibility_type: responsibilityType,
      scope,
      note,
    });

    if (result.error || !result.payload) {
      setValidationError(result.error || "Please check your event details.");
      return;
    }

    setValidationError(null);
    setIsSaving(true);
    try {
      if (editingEvent) {
        await CalendarService.updateEvent({
          id: editingEvent.id,
          ...result.payload,
        });
      } else {
        await CalendarService.createEvent(result.payload);
      }
      useFinanceRefreshStore.getState().triggerRefresh();
      onSaved();
      onClose();
    } catch (error) {
      const msg =
        error instanceof Error && error.message
          ? error.message
          : "We couldn't save this planned event right now.";
      setValidationError(msg);
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = () => {
    if (!editingEvent) return;
    Alert.alert(
      "Delete Planned Event",
      `Remove "${editingEvent.title}" from your financial calendar?`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            setIsSaving(true);
            try {
              await CalendarService.deleteEvent(editingEvent.id);
              useFinanceRefreshStore.getState().triggerRefresh();
              onSaved();
              onClose();
            } catch (error) {
              Alert.alert(
                "Could not delete",
                error instanceof Error
                  ? error.message
                  : "Please try again in a moment.",
              );
            } finally {
              setIsSaving(false);
            }
          },
        },
      ],
    );
  };

  return (
    <Modal visible={visible} animationType="slide" transparent>
      <View style={styles.overlay}>
        <View
          style={[
            styles.sheet,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
        >
          <View style={styles.header}>
            <AppText variant="sectionTitle" weight="bold">
              {editingEvent ? "Edit Planned Event" : "New Planned Event"}
            </AppText>
            <TouchableOpacity
              accessibilityRole="button"
              accessibilityLabel="Close planned event modal"
              onPress={onClose}
              style={styles.closeBtn}
            >
              <X size={20} color={colors.textSecondary} />
            </TouchableOpacity>
          </View>

          <ScrollView showsVerticalScrollIndicator={false}>
            <View
              style={[
                styles.infoBanner,
                {
                  backgroundColor: colors.primary + "12",
                  borderRadius: radius.md,
                },
              ]}
            >
              <Info size={16} color={colors.primary} />
              <AppText
                variant="caption"
                color="textSecondary"
                style={{ flex: 1, marginLeft: 8 }}
              >
                Planned events update your future calendar projection without
                changing today&apos;s bank balance until you mark them paid.
              </AppText>
            </View>

            {validationError ? (
              <View
                style={[
                  styles.errorBox,
                  {
                    backgroundColor: colors.danger + "14",
                    borderColor: colors.danger,
                    borderRadius: radius.md,
                  },
                ]}
              >
                <AppText variant="caption" style={{ color: colors.danger }}>
                  {validationError}
                </AppText>
              </View>
            ) : null}

            <Input
              label="Event Title"
              placeholder="e.g. Annual Car MOT, Flight Deposit, Bonus"
              value={title}
              onChangeText={setTitle}
            />

            <View style={styles.twoCol}>
              <View style={{ flex: 1 }}>
                <Input
                  label="Amount (£)"
                  placeholder="0.00"
                  keyboardType="decimal-pad"
                  value={amount}
                  onChangeText={setAmount}
                />
              </View>
              <View style={{ flex: 1 }}>
                <Input
                  label="Due Date (YYYY-MM-DD)"
                  placeholder="2026-12-20"
                  value={dueDate}
                  onChangeText={setDueDate}
                />
              </View>
            </View>

            <ChipOptionGroup<PlannedEventType>
              label="Event Type"
              options={PLANNED_EVENT_TYPES.map((item) => ({
                value: item.value,
                label: item.shortLabel,
              }))}
              selectedValue={eventType}
              onSelect={handleSelectEventType}
            />

            <ChipOptionGroup<PlannedEventDirection>
              label="Cash Flow Direction"
              options={[
                { value: "outflow", label: "Outflow" },
                { value: "inflow", label: "Inflow" },
                { value: "transfer", label: "Transfer" },
                { value: "milestone", label: "Milestone" },
              ]}
              selectedValue={direction}
              onSelect={setDirection}
            />

            {accounts.length > 0 ? (
              <ChipOptionGroup<string>
                label="Linked Account"
                options={[
                  { value: "", label: "No Account" },
                  ...accounts.map((acc) => ({ value: acc.id, label: acc.name })),
                ]}
                selectedValue={accountId}
                onSelect={setAccountId}
              />
            ) : null}

            {categories.length > 0 ? (
              <ChipOptionGroup<string>
                label="Category (Optional)"
                options={[
                  { value: "", label: "None" },
                  ...categories.slice(0, 10).map((cat) => ({
                    value: cat.id,
                    label: cat.name,
                  })),
                ]}
                selectedValue={categoryId}
                onSelect={setCategoryId}
              />
            ) : null}

            <ChipOptionGroup<EventResponsibilityType>
              label="Couple Responsibility"
              options={[
                { value: "personal", label: "Personal" },
                { value: "agreed_responsibility", label: "Agreed Bill" },
                { value: "reimbursable_split", label: "Reimbursable" },
              ]}
              selectedValue={responsibilityType}
              onSelect={setResponsibilityType}
            />

            <ChipOptionGroup<PlannedEventScope>
              label="Visibility Scope"
              options={[
                { value: "shared", label: "Shared" },
                { value: "household", label: "Household" },
                { value: "private", label: "Private" },
              ]}
              selectedValue={scope}
              onSelect={setScope}
            />

            <View style={{ marginTop: spacing.md }}>
              <Input
                label="Notes (Optional)"
                placeholder="Reminder details or reference"
                value={note}
                onChangeText={setNote}
              />
            </View>

            <View style={styles.footerButtons}>
              <AppButton
                title="Cancel"
                variant="outline"
                onPress={onClose}
                style={{ flex: 1, marginRight: 8 }}
              />
              <AppButton
                title={editingEvent ? "Save Changes" : "Add Event"}
                onPress={handleSave}
                isLoading={isSaving}
                style={{ flex: 1 }}
              />
            </View>

            {editingEvent ? (
              <AppButton
                title="Delete Event"
                variant="danger"
                onPress={handleDelete}
                disabled={isSaving}
                style={{ marginTop: 10 }}
              />
            ) : null}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "flex-end",
  },
  sheet: {
    maxHeight: "90%",
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    borderWidth: 1,
    padding: 20,
    paddingBottom: 34,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 14,
  },
  closeBtn: {
    minWidth: 44,
    minHeight: 44,
    alignItems: "center",
    justifyContent: "center",
  },
  infoBanner: {
    flexDirection: "row",
    alignItems: "center",
    padding: 10,
    marginBottom: 12,
  },
  errorBox: {
    borderWidth: 1,
    padding: 10,
    marginBottom: 12,
  },
  twoCol: { flexDirection: "row", gap: 10 },
  footerButtons: { flexDirection: "row", marginTop: 16 },
});
