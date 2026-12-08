import apiClient from "../core/apiClient";

export interface HouseholdPartnerSummary {
  id: string;
  email: string | null;
  firstName: string | null;
  lastName: string | null;
  displayName: string;
}

export interface HouseholdInviteSummary {
  id: string;
  sharerId: string;
  sharerEmail: string | null;
  sharerName: string | null;
  sharedWithEmail: string;
  status: "pending" | "accepted";
  createdAt: string;
}

export interface HouseholdStatusResponse {
  householdId: string | null;
  partner: HouseholdPartnerSummary | null;
  incomingInvites: HouseholdInviteSummary[];
  sentInvites: HouseholdInviteSummary[];
}

export type JointContributionMode = "equal" | "proportional" | "custom_percentage" | "fixed";

export interface JointTopUpQuery {
  mode?: JointContributionMode;
  myPercentage?: number;
  myFixedAmount?: number;
  partnerFixedAmount?: number;
  month?: number;
  year?: number;
  includeExistingBalance?: boolean;
}

export interface JointTopUpAccount {
  id: string;
  name: string;
  balance: number;
  balanceMinor: number;
}

export interface JointTopUpRecurringBill {
  id: string;
  note: string;
  frequency: string;
  amount: number;
  monthlyEquivalent: number;
  accountId: string;
}

export interface JointTopUpResponse {
  hasPartner: boolean;
  partnerName: string | null;
  contributionMode: JointContributionMode;
  month: number;
  year: number;
  includeExistingBalance: boolean;
  jointAccounts: JointTopUpAccount[];
  totalJointBalance: number;
  totalJointRecurringMonthly: number;
  currentMonthJointSpend: number;
  recommendedTotalTopUp: number;
  myContribution: {
    percentage: number;
    monthlyTarget: number;
    recommendedTopUp: number;
  };
  partnerContribution: {
    name: string | null;
    percentage: number;
    monthlyTarget: number;
    recommendedTopUp: number;
  };
  fundingGap: number;
  surplus: number;
  recurringBills: JointTopUpRecurringBill[];
}

export const HouseholdService = {
  getHousehold: async (): Promise<HouseholdStatusResponse> => {
    return apiClient.get("/household");
  },

  getJointTopUp: async (
    params: JointTopUpQuery = {},
  ): Promise<JointTopUpResponse> => {
    const query = new URLSearchParams();
    if (params.mode) query.set("mode", params.mode);
    if (params.myPercentage !== undefined) {
      query.set("myPercentage", String(params.myPercentage));
    }
    if (params.myFixedAmount !== undefined) {
      query.set("myFixedAmount", String(params.myFixedAmount));
    }
    if (params.partnerFixedAmount !== undefined) {
      query.set("partnerFixedAmount", String(params.partnerFixedAmount));
    }
    if (params.month !== undefined) query.set("month", String(params.month));
    if (params.year !== undefined) query.set("year", String(params.year));
    if (params.includeExistingBalance !== undefined) {
      query.set("includeExistingBalance", String(params.includeExistingBalance));
    }
    const queryString = query.toString();
    return apiClient.get(
      queryString
        ? `/household/joint-topup?${queryString}`
        : "/household/joint-topup",
    );
  },

  invitePartner: async (email: string): Promise<{
    success: boolean;
    household: HouseholdStatusResponse;
  }> => {
    return apiClient.post("/household/invite", { email });
  },

  acceptInvite: async (inviteId: string): Promise<{
    success: boolean;
    household: HouseholdStatusResponse;
  }> => {
    return apiClient.post("/household/accept", { inviteId });
  },

  cancelInvite: async (inviteId: string): Promise<{
    success: boolean;
    household: HouseholdStatusResponse;
  }> => {
    return apiClient.post("/household/cancel", { inviteId });
  },

  unlinkPartner: async (): Promise<{
    success: boolean;
    household: HouseholdStatusResponse;
  }> => {
    return apiClient.delete("/household/unlink");
  },
};
