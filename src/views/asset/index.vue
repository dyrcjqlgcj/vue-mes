<script setup lang="ts">
import { ref } from "vue";
import { useAsset } from "./hook";
import { PureTableBar } from "@/components/RePureTableBar";
import { useRenderIcon } from "@/components/ReIcon/src/hooks";
import Delete from "~icons/ep/delete";
import EditPen from "~icons/ep/edit-pen";
import AddFill from "~icons/ri/add-circle-line";
import Refresh from "~icons/ep/refresh";

const formRef = ref();
const tableRef = ref();

const {
  form,
  loading,
  columns,
  dataList,
  onSearch,
  fetchAssetList,
  resetForm,
  openDialog,
  handleDelete,
  deptOptions,
  onSelectionCancel,
  onbatchDel,
  handleSelectionChange,
  selectedNum
} = useAsset(tableRef);

function handleRefresh() {
  localStorage.removeItem("ASSET_LIST_CACHE");
  fetchAssetList();
}
</script>

<template>
  <div class="main-content">
    <el-form ref="formRef" :inline="true" :model="form" class="search-form">
      <el-form-item label="设备ID" prop="DF1">
        <el-input v-model="form.DF1" placeholder="请输入设备ID" clearable />
      </el-form-item>
      <el-form-item label="设备名称" prop="DF2">
        <el-input v-model="form.DF2" placeholder="请输入设备名称" clearable />
      </el-form-item>
      <el-form-item label="设备型号" prop="DF3">
        <el-input v-model="form.DF3" placeholder="请输入设备型号" clearable />
      </el-form-item>
      <el-form-item label="所属单位">
        <el-cascader
          v-model="form.DF8"
          :options="deptOptions"
          clearable
          filterable
          placeholder="全部单位"
          :props="{
            value: 'value',
            label: 'label',
            emitPath: false,
            checkStrictly: true
          }"
          style="width: 200px"
        />
      </el-form-item>
      <el-form-item label="设备品牌" prop="DF5">
        <el-select
          v-model="form.DF5"
          placeholder="请选择设备品牌"
          clearable
          style="width: 180px"
        >
          <el-option
            v-for="item in form.brandOptions"
            :key="item.value"
            :label="item.label"
            :value="item.value"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="设备状态" prop="DF6">
        <el-select
          v-model="form.DF6"
          placeholder="请选择设备状态"
          clearable
          style="width: 120px"
        >
          <el-option
            v-for="item in form.statusOptions"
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
      title="资产管理"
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
          新增资产
        </el-button>
      </template>
      <template #default="{ size, dynamicColumns }">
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
          row-key="DBID"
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
            <el-popconfirm
              :title="`是否确认删除设备ID为${row.DBID}的这条数据？`"
              @confirm="handleDelete(row)"
            >
              <template #reference>
                <el-button
                  class="reset-margin"
                  link
                  type="primary"
                  :size="size"
                  :icon="useRenderIcon(Delete)"
                >
                  删除
                </el-button>
              </template>
            </el-popconfirm>
          </template>
        </pure-table>
      </template>
    </PureTableBar>
  </div>
</template>
