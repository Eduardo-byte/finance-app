import apiClient from "../core/apiClient";

export type CalendarViewMode = "personal" | "household";

export type PlannedEventType =
  | "income"
  | "direct_debit"
  | "standing_order"
  | "bill"
  | "credit_card_payment"
  | "loan_repayment"
  | "planned_shopping"
  | "fuel"
  | "holiday"
  | "one_off"
  | "savings_contribution"
  | "promo_expiry"
  | "loan_completion";

export type PlannedEventDirection =
  | "inflow"
  | "outflow"
  | "transfer"
  | "milestone";

export type PlannedEventStatus =
  | "planned"
  | "due"
  | "paid"
  | "overdue"
  | "cancelled"
  | "skipped";

export type PlannedEventScope = "private" | "shared" | "household";

export type EventResponsibilityType =
  | "personal"
  | "agreed_responsibility"
  | "reimbursable_split";

export interface CalendarEventRecord {
  id: string;
  isVirtual: boolean;
  user_id?: string;
  account_id: string | null;
  account_name?: string | null;
  category_id?: string | null;
  category_name?: string | null;
  recurring_id?: string | null;
  income_source_id?: string | null;
  debt_id?: string | null;
  reconciled_transaction_id: string | null;
  title: string;
  event_type: PlannedEventType;
  direction: PlannedEventDirection;
  amount_minor: number;
  amount: number;
  due_date: string;
  stored_status?: PlannedEventStatus;
  status: PlannedEventStatus;
  responsibility_type: EventResponsibilityType | string;
  scope: PlannedEventScope | string;
  note?: string | null;
  created_at?: string | null;
}

export interface CalendarProjectionEventItem {
  id: string;
  isVirtual: boolean;
  title: string;
  event_type: PlannedEventType;
  direction: PlannedEventDirection;
  amount_minor: number;
  amount: number;
  due_date: string;
  status: PlannedEventStatus;
  scope: string;
  responsibility_type: string;
  account_id: string | null;
  reconciled_transaction_id: string | null;
}

export interface CalendarProjectionDay {
  date: string;
  isToday: boolean;
  isPast: boolean;
  openingBalanceMinor: number;
  openingBalance: number;
  inflowMinor: number;
  inflow: number;
  outflowMinor: number;
  outflow: number;
  netChangeMinor: number;
  netChange: number;
  projectedBalanceMinor: number;
  projectedBalance: number;
  belowBuffer: boolean;
  isNegative: boolean;
  events: CalendarProjectionEventItem[];
}

export interface CalendarProjectionResult {
  viewMode: CalendarViewMode;
  from: string;
  to: string;
  todayDate: string;
  startingBalanceMinor: number;
  startingBalance: number;
  openingBalanceMinor: number;
  openingBalance: number;
  endingBalanceMinor: number;
  endingBalance: number;
  minimumSafeBufferMinor: number;
  minimumSafeBuffer: number;
  lowestBalanceMinor: number;
  lowestBalance: number;
  lowestBalanceDate: string;
  belowBufferDaysCount: number;
  firstBelowBufferDate: string | null;
  negativeBalanceDaysCount: number;
  firstNegativeBalanceDate: string | null;
  overdueUnpaidMinor: number;
  overdueUnpaid: number;
  overdueUnpaidCount: number;
  totalScheduledInflowMinor: number;
  totalScheduledInflow: number;
  totalScheduledOutflowMinor: number;
  totalScheduledOutflow: number;
  days: CalendarProjectionDay[];
}

export interface CalendarEventsQuery {
  from?: string;
  to?: string;
  view?: CalendarViewMode;
  status?: PlannedEventStatus;
  event_type?: PlannedEventType;
  include_materialized?: boolean;
}

export interface CreatePlannedEventPayload {
  title: string;
  due_date: string;
  event_type?: PlannedEventType;
  direction?: PlannedEventDirection;
  amount?: number;
  account_id?: string | null;
  category_id?: string | null;
  status?: PlannedEventStatus;
  responsibility_type?: EventResponsibilityType;
  scope?: PlannedEventScope;
  note?: string | null;
}

export interface UpdatePlannedEventPayload extends Partial<CreatePlannedEventPayload> {
  id: string;
}

export interface ReconcilePlannedEventPayload {
  transaction_id?: string;
  create_transaction?: boolean;
  account_id?: string;
  amount?: number;
  date?: string;
  note?: string;
}

export interface ReconcilePlannedEventResponse {
  event: CalendarEventRecord;
  transaction: Record<string, unknown> | null;
  createdTransaction: boolean;
}

export const CalendarService = {
  getEvents: async (
    params: CalendarEventsQuery = {},
  ): Promise<CalendarEventRecord[]> => {
    const query = new URLSearchParams();
    if (params.from) query.set("from", params.from);
    if (params.to) query.set("to", params.to);
    if (params.view) query.set("view", params.view);
    if (params.status) query.set("status", params.status);
    if (params.event_type) query.set("event_type", params.event_type);
    if (params.include_materialized !== undefined) {
      query.set("include_materialized", String(params.include_materialized));
    }
    const qs = query.toString();
    return apiClient.get(qs ? `/calendar/events?${qs}` : "/calendar/events");
  },

  getProjection: async (params: {
    from: string;
    to: string;
    view?: CalendarViewMode;
  }): Promise<CalendarProjectionResult> => {
    const query = new URLSearchParams({
      from: params.from,
      to: params.to,
      view: params.view ?? "personal",
    });
    return apiClient.get(`/calendar/projection?${query.toString()}`);
  },

  createEvent: async (
    payload: CreatePlannedEventPayload,
  ): Promise<CalendarEventRecord> => {
    return apiClient.post("/calendar/events", payload);
  },

  updateEvent: async (
    payload: UpdatePlannedEventPayload,
  ): Promise<CalendarEventRecord> => {
    const { id, ...body } = payload;
    return apiClient.put(`/calendar/events/${encodeURIComponent(id)}`, body);
  },

  deleteEvent: async (id: string): Promise<{ success: boolean }> => {
    return apiClient.delete(`/calendar/events/${encodeURIComponent(id)}`);
  },

  reconcileEvent: async (
    id: string,
    payload: ReconcilePlannedEventPayload = {},
  ): Promise<ReconcilePlannedEventResponse> => {
    return apiClient.post(
      `/calendar/events/${encodeURIComponent(id)}/reconcile`,
      payload,
    );
  },
};
