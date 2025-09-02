<template>
  <div class="power-history-page">
    <el-form :inline="true">
      <el-form-item label="设备ID">
        <el-popover
          v-model:visible="historyVisible"
          placement="bottom-start"
          width="220"
          trigger="click"
        >
          <div v-if="terminalHistory.length">
            <el-scrollbar height="120">
              <div
                v-for="id in terminalHistory"
                :key="id"
                style="
                  display: flex;
                  align-items: center;
                  justify-content: space-between;
                  margin-bottom: 4px;
                "
                @mousedown.stop
              >
                <el-link
                  style="margin-right: 8px"
                  type="primary"
                  @click="selectHistory(id)"
                >
                  {{ id }}
                </el-link>
                <el-icon
                  style="color: red; cursor: pointer"
                  @click="removeHistory(id)"
                >
                  <Close />
                </el-icon>
              </div>
            </el-scrollbar>
          </div>
          <div v-else style="color: #999; text-align: center">暂无历史记录</div>
          <template #reference>
            <el-input
              v-model="query.TERMINALID"
              placeholder="请输入设备ID"
              style="width: 180px"
              @blur="onHistoryBlur"
            />
          </template>
        </el-popover>
      </el-form-item>
      <el-form-item label="起止时间">
        <el-date-picker
          v-model="query.timeRange"
          type="datetimerange"
          range-separator="至"
          start-placeholder="开始时间"
          end-placeholder="结束时间"
          value-format="YYYY-MM-DD HH:mm:ss"
        />
      </el-form-item>
      <el-form-item>
        <el-button type="primary" @click="onSearchPower">查询实时量</el-button>
        <el-button type="primary" @click="onSearchWarning">
          查询终端状态
        </el-button>
      </el-form-item>
      <el-form-item label="测量点">
        <el-select
          v-model="query.POSINDEX"
          clearable
          placeholder="全部测量点"
          style="width: 120px"
        >
          <el-option label="全部" :value="undefined" />
          <el-option
            v-for="item in uniquePosIndexes"
            :key="item"
            :label="item"
            :value="item"
          />
        </el-select>
      </el-form-item>
    </el-form>

    <el-collapse v-model="collapseActive">
      <el-collapse-item name="power">
        <template #title>
          <div
            style="
              width: 100%;
              font-size: 16px;
              font-weight: bold;
              text-align: center;
            "
          >
            实时量历史数据
          </div>
        </template>
        <div>
          <el-checkbox-group
            v-model="checkedPoints"
            style="margin-bottom: 16px"
          >
            <el-checkbox v-for="p in pointOptions" :key="p" :label="p">
              测量点{{ p }}
            </el-checkbox>
          </el-checkbox-group>
          <v-chart :option="chartOption" autoresize style="height: 300px" />
        </div>
        <el-table
          :data="filteredPowerList"
          virtualized
          height="400"
          size="small"
          style="margin-bottom: 24px"
        >
          <el-table-column
            prop="UPDATETIME"
            label="时间"
            width="170"
            :formatter="
              row => row.UPDATETIME?.slice(0, row.UPDATETIME.length - 3)
            "
          />
          <el-table-column prop="POSINDEX" label="测量点" />
          <el-table-column prop="DB1" label="电压(V)" />
          <el-table-column prop="DB2" label="电流(A)" />
          <el-table-column prop="DB3" label="电量示值(kWh)" />
          <el-table-column prop="DB4" label="温度(℃)" />
          <el-table-column prop="DB5" label="湿度(%)" />
        </el-table>
      </el-collapse-item>
    </el-collapse>

    <el-divider>
      <div
        style="
          width: 100%;
          font-size: 16px;
          font-weight: bold;
          text-align: center;
        "
      >
        终端状态历史数据
      </div>
    </el-divider>
    <el-table
      :data="warningList"
      size="small"
      virtualized
      height="400"
      :show-header="false"
    >
      <el-table-column
        prop="DBTIME"
        label="时间"
        width="170"
        :formatter="row => row.UPDATETIME?.slice(0, row.DBTIME.length - 3)"
      />
      <el-table-column>
        <template #default="{ row }">
          <div style="display: flex; align-items: center">
            <span style="width: 100px; font-weight: bold">
              {{
                Number(row.POSINDEX) === 0 ? "终端" : `测量点${row.POSINDEX}`
              }}
            </span>
            <template v-if="Number(row.POSINDEX) === 0">
              <span
                v-for="(label, idx) in [
                  '湿度',
                  '温度',
                  '过压',
                  '欠压',
                  '液位',
                  '避雷器状态',
                  '门禁'
                ]"
                :key="idx"
                :style="getLCellStyle(row, `L${idx + 1}`)"
              >
                {{ label }}{{ row[`L${idx + 1}`] === "1" ? "异常" : "正常" }}
                <span style="margin: 0 70px" />
              </span>
            </template>
            <template v-else>
              <span
                v-for="(label, idx) in ['485通讯', '电源', '网络', '过流']"
                :key="idx"
                :style="getLCellStyle(row, `L${idx + 1}`)"
              >
                {{ label }}{{ row[`L${idx + 1}`] === "1" ? "异常" : "正常" }}
                <span style="margin: 0 70px" />
              </span>
            </template>
          </div>
        </template>
      </el-table-column>
    </el-table>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from "vue";
