import { ref, watch, onMounted } from "vue";
import { useTerminal } from "@/views/welcome/hook";
import { getAssetList, GETPOSITIONLIST } from "@/api/system";
import { useUserStoreHook } from "@/store/modules/user";
import {
  getParameterSetting,
  CANCLECOMMUNICATION,
  GET_TERM_RESULT
} from "@/api/system";
import { ElMessage, ElMessageBox } from "element-plus";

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
      // 选中全部时，currentSelectedPoints 只存 0
      currentSelectedPoints.value = [0];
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

  function executePlan() {
    for (const item of planList.value) {
      handleTrip(item, item.action);
    }
  }

  function handleTrip(row: any, type: "trip" | "close") {
    const username = useUserStoreHook()?.username;
    const SESSIONID = useUserStoreHook()?.SESSIONID;
    const AFN = "5";
    const FN = type === "trip" ? "1" : "2";
    // 如果 POSINDEX 为 0，PN 传 0
    const PN = String(row.POSINDEX === 0 ? 0 : (row.POSINDEX ?? row.DF11));

    sendWithPolling({
      getParamSettingArgs: {
        CMD: "COMMUNICATION",
        TERMINALID: row.TERMINALID ?? row.DF10,
        AFN,
        FN,
        PN,
        PARAMS: "",
        UNAME: username,
        SESSIONID
      },
      TERMINALID: row.TERMINALID ?? row.DF10,
      successMsg: `测量点${PN === "0" ? "全部" : PN}${type === "trip" ? "跳闸" : "合闸"}成功`,
      failMsg: `测量点${PN === "0" ? "全部" : PN}${type === "trip" ? "跳闸" : "合闸"}失败`,
      pollingSuccess: () => {},
      pollingFail: () => {}
    });
  }

  async function sendWithPolling({
    getParamSettingArgs,
    TERMINALID,
    successMsg = "参数下发成功",
    failMsg = "参数下发失败",
    pollingSuccess,
    pollingFail
  }) {
    const res = await getParameterSetting(getParamSettingArgs);

    if (res.CMDRST === "1") {
      ElMessage.error(failMsg + (res.ERRMSG ? `,原因：${res.ERRMSG}` : ""));
      pollingFail && pollingFail(res);
      return;
    }
    if (res.CMDRST === "0" && res.CMDINDEX) {
      let isCanceled = false;
      let dialogClosed = false;
      const CMDINDEX = res.CMDINDEX;
      const interval = 2000;
      const maxTime = 2 * 10 * 1000;
      let elapsed = 0;
      const username = useUserStoreHook()?.username;
      async function pollResult() {
        if (isCanceled || dialogClosed) {
          await CANCLECOMMUNICATION({
            CMD: "CANCLECOMMUNICATION",
            CMDINDEX,
            UNAME: username,
            TERMINALID
          });
          if (isCanceled) ElMessage.info("已取消下发");
          return;
        }
        if (elapsed >= maxTime) {
          await CANCLECOMMUNICATION({
            CMD: "CANCLECOMMUNICATION",
            CMDINDEX,
            UNAME: username,
            TERMINALID
          });
          ElMessage.error("下发超时，已自动取消");
          return;
        }
        const result = await GET_TERM_RESULT({
          CMD: "GET_TERM_RESULT",
          CMDINDEX,
          UNAME: username
        });
        if (result && result.CMDSTATE === "1") {
          ElMessage.success(successMsg);
          pollingSuccess && pollingSuccess(result);
          dialogClosed = true;
          ElMessageBox.close();
          return;
        } else if (result && result.CMDSTATE === "0") {
          elapsed += interval;
          setTimeout(pollResult, interval);
        } else {
          ElMessage.error(failMsg);
          pollingFail && pollingFail(result);
          dialogClosed = true;
          return;
        }
      }

      ElMessageBox({
        title: "提示",
        message: "参数正在下发中，请稍候...",
        showCancelButton: true,
        confirmButtonText: "关闭",
        cancelButtonText: "取消下发",
        closeOnClickModal: false,
        closeOnPressEscape: false,
        beforeClose: (action, instance, done) => {
          if (action === "cancel" || action === "confirm") {
            isCanceled = true;
            dialogClosed = true;
            done();
          }
        }
      })
        .then(() => {
          dialogClosed = true;
        })
        .catch(() => {
          isCanceled = true;
        });
      pollResult();
    }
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
    let hasDuplicate = false;
    for (const point of points) {
      // 如果 point 为 0，代表全部测量点，不显示设备ID
      let df1 = "";
      if (point !== 0) {
        // 从 currentPoints 中查找对应测量点的 DF1
        const detail = currentPoints.value.find(p => p.POSINDEX === point);
        df1 = detail ? detail.DF1 : "";
      }
      if (
        planList.value.some(
          d =>
            d.TERMINALID === terminalId &&
            d.POSINDEX === point &&
            d.action === action
        )
      ) {
        ElMessage.warning(
          `终端${terminalId} 测量点${point === 0 ? "全部" : point}已存在`
        );
        hasDuplicate = true;
        continue;
      }
      planList.value.push({
        DF1: df1,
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
    selectedAction,
    executePlan,
    handleTrip
  };
}
