import React, { useState, useCallback } from "react";
import {
  View,
  StyleSheet,
  TouchableOpacity,
  Alert,
  Modal,
  ActivityIndicator,
} from "react-native";
import { useFocusEffect } from "@react-navigation/native";
//import { supabase } from '../../services/core/supabase';
import { AccountsService } from "../../services/accounts/accounts";
import { AccountTypesService } from "../../services/accounts/accountTypes";
import { Switch } from "react-native";
import {
  Wallet,
  Trash2,
  CreditCard,
  Coins,
  Landmark,
} from "lucide-react-native";
import { useAppTheme } from "../../theme";

import { AppText } from "../ui/AppText";
import { AppButton } from "../ui/AppButton";
import { AppSectionHeader } from "../ui/AppSectionHeader";
import { AmountText } from "../ui/AmountText";
import { EmptyState } from "../ui/EmptyState";
import { Input } from "../ui/Input";

export const AccountsTab = () => {
  const { colors, spacing, radius } = useAppTheme();
  const [accounts, setAccounts] = useState<any[]>([]);
  const [accountTypes, setAccountTypes] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [editingAccount, setEditingAccount] = useState<any>(null);
  const [accName, setAccName] = useState("");
  const [accType, setAccType] = useState("bank");
  const [accBalance, setAccBalance] = useState("");
  const [isJoint, setIsJoint] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const fetchAccounts = useCallback(async () => {
    setIsLoading(true);
    try {
      const data = await AccountsService.getAll();
      setAccounts(data || []);

      const typesData = await AccountTypesService.getAll();
      setAccountTypes(typesData || []);
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      fetchAccounts();
    }, [fetchAccounts]),
  );

  const handleOpenModal = (account: any = null) => {
    setEditingAccount(account);
    setAccName(account ? account.name : "");
    setAccType(account ? account.type || "bank" : "bank");
    setAccBalance(account ? account.balance?.toString() || "0" : "");
    setIsJoint(account ? account.is_joint || false : false);
    setIsModalVisible(true);
  };

  const handleSaveAccount = async () => {
    if (!accName.trim()) {
      Alert.alert("Error", "Name is required");
      return;
    }
    setIsSaving(true);
    try {
      const payload = {
        id: editingAccount?.id,
        name: accName.trim(),
        type: accType,
        balance: parseFloat(accBalance) || 0,
        is_joint: isJoint,
      };
      if (editingAccount) {
        await AccountsService.update(payload);
      } else {
        await AccountsService.create(payload);
      }
      setIsModalVisible(false);
      fetchAccounts();
    } catch {
      Alert.alert("Error", "Failed to save account");
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteAccount = async () => {
    if (!editingAccount) return;
    Alert.alert("Delete Account", `Delete "${editingAccount.name}"?`, [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          setIsSaving(true);
          try {
            await AccountsService.delete({ id: editingAccount.id });
            setIsModalVisible(false);
            fetchAccounts();
          } catch {
            Alert.alert("Error", "Failed to delete account");
          } finally {
            setIsSaving(false);
          }
        },
      },
    ]);
  };

  if (isLoading)
    return (
      <View style={styles.loading}>
        <ActivityIndicator size="small" color={colors.primary} />
      </View>
    );

  return (
    <View style={styles.container}>
      <AppSectionHeader
        title="Your Bank Accounts 🏦"
        actionTitle="+ Account"
        onActionPress={() => handleOpenModal()}
      />
      {accounts.length > 0 ? (
        <View style={styles.grid}>
          {accounts.map((acc) => (
            <TouchableOpacity
              key={acc.id}
              style={[
                styles.card,
                {
                  backgroundColor: colors.surface,
                  borderColor: colors.border,
                  borderRadius: radius.md,
                },
              ]}
              onPress={() => handleOpenModal(acc)}
            >
              <View style={styles.cardHeader}>
                {acc.type === "credit_card" ? (
                  <CreditCard size={18} color={colors.primary} />
                ) : acc.type === "cash" ? (
                  <Coins size={18} color={colors.primary} />
                ) : acc.type === "investment" || acc.type === "isa" ? (
                  <Landmark size={18} color={colors.primary} />
                ) : (
                  <Wallet size={18} color={colors.primary} />
                )}
                <AppText
                  variant="caption"
                  weight="bold"
                  color="textSecondary"
                  style={{ textTransform: "capitalize" }}
                >
                  {acc.type}
                </AppText>
              </View>
              <AppText
                variant="body"
                weight="bold"
                numberOfLines={1}
                style={{ marginTop: spacing.xs }}
              >
                {acc.name}
              </AppText>
              <AmountText
                value={acc.balance}
                weight="bold"
                style={{ marginTop: spacing.xs }}
              />
            </TouchableOpacity>
          ))}
        </View>
      ) : (
        <EmptyState
          title="No accounts"
          description="Link account to monitor liquidity."
          buttonTitle="Link Account"
          onButtonPress={() => handleOpenModal()}
        />
      )}

      <Modal visible={isModalVisible} animationType="slide" transparent={true}>
        <View style={styles.modalOverlay}>
          <View
            style={[
              styles.modalContent,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
          >
            <View style={styles.modalHeader}>
              <AppText variant="sectionTitle" weight="bold">
                {editingAccount ? "Edit Account" : "New Account"}
              </AppText>
              {editingAccount && (
                <TouchableOpacity
                  onPress={handleDeleteAccount}
                  style={{ padding: 4 }}
                >
                  <Trash2 color={colors.danger} size={20} />
                </TouchableOpacity>
              )}
            </View>
            <Input
              label="Account Name"
              placeholder="e.g. Current Account"
              value={accName}
              onChangeText={setAccName}
            />
            <View style={{ marginBottom: spacing.md }}>
              <AppText
                variant="caption"
                weight="bold"
                color="textSecondary"
                style={{ marginBottom: spacing.xs }}
              >
                Type
              </AppText>
              <View style={styles.typeOptions}>
                {(accountTypes.length > 0
                  ? accountTypes.map((t) => t.name)
                  : ["bank", "credit_card", "cash", "investment", "isa", "savings"]
                ).map((t) => (
                  <TouchableOpacity
                    key={t}
                    style={[
                      styles.typeBtn,
                      {
                        backgroundColor:
                          accType === t ? colors.primary : colors.surfaceMuted,
                        borderColor: colors.border,
                        borderRadius: radius.md,
                      },
                    ]}
                    onPress={() => setAccType(t)}
                  >
                    <AppText
                      variant="caption"
                      weight="bold"
                      color={accType === t ? "white" : "textSecondary"}
                      style={{ textTransform: "capitalize" }}
                    >
                      {t}
                    </AppText>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            {/* Is Joint Account Row */}
            <View style={[styles.switchRow, { marginBottom: spacing.md }]}>
              <View style={{ flex: 1, paddingRight: spacing.sm }}>
                <AppText variant="body" weight="semibold">
                  Joint Account 👥
                </AppText>
                <AppText variant="caption" color="textSecondary" style={{ marginTop: 2 }}>
                  Shared 50/50 with your partner for Safe-to-Spend assets and tracking.
                </AppText>
              </View>
              <Switch
                value={isJoint}
                onValueChange={setIsJoint}
                trackColor={{ false: colors.border, true: colors.primary }}
                thumbColor={isJoint ? "#fff" : "#f4f3f4"}
              />
            </View>

            <Input
              label="Current Balance (£)"
              placeholder="0.00"
              keyboardType="numeric"
              value={accBalance}
              onChangeText={setAccBalance}
            />
            <View style={styles.modalButtons}>
              <AppButton
                title="Cancel"
                variant="outline"
                onPress={() => setIsModalVisible(false)}
                style={{ flex: 1, marginRight: spacing.sm }}
              />
              <AppButton
                title={editingAccount ? "Update" : "Create"}
                onPress={handleSaveAccount}
                isLoading={isSaving}
                style={{ flex: 1 }}
              />
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { marginBottom: 20 },
  loading: {
    paddingVertical: 40,
    justifyContent: "center",
    alignItems: "center",
  },
  grid: { flexDirection: "row", flexWrap: "wrap", gap: 12, marginTop: 10 },
  card: { width: "48%", padding: 14, borderWidth: 1 },
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "flex-end",
  },
  modalContent: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    borderWidth: 1,
    padding: 24,
    paddingBottom: 40,
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 20,
  },
  switchRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  typeOptions: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  typeBtn: { paddingVertical: 8, paddingHorizontal: 12, borderWidth: 1 },
  modalButtons: { flexDirection: "row", marginTop: 20 },
});
