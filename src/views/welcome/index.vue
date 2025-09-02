<template>
  <div class="terminal-layout">
    <div class="terminal-header">
      <span
        class="stat-item total"
        :class="{ active: filterType === 'all' }"
        @click="setFilter('all')"
      >
        终端总数：<b>{{ stat.total }}</b>
      </span>
      <span
        class="stat-item online"
        :class="{ active: filterType === 'online' }"
        @click="setFilter('online')"
      >
        在线：<b>{{ stat.online }}</b>
      </span>
      <span
        class="stat-item offline"
        :class="{ active: filterType === 'offline' }"
        @click="setFilter('offline')"
      >
        离线：<b>{{ stat.offline }}</b>
      </span>
      <span
        class="stat-item normal"
        :class="{ active: filterType === 'normal' }"
        @click="setFilter('normal')"
      >
        正常：<b>{{ stat.normal }}</b>
      </span>
      <span
        class="stat-item warning"
        :class="{ active: filterType === 'warning' }"
        @click="setFilter('warning')"
      >
        故障：<b>{{ stat.warning }}</b>
      </span>
      <el-input
        v-model="terminalIdFilter"
        placeholder="输入终端编号筛选"
        size="small"
        style="width: 180px; margin-right: 12px"
        clearable
      />
      <el-button
        size="small"
        class="refresh-btn"
        type="primary"
        icon="el-icon-refresh"
        @click="() => refreshTerminals(true)"
      >
        刷新
      </el-button>
    </div>
    <div class="terminal-content">
      <div class="terminal-table">
        <el-table
          :data="pagedData"
          height="calc(100vh - 100px)"
          border
          :row-class-name="rowClassName"
          @row-click="handleRowClick"
        >
          <el-table-column label="行号" width="60" align="center">
            <template #default="scope">
              {{ (currentPage - 1) * pageSize + scope.$index + 1 }}
            </template>
          </el-table-column>
          <el-table-column label="是否在线" width="100" align="center">
            <template #default="{ row }">
              <span
                :style="{
                  color: row.ONLINESTATE === '1' ? '#5de917' : 'gray',
                  fontSize: '22px',
                  verticalAlign: 'middle',
                  marginRight: '6px'
                }"
              >
                ●
              </span>
              <span
                :style="{
                  color: row.ONLINESTATE === '1' ? '#5de917' : 'gray',
                  fontWeight: 'bold'
                }"
              >
                {{ row.ONLINESTATE === "1" ? "在线" : "离线" }}
              </span>
            </template>
          </el-table-column>
          <el-table-column
            prop="TERMINALID"
            label="终端编号"
            width="120"
            align="center"
          />
          <!-- <el-table-column prop="TERMINALNAME" label="终端名称" width="150" />
          <el-table-column prop="LONGITUDE" label="经度" width="100" />
          <el-table-column prop="LATITUDE" label="纬度" width="100" /> -->
          <el-table-column label="故障" width="80" align="center">
            <template #default="{ row }">
              <span
                v-if="row.WARNINGSTATE && row.WARNINGSTATE !== '0'"
                style="font-weight: bold; color: red"
              >
                有
              </span>
              <span v-else>无</span>
            </template>
          </el-table-column>
          <el-table-column label="详情" width="80" align="center">
            <template #default="{ row }">
              <el-button type="primary" link @click="showDetail(row)">
                详情
              </el-button>
            </template>
          </el-table-column>
        </el-table>

        <el-pagination
          v-model:current-page="currentPage"
          :page-size="pageSize"
          :total="tableData.length"
          layout="prev, pager, next, jumper"
          style="margin: 0 0 12px"
        />

        <el-dialog v-model="detailVisible" title="终端详细信息" width="500px">
          <div v-if="detailRow">
            <div>终端名称：{{ detailRow.TERMINALNAME }}</div>
            <div>终端编号：{{ detailRow.TERMINALID }}</div>
            <div>经度：{{ detailRow.LONGITUDE }}</div>
            <div>纬度：{{ detailRow.LATITUDE }}</div>
            <div style="margin-top: 12px; font-weight: bold">终端告警：</div>
            <div>
              <span
                v-for="item in parseWarningState(
                  detailRow.WARNINGSTATE,
                  detailRow.MPOSCOUNT
                ).terminal.filter(i => i.value === 1)"
                :key="item.label"
                style="margin-right: 8px; color: red"
              >
                {{ item.label }}异常
              </span>
              <span
                v-if="
                  parseWarningState(
                    detailRow.WARNINGSTATE,
                    detailRow.MPOSCOUNT
                  ).terminal.every(i => i.value === 0)
                "
              >
                无
              </span>
            </div>
            <div style="margin-top: 12px; font-weight: bold">测量点告警：</div>
            <div
              v-for="point in parseWarningState(
                detailRow.WARNINGSTATE,
                detailRow.MPOSCOUNT
              ).points"
              :key="point.index"
            >
              <span
                v-for="(idx, i) in point.status
                  .map((v, idx) => (v === 1 ? idx : -1))
                  .filter(idx => idx !== -1)"
                :key="i"
                style="margin-right: 6px; color: red"
              >
                测量点{{ point.index }}
                {{ ["过流", "网络", "电源", "485通讯"][idx] }}异常
              </span>
            </div>
            <div style="margin-top: 12px; font-weight: bold">终端操作：</div>
            <div>
              <el-button type="danger" size="small" @click="handleTripAll">
                总跳闸
              </el-button>
              <el-button type="success" size="small" @click="handleCloseAll">
                总合闸
              </el-button>
            </div>
            <div
              v-for="point in detailPoints"
              :key="point.POSINDEX"
              style="margin-top: 8px"
            >
              <span>测量点编号：{{ point.POSINDEX }}</span>
              <el-button type="danger" size="small" @click="handleTrip(point)">
                跳闸
              </el-button>
              <el-button
                type="success"
                size="small"
                @click="handleClose(point)"
              >
                合闸
              </el-button>
            </div>
          </div>
        </el-dialog>
      </div>
      <div class="terminal-map">
        <TerminalMap
          :devices="pagedData"
          :selectedId="selectedTerminalId"
          @select="handleMapSelect"
        />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onBeforeUnmount } from "vue";
