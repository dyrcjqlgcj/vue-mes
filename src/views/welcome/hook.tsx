import { ref } from "vue";
import { getTERMINALList, getTERMINALONLINE } from "@/api/system";
import { useUserStoreHook } from "@/store/modules/user";
import { message } from "@/utils/message";

const tableData = ref<any[]>([]);
const stat = ref({
  total: 0,
  online: 0,
  offline: 0,
  normal: 0,
  warning: 0
});

const loading = ref(false);

export function useTerminal() {
  // 获取终端列表
  async function fetchTerminalList() {
    loading.value = true;
    try {
      // 1. 先查 localStorage
      const cacheKey = "TERMINAL_LIST_CACHE";
      const cacheStr = localStorage.getItem(cacheKey);
      if (cacheStr) {
        const cacheData = JSON.parse(cacheStr);
        tableData.value = cacheData || [];
        loading.value = false;
        return;
      }

      // 2. 没有缓存再调接口
      const username = useUserStoreHook()?.username;
      const res = await getTERMINALList({
        CMD: "GETTERMINALLIST",
        UNAME: username
      });
      tableData.value = res.DATA || [];
      // 写入 localStorage
      localStorage.setItem(cacheKey, JSON.stringify(tableData.value));
    } catch {
      message("获取数据失败", { type: "error" });
    }
    loading.value = false;
  }

  // 每分钟刷新在线状态
  async function updateOnlineStatus() {
    const username = useUserStoreHook()?.username;
    const res = await getTERMINALONLINE({
      CMD: "GET_TERMINAL_ONLINE",
      UNAME: username
    });
    // 兼容数组或对象
    let ids: string[] = [];
    if (Array.isArray(res.DATA)) {
      ids = res.DATA.map(String);
    } else if (res.DATA && typeof res.DATA === "object") {
      ids = Object.values(res.DATA).map(String);
    }
    const onlineIds = new Set(ids);
    tableData.value.forEach(item => {
      item.ONLINESTATE = onlineIds.has(String(item.TERMINALID)) ? "1" : "0";
    });
    // 同步 localStorage
    localStorage.setItem(
      "TERMINAL_LIST_CACHE",
      JSON.stringify(tableData.value)
    );
    updateStat();
  }

  // 统计
  function updateStat() {
    stat.value.total = tableData.value.length;
    stat.value.online = tableData.value.filter(
      d => d.ONLINESTATE === "1"
    ).length;
    stat.value.offline = stat.value.total - stat.value.online;
    stat.value.warning = tableData.value.filter(
      d => d.WARNINGSTATE && d.WARNINGSTATE !== "0"
    ).length;
    stat.value.normal = stat.value.total - stat.value.warning;
  }

  return { tableData, stat, fetchTerminalList, updateOnlineStatus };
}