import { ElMessage } from "element-plus";
import { REPORTPOWERINFO, REPORTWARNINGSTATE } from "@/api/system";
import { useUserStoreHook } from "@/store/modules/user";
import { Close } from "@element-plus/icons-vue";
import { use } from "echarts/core";
import VChart from "vue-echarts";
import { LineChart, BarChart } from "echarts/charts";
import {
  GridComponent,
  TooltipComponent,
  LegendComponent
} from "echarts/components";
import { CanvasRenderer } from "echarts/renderers";
use([
  LineChart,
  BarChart,
  GridComponent,
  TooltipComponent,
  LegendComponent,
  CanvasRenderer
]);

const collapseActive = ref(["power"]);

const query = ref({
  TERMINALID: "",
  timeRange: [],
  POSINDEX: undefined
});
const powerList = ref<any[]>([]);
const warningList = ref<any[]>([]);
const username = useUserStoreHook()?.username;
const terminalHistory = ref<string[]>([]);

const uniquePosIndexes = computed(() => {
  // 查询结果有数据时用 powerList，否则用空数组
  const list = powerList.value.length ? powerList.value : [];
  // 去重
  return [...new Set(list.map(item => item.POSINDEX))].filter(
    i => i !== undefined && i !== null
  );
});

const filteredPowerList = computed(() => {
  if (!query.value.POSINDEX) return powerList.value;
  return powerList.value.filter(item => item.POSINDEX == query.value.POSINDEX);
});
const historyVisible = ref(false);

function selectHistory(id: string) {
  query.value.TERMINALID = id;
  historyVisible.value = false;
}
function removeHistory(id: string) {
  terminalHistory.value = terminalHistory.value.filter(i => i !== id);
  localStorage.setItem(
    "terminalHistory",
    JSON.stringify(terminalHistory.value)
  );
}
function onHistoryBlur() {
  setTimeout(() => {
    historyVisible.value = false;
  }, 200);
}

// 保存设备ID到历史并存储
function saveTerminalHistory(id: string) {
  if (!id) return;
  if (!terminalHistory.value.includes(id)) {
    terminalHistory.value.push(id);
    localStorage.setItem(
      "terminalHistory",
      JSON.stringify(terminalHistory.value)
    );
  }
}
async function onSearchPower() {
  if (!query.value.TERMINALID || !query.value.timeRange?.length) {
    ElMessage.warning("请填写设备ID和起止时间");
    return;
  }
  saveTerminalHistory(query.value.TERMINALID);
  collapseActive.value = ["power"];
  const powerRes = await REPORTPOWERINFO({
    CMD: "REPORT_POWERINFO",
    TERMINALID: query.value.TERMINALID,
    STARTTIME: query.value.timeRange[0],
    ENDTIME: query.value.timeRange[1],
    USERNAME: username
  });
  powerList.value = powerRes?.DATA || [];
}