import { useTerminal } from "./hook";
import TerminalMap from "./TerminalMap.vue";
import {
  GETPOSITIONLIST,
  getParameterSetting,
  CANCLECOMMUNICATION,
  GET_TERM_RESULT
} from "@/api/system";
import { useUserStoreHook } from "@/store/modules/user";
import { ElMessage, ElMessageBox } from "element-plus";

const { tableData, stat, fetchTerminalList, updateOnlineStatus } =
  useTerminal();
const selectedTerminalId = ref<string | number | null>(null);
const detailVisible = ref(false);
const detailRow = ref<any>(null);
const pageSize = ref(20);
const currentPage = ref(1);
const terminalIdFilter = ref("");
const detailPoints = ref<any[]>([]);

const username = useUserStoreHook()?.username;
const SESSIONID = useUserStoreHook()?.SESSIONID;

const filterType = ref<"all" | "online" | "offline" | "normal" | "warning">(
  "all"
);

const filteredData = computed(() => {
  let data = tableData.value;
  // 终端编号筛选
  if (terminalIdFilter.value.trim()) {
    data = data.filter(d =>
      String(d.TERMINALID).includes(terminalIdFilter.value.trim())
    );
  }
  switch (filterType.value) {
    case "online":
      return data.filter(d => d.ONLINESTATE === "1");
    case "offline":
      return data.filter(d => d.ONLINESTATE !== "1");
    case "normal":
      return data.filter(d => !d.WARNINGSTATE || d.WARNINGSTATE === "0");
    case "warning":
      return data.filter(d => d.WARNINGSTATE && d.WARNINGSTATE !== "0");
    default:
      return data;
  }
});

const pagedData = computed(() => {
  const start = (currentPage.value - 1) * pageSize.value;
  return filteredData.value.slice(start, start + pageSize.value);
});

// 切换筛选时重置页码
function setFilter(type: typeof filterType.value) {
  filterType.value = type;
  currentPage.value = 1;
}

