<script setup lang="ts">
import { ref } from "vue";
import { useDevice } from "./utils/hook";
import { PureTableBar } from "@/components/RePureTableBar";
import { useRenderIcon } from "@/components/ReIcon/src/hooks";

import Delete from "~icons/ep/delete";
import EditPen from "~icons/ep/edit-pen";
import Setting from "~icons/ep/setting";
import Refresh from "~icons/ep/refresh";
import Read from "~icons/ep/view";
import Params from "~icons/ep/operation";
import AddFill from "~icons/ri/add-circle-line";

defineOptions({
  name: "DeviceManage"
});

const formRef = ref();
const tableRef = ref();
const {
  form,
  loading,
  columns,
  dataList,
  onSearch,
  resetForm,
  openDialog,
  handleDelete,
  handleSelectionChange,
  fetchTerminalList,
  selectedNum,
  onSelectionCancel,
  onbatchDel,
  openConfigListDialog,
  openSettingDialog
} = useDevice(tableRef);

function handleRefresh() {
  localStorage.removeItem("TERMINAL_LIST_CACHE");
  fetchTerminalList();
}
</script>

<template>
  <div class="main">
    <el-form
      ref="formRef"
      :inline="true"
      :model="form"
      class="search-form bg-bg_color w-full pl-8 pt-[12px] overflow-auto"
    >
      <el-form-item label="行政区号" prop="REGIONCODE">
        <el-select
          v-model="form.REGIONCODE"
          placeholder="请选择行政区号"
          clearable
          class="w-[180px]!"
        >
          <el-option
            v-for="item in form.regionOptions"
            :key="item.value"
            :label="item.label"
            :value="item.value"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="终端编号" prop="TERMINALCODE">
        <el-input
          v-model="form.TERMINALCODE"
          placeholder="请输入终端编号"
          clearable
          class="w-[180px]!"
        />
      </el-form-item>
      <el-form-item label="在线状态" prop="ONLINESTATE">
        <el-select
          v-model="form.ONLINESTATE"
          placeholder="全部"
          clearable
          class="w-[100px]!"
        >
          <el-option label="全部" value="" />
          <el-option label="在线" value="1" />
          <el-option label="离线" value="0" />
        </el-select>
      </el-form-item>
      <el-form-item label="隶属单位" prop="LEVELNAME">
        <el-select
          v-model="form.LEVELID"
          placeholder="请选择隶属单位"
          clearable
          class="w-[180px]!"
        >
          <el-option
            v-for="item in form.levelOptions"
            :key="item.value"
            :label="item.label"
            :value="item.value"
          />
        </el-select>
      </el-form-item>
      <el-form-item>
        <el-button
          type="primary"
          :icon="useRenderIcon('ri/search-line')"
          :loading="loading"
          @click="onSearch"
        >
          搜索
        </el-button>
        <el-button :icon="useRenderIcon(Refresh)" @click="resetForm(formRef)">
          重置
        </el-button>
      </el-form-item>
    </el-form>

    <PureTableBar
      title="终端管理"
      :columns="columns"
      :tableRef="tableRef"
      @refresh="handleRefresh"
    >
      <template #buttons>
        <el-button
          type="primary"
          :icon="useRenderIcon(AddFill)"
          @click="openDialog('新增')"
        >
          新增终端
        </el-button>
      </template>
      <template v-slot="{ size, dynamicColumns }">
        <div
          v-if="selectedNum > 0"
          class="bg-[var(--el-fill-color-light)] w-full h-[46px] mb-2 pl-4 flex items-center"
        >
          <div class="flex-auto">
            <span
              style="font-size: var(--el-font-size-base)"
              class="text-[rgba(42,46,54,0.5)] dark:text-[rgba(220,220,242,0.5)]"
            >
              已选 {{ selectedNum }} 项
            </span>
            <el-button type="primary" text @click="onSelectionCancel">
              取消选择
            </el-button>
          </div>
          <el-popconfirm title="是否确认删除?" @confirm="onbatchDel">
            <template #reference>
              <el-button type="danger" text class="mr-1!"> 批量删除</el-button>
            </template>
          </el-popconfirm>
        </div>
        <pure-table
          ref="tableRef"
          adaptive
          :adaptiveConfig="{ offsetBottom: 45 }"
          align-whole="center"
          row-key="SYSID"
          showOverflowTooltip
          table-layout="auto"
          :loading="loading"
          :size="size"
          :data="dataList"
          :columns="dynamicColumns"
          @selection-change="handleSelectionChange"
        >
          <template #operation="{ row }">
            <el-button
              class="reset-margin"
              link
              type="primary"
              :size="size"
              :icon="useRenderIcon(EditPen)"
              @click="openDialog('修改', row)"
            >
              修改
            </el-button>
            <el-button
              class="reset-margin"
              link
              type="primary"
              :size="size"
              :icon="useRenderIcon(Delete)"
              @click="handleDelete(row)"
            >
              删除
            </el-button>
            <el-button
              class="reset-margin"
              link
              type="primary"
              :size="size"
              :icon="useRenderIcon(Setting)"
              @click="openConfigListDialog(row)"
            >
              配置
            </el-button>
            <!-- <el-button
              class="reset-margin"
              link
              type="primary"
              :size="size"
              :icon="useRenderIcon(Read)"
              @click="openDialog('读取', row)"
            >
              读取
            </el-button> -->
            <el-button
              class="reset-margin"
              link
              type="primary"
              :size="size"
              :icon="useRenderIcon(Params)"
              @click="openSettingDialog(row)"
            >
              参数设置
            </el-button>
          </template>
        </pure-table>
      </template>
    </PureTableBar>
  </div>
</template>

<style lang="scss" scoped>
:deep(.el-table__inner-wrapper::before) {
  height: 0;
}

.main-content {
  margin: 24px 24px 0 !important;
}

.search-form {
  :deep(.el-form-item) {
    margin-bottom: 12px;
  }
}
</style>
