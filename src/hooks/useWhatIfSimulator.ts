import { useCallback, useEffect, useRef, useState } from "react";
import {
  ForecastAssumptionMode,
  ForecastHorizonMonths,
  ForecastViewMode,
} from "../services/forecast/forecast";
import {
  ConvertScenarioResult,
  CreateScenarioPayload,
  FinancialScenarioRecord,
  FinancialScenarioType,
  ScenarioParameters,
  ScenarioSimulationResult,
  ScenariosService,
} from "../services/scenarios/scenarios";
import { useFinanceRefreshStore } from "../store/useFinanceRefreshStore";

interface ActiveDraftTarget {
  name: string;
  scenarioType: FinancialScenarioType;
  parameters: ScenarioParameters;
}

export function useWhatIfSimulator() {
  const [view, setView] = useState<ForecastViewMode>("personal");
  const [mode, setMode] = useState<ForecastAssumptionMode>("expected");
  const [horizonMonths, setHorizonMonths] =
    useState<ForecastHorizonMonths>(24);

  const [scenarios, setScenarios] = useState<FinancialScenarioRecord[]>([]);
  const [selectedScenarioId, setSelectedScenarioId] = useState<string | null>(
    null,
  );
  const [activeDraft, setActiveDraft] = useState<ActiveDraftTarget | null>(
    null,
  );
  const [simVersion, setSimVersion] = useState<number>(0);
  const [simulation, setSimulation] = useState<ScenarioSimulationResult | null>(
    null,
  );

  const [isLoadingList, setIsLoadingList] = useState<boolean>(true);
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);
  const [isSimulating, setIsSimulating] = useState<boolean>(false);
  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [isConverting, setIsConverting] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const mountedRef = useRef<boolean>(true);
  const listSeqRef = useRef<number>(0);
  const simSeqRef = useRef<number>(0);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  const loadScenarios = useCallback(
    async (options: { pullToRefresh?: boolean } = {}) => {
      const seq = ++listSeqRef.current;
      if (options.pullToRefresh) {
        setIsRefreshing(true);
      } else {
        setIsLoadingList(true);
      }
      setErrorMessage(null);

      try {
        const list = await ScenariosService.getAll(view);
        if (!mountedRef.current || seq !== listSeqRef.current) return;
        setScenarios(Array.isArray(list) ? list : []);
      } catch (err) {
        if (!mountedRef.current || seq !== listSeqRef.current) return;
        console.error("Failed to load scenarios:", err);
        setErrorMessage(
          "We couldn't load your saved scenarios right now. Pull down or tap Retry to try again.",
        );
      } finally {
        if (mountedRef.current && seq === listSeqRef.current) {
          setIsLoadingList(false);
          setIsRefreshing(false);
        }
      }
    },
    [view],
  );

  const runSimulation = useCallback(
    async (
      target:
        | { kind: "saved"; scenarioId: string }
        | { kind: "draft"; draft: ActiveDraftTarget },
    ) => {
      const seq = ++simSeqRef.current;
      setIsSimulating(true);
      setErrorMessage(null);

      try {
        const payload =
          target.kind === "saved"
            ? {
                scenario_id: target.scenarioId,
                view,
                mode,
                months: horizonMonths,
              }
            : {
                name: target.draft.name,
                scenario_type: target.draft.scenarioType,
                parameters: target.draft.parameters,
                view,
                mode,
                months: horizonMonths,
              };

        const result = await ScenariosService.simulate(payload);
        if (!mountedRef.current || seq !== simSeqRef.current) return;
        setSimulation(result);
      } catch (err) {
        if (!mountedRef.current || seq !== simSeqRef.current) return;
        console.error("Failed to simulate scenario:", err);
        setErrorMessage(
          "We couldn't run that What-If simulation right now. Check the inputs and try again.",
        );
      } finally {
        if (mountedRef.current && seq === simSeqRef.current) {
          setIsSimulating(false);
        }
      }
    },
    [view, mode, horizonMonths],
  );

  const simulateSavedScenario = useCallback(
    (scenario: FinancialScenarioRecord) => {
      setSelectedScenarioId(scenario.id);
      setActiveDraft(null);
      setStatusMessage(null);
      setSimVersion((prev) => prev + 1);
    },
    [],
  );

  const simulateDraftPreview = useCallback((draft: ActiveDraftTarget) => {
    setSelectedScenarioId(null);
    setActiveDraft(draft);
    setStatusMessage(null);
    setSimVersion((prev) => prev + 1);
  }, []);

  const saveAndSimulateScenario = useCallback(
    async (
      payload: CreateScenarioPayload,
      editingId?: string | null,
    ): Promise<FinancialScenarioRecord | null> => {
      setIsSaving(true);
      setErrorMessage(null);
      setStatusMessage(null);

      try {
        const saved = editingId
          ? await ScenariosService.update(editingId, payload)
          : await ScenariosService.create(payload);

        if (!mountedRef.current) return null;

        setScenarios((prev) => {
          const filtered = prev.filter((item) => item.id !== saved.id);
          return [saved, ...filtered];
        });
        setSelectedScenarioId(saved.id);
        setActiveDraft(null);
        setSimVersion((prev) => prev + 1);
        setStatusMessage(
          editingId
            ? `Updated "${saved.name}" and refreshed its comparison.`
            : `Saved "${saved.name}" and compared it against your baseline.`,
        );

        return saved;
      } catch (err) {
        if (!mountedRef.current) return null;
        console.error("Failed to save scenario:", err);
        setErrorMessage(
          "We couldn't save this scenario right now. Please check the fields and try again.",
        );
        return null;
      } finally {
        if (mountedRef.current) {
          setIsSaving(false);
        }
      }
    },
    [],
  );

  const deleteScenario = useCallback(
    async (scenarioId: string): Promise<boolean> => {
      setErrorMessage(null);
      setStatusMessage(null);
      try {
        await ScenariosService.delete(scenarioId);
        if (!mountedRef.current) return false;
        setScenarios((prev) => prev.filter((item) => item.id !== scenarioId));
        if (selectedScenarioId === scenarioId) {
          setSelectedScenarioId(null);
          setSimulation(null);
        }
        setStatusMessage("Scenario deleted.");
        return true;
      } catch (err) {
        if (!mountedRef.current) return false;
        console.error("Failed to delete scenario:", err);
        setErrorMessage(
          "We couldn't delete that scenario right now. Please try again.",
        );
        return false;
      }
    },
    [selectedScenarioId],
  );

  const convertScenarioToPlannedEvents = useCallback(
    async (scenarioId: string): Promise<ConvertScenarioResult | null> => {
      setIsConverting(true);
      setErrorMessage(null);
      setStatusMessage(null);

      try {
        const converted = await ScenariosService.convert(scenarioId, {
          confirm: true,
          months: horizonMonths,
        });
        if (!mountedRef.current) return null;

        setScenarios((prev) =>
          prev.map((item) =>
            item.id === converted.scenario.id ? converted.scenario : item,
          ),
        );

        const eventsCount = converted.createdPlannedEvents?.length || 0;
        const debtsCount = converted.createdDebts?.length || 0;
        const parts: string[] = [];
        if (eventsCount > 0) {
          parts.push(
            `${eventsCount} planned ${eventsCount === 1 ? "event" : "events"}`,
          );
        }
        if (debtsCount > 0) {
          parts.push(`${debtsCount} ${debtsCount === 1 ? "debt" : "debts"}`);
        }
        setStatusMessage(
          parts.length > 0
            ? `Converted into ${parts.join(" and ")} in your real schedule.`
            : "Scenario marked as converted.",
        );

        useFinanceRefreshStore.getState().triggerRefresh("calendar");
        setSimVersion((prev) => prev + 1);
        return converted;
      } catch (err) {
        if (!mountedRef.current) return null;
        console.error("Failed to convert scenario:", err);
        setErrorMessage(
          "We couldn't convert this scenario right now. It may already be converted or unavailable.",
        );
        return null;
      } finally {
        if (mountedRef.current) {
          setIsConverting(false);
        }
      }
    },
    [horizonMonths],
  );

  // Single reactive driver re-runs active simulation on control/target changes
  useEffect(() => {
    if (selectedScenarioId) {
      runSimulation({ kind: "saved", scenarioId: selectedScenarioId });
    } else if (activeDraft) {
      runSimulation({ kind: "draft", draft: activeDraft });
    }
  }, [
    view,
    mode,
    horizonMonths,
    selectedScenarioId,
    activeDraft,
    simVersion,
    runSimulation,
  ]);

  const handleRefresh = useCallback(async () => {
    await loadScenarios({ pullToRefresh: true });
    if (selectedScenarioId) {
      await runSimulation({ kind: "saved", scenarioId: selectedScenarioId });
    }
  }, [loadScenarios, selectedScenarioId, runSimulation]);

  const selectedScenario =
    scenarios.find((item) => item.id === selectedScenarioId) || null;

  return {
    view,
    mode,
    horizonMonths,
    scenarios,
    selectedScenario,
    selectedScenarioId,
    simulation,
    isLoadingList,
    isRefreshing,
    isSimulating,
    isSaving,
    isConverting,
    errorMessage,
    statusMessage,
    setView,
    setMode,
    setHorizonMonths,
    loadScenarios,
    simulateSavedScenario,
    simulateDraftPreview,
    saveAndSimulateScenario,
    deleteScenario,
    convertScenarioToPlannedEvents,
    handleRefresh,
  };
}