async function showDetail(row: any) {
  detailRow.value = row;
  detailVisible.value = true;
  const res = await GETPOSITIONLIST({
    CMD: "GETPOSITIONLIST",
    UNAME: username,
    TERMINALSYSID: row.SYSID
  });
  detailPoints.value = res.DATA || [];
}
let onlineTimer: ReturnType<typeof setInterval> | null = null;

// 跳闸/合闸操作方法
function handleTrip(point) {
  sendWithPolling({
    getParamSettingArgs: {
      CMD: "COMMUNICATION",
      TERMINALID: detailRow.value.TERMINALID,
      AFN: "5",
      FN: "1", // 跳闸
      PN: String(point.POSINDEX),
      PARAMS: "",
      UNAME: username,
      SESSIONID: SESSIONID
    },
    TERMINALID: detailRow.value.TERMINALID,
    successMsg: `测量点${point.POSINDEX}跳闸成功`,
    failMsg: `测量点${point.POSINDEX}跳闸失败`,
    pollingSuccess: () => {},
    pollingFail: () => {}
  });
}
function handleClose(point) {
  sendWithPolling({
    getParamSettingArgs: {
      CMD: "COMMUNICATION",
      TERMINALID: detailRow.value.TERMINALID,
      AFN: "5",
      FN: "2", // 合闸
      PN: String(point.POSINDEX),
      PARAMS: "",
      UNAME: username,
      SESSIONID: SESSIONID
    },
    TERMINALID: detailRow.value.TERMINALID,
    successMsg: `测量点${point.POSINDEX}合闸成功`,
    failMsg: `测量点${point.POSINDEX}合闸失败`,
    pollingSuccess: () => {},
    pollingFail: () => {}
  });
}
function handleTripAll() {
  sendWithPolling({
    getParamSettingArgs: {
      CMD: "COMMUNICATION",
      TERMINALID: detailRow.value.TERMINALID,
      AFN: "5",
      FN: "1", // 跳闸
      PN: "0",
      PARAMS: "",
      UNAME: username,
      SESSIONID: SESSIONID
    },
    TERMINALID: detailRow.value.TERMINALID,
    successMsg: `总跳闸成功`,
    failMsg: `总跳闸失败`,
    pollingSuccess: () => {},
    pollingFail: () => {}
  });
}
function handleCloseAll() {
  sendWithPolling({
    getParamSettingArgs: {
      CMD: "COMMUNICATION",
      TERMINALID: detailRow.value.TERMINALID,
      AFN: "5",
      FN: "2", // 合闸
      PN: "0",
      PARAMS: "",
      UNAME: username,
      SESSIONID: SESSIONID
    },
    TERMINALID: detailRow.value.TERMINALID,
    successMsg: `总合闸成功`,
    failMsg: `总合闸失败`,
    pollingSuccess: () => {},
    pollingFail: () => {}
  });
}

function handleMapSelect(id: string | number) {
  selectedTerminalId.value = id;
}

/**
 * 通用下发并轮询状态方法
 * @param {Object} options
 *   - getParamSettingArgs: getParameterSetting参数
 *   - successMsg: 成功提示
 *   - failMsg: 失败提示
 *   - pollingSuccess: 轮询成功回调
 *   - pollingFail: 轮询失败回调
 */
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
        ElMessageBox.close(); // 关闭弹窗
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

function refreshTerminals(clearCache = false) {
  // 清除已有定时器
  if (onlineTimer) {
    clearInterval(onlineTimer);
    onlineTimer = null;
  }
  if (clearCache) {
    localStorage.removeItem("TERMINAL_LIST_CACHE");
  }
  fetchTerminalList().then(() => {
    if (tableData.value.length > 0) {
      selectedTerminalId.value = tableData.value[0].TERMINALID;
      setTimeout(() => {
        updateOnlineStatus();
        onlineTimer = setInterval(updateOnlineStatus, 300000);
      }, 1000); // 延时1000毫秒
    }
  });
}

function handleRowClick(row: any) {
  selectedTerminalId.value = row.TERMINALID;
}

function rowClassName({ row }: { row: any }) {
  if (String(row.TERMINALID) === String(selectedTerminalId.value)) {
    return "selected-row";
  }
  return "";
}

