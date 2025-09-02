<script setup lang="ts">
import { useControl } from "./hook";

const {
  addMode,
  filter,
  filteredTerminalList,
  filteredList,
  doFilter,
  refreshTerminals,
  refreshDevices,
  selectedAction,
  selectedPoints,
  openSelectPoints,
  addTerminalToPlan,
  addDeviceToPlan,
  planList,
  removeFromPlan,
  planName,
  savePlan,
  selectedPlan,
  planOptions,
  loadPlan,
  deletePlan,
  selectPointsDialogVisible,
  selectAllPoints,
  currentPoints,
  currentSelectedPoints,
  toggleSelectAllPoints,
  handleTrip,
  executePlan,
  confirmSelectPoints
} = useControl();
</script>
<template>
  <div class="main" style="margin: 30px; font-size: 18px">
    <el-radio-group v-model="addMode">
      <el-radio label="terminal">按终端添加</el-radio>
      <el-radio label="device">按设备添加</el-radio>
    </el-radio-group>
    <el-form
      ref="formRef"
      :inline="true"
      class="search-form bg-bg_color w-full pl-8 pt-[12px] overflow-auto"
    >
      <el-form-item label="">
        <el-input
          v-model="filter.KEYWORD"
          placeholder="模糊搜索"
          clearable
          style="width: 240px"
          @input="doFilter"
        />
      </el-form-item>
      <el-form-item>
        <el-button
          type="primary"
          @click="
            addMode === 'terminal' ? refreshTerminals() : refreshDevices()
          "
        >
          刷新
        </el-button>
      </el-form-item>
    </el-form>

    <div style="height: 20px" />

    <div v-if="addMode === 'terminal'">
      <el-table :data="filteredTerminalList" border height="400">
        <el-table-column prop="TERMINALID" label="终端ID" />
        <el-table-column prop="TERMINALNAME" label="终端名称" />
        <el-table-column label="操作" width="600">
          <template #default="{ row }">
            <el-button
              size="small"
              type="primary"
              :disabled="row.MPOSCOUNT === 0"
              @click="openSelectPoints(row)"
            >
              选择测量点
            </el-button>
            <el-radio-group
              v-model="selectedAction[row.TERMINALID]"
              style="margin-left: 8px"
            >
              <el-radio label="trip">跳闸</el-radio>
              <el-radio label="close">合闸</el-radio>
            </el-radio-group>
            <span
              v-if="
                selectedPoints[row.TERMINALID] &&
                selectedPoints[row.TERMINALID].length
              "
              style="margin-left: 12px; color: #409eff"
            >
              已选测量点：
              <template
                v-for="(p, idx) in selectedPoints[row.TERMINALID]"
                :key="p"
              >
                <span>
                  {{ p === 0 ? "全部" : p }}
                  <span v-if="idx < selectedPoints[row.TERMINALID].length - 1">
                    ,
                  </span>
                </span>
              </template>
            </span>
            <el-button
              size="small"
              type="primary"
              style="margin-left: 8px"
              :disabled="
                !selectedPoints[row.TERMINALID] ||
                selectedPoints[row.TERMINALID].length === 0 ||
                !selectedAction[row.TERMINALID]
              "
              @click="addTerminalToPlan(row)"
            >
              加入方案
            </el-button>
            <el-button
              size="small"
              type="primary"
              style="margin-left: 8px"
              :disabled="
                !selectedPoints[row.TERMINALID] ||
                selectedPoints[row.TERMINALID].length !== 1 ||
                !selectedAction[row.TERMINALID]
              "
              @click="
                handleTrip(
                  {
                    TERMINALID: row.TERMINALID,
                    POSINDEX: selectedPoints[row.TERMINALID][0]
                  },
                  selectedAction[row.TERMINALID]
                )
              "
            >
              执行控制
            </el-button>
          </template>
        </el-table-column>
      </el-table>
    </div>

    <div v-else>
      <el-table :data="filteredList" border height="400">
        <el-table-column prop="DF1" label="设备ID" />
        <el-table-column prop="DF2" label="设备名称" />
        <el-table-column prop="DF10" label="终端ID" />
        <el-table-column prop="DF11" label="测量点编号" />
        <el-table-column label="控制类型" width="300">
          <template #default="{ row }">
            <el-radio-group v-model="row.action">
              <el-radio label="trip">跳闸</el-radio>
              <el-radio label="close">合闸</el-radio>
            </el-radio-group>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="300">
          <template #default="{ row }">
            <el-button
              size="small"
              type="primary"
              style="margin-left: 8px"
              :disabled="!row.action"
              @click="addDeviceToPlan(row)"
            >
              加入方案
            </el-button>
            <el-button
              size="small"
              type="primary"
              style="margin-right: 8px"
              :disabled="!row.action"
              @click="handleTrip(row, row.action)"
            >
              执行控制
            </el-button>
          </template>
        </el-table-column>
      </el-table>
    </div>
    <h4 class="mt-4">控制方案</h4>
    <el-table :data="planList" border>
      <el-table-column prop="TERMINALID" label="终端ID" />
      <el-table-column prop="DF1" label="设备ID" />
      <el-table-column prop="POSINDEX" label="测量点编号">
        <template #default="{ row }">
          <span>{{ row.POSINDEX === 0 ? "全部" : row.POSINDEX }}</span>
        </template>
      </el-table-column>
      <el-table-column prop="action" label="控制类型">
        <template #default="{ row }">
          <span>{{ row.action === "trip" ? "跳闸" : "合闸" }}</span>
        </template>
      </el-table-column>
      <el-table-column label="操作" width="200">
        <template #default="{ row }">
          <el-button size="small" type="danger" @click="removeFromPlan(row)">
            移除
          </el-button>
        </template>
      </el-table-column>
    </el-table>

    <el-form :inline="true" class="mb-2" style="margin-top: 12px">
      <el-form-item label="方案名称">
        <el-input
          v-model="planName"
          placeholder="方案名称"
          style="width: 200px"
        />
      </el-form-item>
      <el-form-item>
        <el-button
          type="primary"
          :disabled="!planName || !planList.length"
          @click="savePlan"
        >
          保存方案
        </el-button>
      </el-form-item>
      <el-form-item>
        <el-select
          v-model="selectedPlan"
          placeholder="选择方案"
          style="width: 200px"
          @change="loadPlan"
        >
          <el-option
            v-for="item in planOptions"
            :key="item.name"
            :label="item.name"
            :value="item.name"
          />
        </el-select>
      </el-form-item>
      <el-form-item>
        <el-button type="danger" :disabled="!selectedPlan" @click="deletePlan">
          删除方案
        </el-button>
      </el-form-item>
      <el-form-item>
        <el-button
          type="primary"
          style="margin-left: 16px"
          :disabled="!planList.length"
          @click="executePlan"
        >
          执行方案
        </el-button>
      </el-form-item>
    </el-form>

    <el-dialog
      v-model="selectPointsDialogVisible"
      title="选择测量点"
      width="400px"
    >
      <el-checkbox
        v-model="selectAllPoints"
        style="margin-bottom: 8px"
        @change="toggleSelectAllPoints"
      >
        全部测量点
      </el-checkbox>
      <el-checkbox-group v-model="currentSelectedPoints">
        <el-checkbox
          v-for="point in currentPoints"
          :key="point.POSINDEX"
          :label="point.POSINDEX"
        >
          测量点{{ point.POSINDEX }}
        </el-checkbox>
      </el-checkbox-group>
      <template #footer>
        <el-button @click="selectPointsDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="confirmSelectPoints">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>
