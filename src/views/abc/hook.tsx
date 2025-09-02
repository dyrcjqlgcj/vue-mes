import { ref, watch, onMounted } from "vue";
import { useTerminal } from "@/views/welcome/hook";
import { getAssetList, GETPOSITIONLIST } from "@/api/system";
import { useUserStoreHook } from "@/store/modules/user";
import { ElMessage } from "element-plus";

export function useControl() {
  const addMode = ref<"terminal" | "device">("terminal");
  const filter = ref({ KEYWORD: "" });

  // 终端相关
  const { tableData: terminalList, fetchTerminalList } = useTerminal();
  const selectedAction = ref<Record<string, "trip" | "close">>({});
  const selectedPoints = ref<Record<string, number[]>>({});
  const selectPointsDialogVisible = ref(false);
  const currentTerminal = ref<any>(null);
  const currentPoints = ref<any[]>([]);
  const currentSelectedPoints = ref<number[]>([]);
  const selectAllPoints = ref(false);

  async function openSelectPoints(row: any) {
    currentTerminal.value = row;
    selectAllPoints.value = false;
    currentSelectedPoints.value = [];
    const res = await GETPOSITIONLIST({
      CMD: "GETPOSITIONLIST",
      UNAME: useUserStoreHook().username,
      TERMINALSYSID: row.SYSID
    });
    currentPoints.value = res.DATA || [];
    selectPointsDialogVisible.value = true;
  }

  function toggleSelectAllPoints(val: boolean) {
    if (val) {
      currentSelectedPoints.value = currentPoints.value.map(p => p.POSINDEX);
    } else {
      currentSelectedPoints.value = [];
    }
  }

  function confirmSelectPoints() {
    selectedPoints.value[currentTerminal.value.TERMINALID] = [
      ...currentSelectedPoints.value
    ];
    selectPointsDialogVisible.value = false;
  }

  // 设备相关
  const deviceList = ref<any[]>([]);
  async function fetchDevices() {
    let assetList = [];
    const cache = localStorage.getItem("ASSET_LIST_CACHE");
    if (cache) {
      assetList = JSON.parse(cache);
    } else {
      const res = await getAssetList({
        CMD: "GETASSETLIST",
        UNAME: useUserStoreHook().username
      });
      assetList = res.DATA || [];
      localStorage.setItem("ASSET_LIST_CACHE", JSON.stringify(assetList));
    }
    deviceList.value = assetList;
    doFilter();
  }
  function refreshDevices() {
    localStorage.removeItem("ASSET_LIST_CACHE");
    fetchDevices();
  }
  function refreshTerminals() {
    localStorage.removeItem("TERMINAL_LIST_CACHE");
    fetchTerminalList();
  }

  // 过滤
  const filteredTerminalList = ref<any[]>([]);
  const filteredList = ref<any[]>([]);
  function doFilter() {
    const keyword = filter.value.KEYWORD?.trim();
    if (addMode.value === "terminal") {
      filteredTerminalList.value = !keyword
        ? terminalList.value
        : terminalList.value.filter(row =>
            [row.TERMINALID, row.TERMINALNAME].some(
              v => v && v.toString().includes(keyword)
            )
          );
    } else {
      filteredList.value = !keyword
        ? deviceList.value
        : deviceList.value.filter(d =>
            [d.DF1, d.DF2, d.DF10, d.DF11, d.TERMINALID, d.TERMINALNAME].some(
              v => v && v.toString().includes(keyword)
            )
          );
    }
  }

  // 方案相关
  const planList = ref<any[]>([]);
  const planName = ref("");
  const selectedPlan = ref("");
  const planOptions = ref<{ name: string; list: any[] }[]>([]);
  const PLAN_CACHE_KEY = "CONTROL_PLAN_LIST";

  function addTerminalToPlan(row: any) {
    const terminalId = row.TERMINALID;
    const points = selectedPoints.value[terminalId];
    const action = selectedAction.value[terminalId];
    if (!points || points.length === 0 || !action) return;
    const pointDetails = currentPoints.value;
    let hasDuplicate = false;
    for (const point of points) {
      const detail = pointDetails.find(p => p.POSINDEX === point);
      if (
        planList.value.some(
          d =>
            d.TERMINALID === terminalId &&
            d.POSINDEX === point &&
            d.action === action
        )
      ) {
        ElMessage.warning(`终端${terminalId} 测量点${point}已存在`);
        hasDuplicate = true;
        continue;
      }
      planList.value.push({
        DF1: detail ? detail.DF1 : "",
        TERMINALID: terminalId,
        POSINDEX: point,
        action
      });
    }
    if (!hasDuplicate) ElMessage.success("已加入方案");
  }

  function addDeviceToPlan(row: any) {
    if (!row.DF10 || !row.DF11) return;
    if (
      !planList.value.some(
        d =>
          d.TERMINALID === row.DF10 &&
          d.POSINDEX === row.DF11 &&
          d.action === (row.action || "trip")
      )
    ) {
      planList.value.push({
        DF1: row.DF1,
        TERMINALID: row.DF10,
        POSINDEX: row.DF11,
        action: row.action || "trip"
      });
      ElMessage.success("已加入方案");
    }
  }

  function removeFromPlan(row: any) {
    planList.value = planList.value.filter(
      d =>
        !(
          d.TERMINALID === row.TERMINALID &&
          d.POSINDEX === row.POSINDEX &&
          d.action === row.action
        )
    );
  }

  function savePlan() {
    if (!planName.value || !planList.value.length) return;
    const cache = localStorage.getItem(PLAN_CACHE_KEY);
    let arr = cache ? JSON.parse(cache) : [];
    arr = arr.filter(p => p.name !== planName.value);
    arr.push({ name: planName.value, list: planList.value });
    localStorage.setItem(PLAN_CACHE_KEY, JSON.stringify(arr));
    ElMessage.success("方案已保存");
    loadPlanOptions();
  }
  function loadPlanOptions() {
    const cache = localStorage.getItem(PLAN_CACHE_KEY);
    planOptions.value = cache ? JSON.parse(cache) : [];
  }
  function loadPlan(name: string) {
    const plan = planOptions.value.find(p => p.name === name);
    if (plan) {
      planList.value = JSON.parse(JSON.stringify(plan.list));
      planName.value = plan.name;
    }
  }
  function deletePlan() {
    const cache = localStorage.getItem(PLAN_CACHE_KEY);
    let arr = cache ? JSON.parse(cache) : [];
    arr = arr.filter(p => p.name !== selectedPlan.value);
    localStorage.setItem(PLAN_CACHE_KEY, JSON.stringify(arr));
    ElMessage.success("方案已删除");
    selectedPlan.value = "";
    planName.value = "";
    planList.value = [];
    loadPlanOptions();
  }

  watch(terminalList, doFilter, { immediate: true });
  watch(deviceList, doFilter, { immediate: true });
  watch(addMode, doFilter);

  onMounted(() => {
    fetchDevices();
    fetchTerminalList();
    loadPlanOptions();
  });

  return {
    addMode,
    filter,
    terminalList,
    filteredTerminalList,
    deviceList,
    filteredList,
    planList,
    planName,
    selectedPlan,
    planOptions,
    fetchTerminalList,
    fetchDevices,
    refreshDevices,
    refreshTerminals,
    doFilter,
    addTerminalToPlan,
    addDeviceToPlan,
    removeFromPlan,
    savePlan,
    loadPlanOptions,
    loadPlan,
    deletePlan,
    openSelectPoints,
    toggleSelectAllPoints,
    confirmSelectPoints,
    selectPointsDialogVisible,
    currentPoints,
    currentSelectedPoints,
    selectAllPoints,
    selectedPoints,
    selectedAction
  };
}