onMounted(() => {
  window.addEventListener("warningStateUpdated", fetchTerminalList, {
    passive: true
  });
  window.addEventListener("onlineStateUpdated", fetchTerminalList, {
    passive: true
  });
  setTimeout(() => {
    refreshTerminals();
  }, 500);
});

onBeforeUnmount(() => {
  if (onlineTimer) {
    clearInterval(onlineTimer);
    onlineTimer = null;
  }
  window.removeEventListener("warningStateUpdated", fetchTerminalList);
  window.removeEventListener("onlineStateUpdated", fetchTerminalList);
});

function parseWarningState(warningState: string, mposCount: number) {
  if (!warningState) return { terminal: [], points: [] };
  // 补齐32位
  warningState = warningState.padStart(32, "0");
  // 前30位
  const pointsHex = warningState.slice(0, 30);
  // 第31、32位
  const terminalHex = warningState.slice(30, 32);

  // 测量点部分
  let points: Array<{ index: number; status: number[] }> = [];
  for (let i = 0; i < mposCount; i++) {
    const hex = pointsHex[i] || "0";
    const bin = parseInt(hex, 16).toString(2).padStart(4, "0");
    // D3-D0: 过流、网络、电源、485通讯
    points.push({
      index: i + 1,
      status: [
        Number(bin[0]), // 过流
        Number(bin[1]), // 网络
        Number(bin[2]), // 电源
        Number(bin[3]) // 485通讯
      ]
    });
  }

  // 终端本身部分
  const terminalBin = parseInt(terminalHex, 16).toString(2).padStart(7, "0");
  // D6-D0: 门禁、避雷器状态、液位、欠压、过压、温度、湿度
  const terminal = [
    { label: "门禁", value: Number(terminalBin[0]) },
    { label: "避雷器状态", value: Number(terminalBin[1]) },
    { label: "液位", value: Number(terminalBin[2]) },
    { label: "欠压", value: Number(terminalBin[3]) },
    { label: "过压", value: Number(terminalBin[4]) },
    { label: "温度", value: Number(terminalBin[5]) },
    { label: "湿度", value: Number(terminalBin[6]) }
  ];

  return { terminal, points };
}
</script>

<style>
.el-table__row.selected-row,
.el-table__row.selected-row:hover {
  font-weight: bold;
  background: #dedfd7d2 !important;
}
</style>

<!-- <style>
.el-table__row:hover {
  background: #ffe06699 !important;
}
</style> -->

<style scoped>
.terminal-layout {
  display: flex;
  flex-direction: column;
  height: 90vh;
}

.terminal-header {
  display: flex;
  gap: 5px;
  align-items: center;
  padding: 12px 24px;
  background: #f5f7fa;
  border-bottom: 1px solid #eee;
}

.terminal-content {
  display: flex;
  flex: 1;
  height: 0; /* 新增，确保flex:1生效 */
  min-height: 0; /* 防止溢出 */
}

.terminal-table {
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  width: 450px;
  min-width: 450px;
  height: 100%; /* 保证高度撑满父容器 */
  overflow: auto;
  border-right: 2px solid #eee;
  border-bottom: 2px solid #eee; /* 新增下边框 */
}

.terminal-map {
  display: flex;
  flex: 1 1 0%;
  flex-direction: column;
  min-width: 0;
  height: 100%; /* 新增 */
}

.stat-item {
  display: inline-block;
  padding: 4px 14px;
  margin-right: 6px;
  font-size: 15px;
  font-weight: 500;
  background: #f0f0f0;
  border-radius: 16px;
}

.stat-item.total {
  color: #1890ff;
  background: #e6f7ff;
}

.stat-item.online {
  color: #5de917;
  background: #eaffea;
}

.stat-item.offline {
  color: #747070;
  background: #fff1f0;
}

.stat-item.normal {
  color: #389e0d;
  background: #f6ffed;
}

.stat-item.warning {
  color: #f30e21;
  background: #fffbe6;
}

.refresh-btn {
  margin-left: 12px;
  font-weight: bold;
  letter-spacing: 3px;
  transition: box-shadow 0.2s;
}

.refresh-btn:hover {
  box-shadow: 0 2px 8px #1890ff33;
}
</style>