async function onSearchWarning() {
  if (!query.value.TERMINALID || !query.value.timeRange?.length) {
    ElMessage.warning("请填写设备ID和起止时间");
    return;
  }
  saveTerminalHistory(query.value.TERMINALID);
  collapseActive.value = [];
  const warningRes = await REPORTWARNINGSTATE({
    CMD: "REPORT_WARNINGSTATE",
    TERMINALID: query.value.TERMINALID,
    STARTTIME: query.value.timeRange[0],
    ENDTIME: query.value.timeRange[1],
    USERNAME: username
  });
  warningList.value = warningRes?.DATA || [];
}

// 生成日用电量数据
const dailyPowerData = computed(() => {
  const map: Record<string, Record<string, any[]>> = {};
  powerList.value.forEach(item => {
    const pos = String(item.POSINDEX ?? "");
    const day = item.UPDATETIME.slice(0, 10);
    if (!map[pos]) map[pos] = {};
    if (!map[pos][day]) map[pos][day] = [];
    map[pos][day].push(item);
  });

  const result: Record<string, { date: string; value: number }[]> = {};
  Object.entries(map).forEach(([pos, dayGroups]) => {
    result[pos] = [];
    const days = Object.keys(dayGroups).sort();
    // 第一天下标
    if (days.length > 1) {
      // 第一天下标只显示当天区间用电量
      const items = dayGroups[days[0]];
      items.sort((a, b) => a.UPDATETIME.localeCompare(b.UPDATETIME));
      const first = items[0];
      const last = items[items.length - 1];
      const used = Number((Number(last.DB3) - Number(first.DB3)).toFixed(2));
      result[pos].push({ date: days[0], value: used });
    }
    // 多天情况
    for (let i = 1; i < days.length; i++) {
      const prevItems = dayGroups[days[i - 1]];
      const currItems = dayGroups[days[i]];
      prevItems.sort((a, b) => a.UPDATETIME.localeCompare(b.UPDATETIME));
      currItems.sort((a, b) => a.UPDATETIME.localeCompare(b.UPDATETIME));
      const prev = prevItems[prevItems.length - 1];
      const curr = currItems[currItems.length - 1];
      const used = Number((Number(curr.DB3) - Number(prev.DB3)).toFixed(2));
      result[pos].push({ date: days[i], value: used });
    }
  });
  return result;
});

const checkedPoints = ref([]);
const pointOptions = computed(() =>
  Object.keys(dailyPowerData.value).sort((a, b) => Number(a) - Number(b))
);

// 默认选中全部测量点
checkedPoints.value = pointOptions.value;

const chartOption = computed(() => {
  // x轴日期
  const allDates = Array.from(
    new Set(
      Object.values(dailyPowerData.value)
        .flat()
        .map(d => d.date)
    )
  ).sort();
  return {
    tooltip: { trigger: "axis" },
    legend: {
      data: checkedPoints.value.map(p => `测量点${p}`)
    },
    xAxis: { type: "category", data: allDates },
    yAxis: { type: "value", name: "用电量(kWh)" },
    series: checkedPoints.value.map(p => ({
      name: `测量点${p}`,
      type: "line", // 或 "bar"
      data: allDates.map(date => {
        const found = dailyPowerData.value[p]?.find(d => d.date === date);
        return found ? found.value : null;
      }),
      smooth: true,
      symbol: "circle"
    }))
  };
});

function getLCellStyle(row: any, prop: string) {
  const pos = Number(row.POSINDEX);
  const val = row[prop];
  if (
    (pos === 0 &&
      ["L1", "L2", "L3", "L4", "L5", "L6", "L7"].includes(prop) &&
      val === "1") ||
    (pos > 0 && ["L1", "L2", "L3", "L4"].includes(prop) && val === "1")
  ) {
    return { color: "red", fontWeight: "bold" };
  }
  return {};
}

onMounted(() => {
  const saved = localStorage.getItem("terminalHistory");
  if (saved) {
    terminalHistory.value = JSON.parse(saved);
  }
});
</script>
