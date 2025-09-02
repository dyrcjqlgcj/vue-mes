<script setup lang="ts">
import { ref } from "vue";
import { assetRules } from "./rule";
const props = defineProps({
  formInline: { type: Object, default: () => ({}) }
});
const ruleFormRef = ref();
const newFormInline = ref(props.formInline);

function getRef() {
  return ruleFormRef.value;
}

// 查找单位名称
function findDeptNameById(tree, id) {
  for (const node of tree) {
    if (node.LEVELID === id) return node.LEVELNAME;
    if (node.children && node.children.length) {
      const found = findDeptNameById(node.children, id);
      if (found) return found;
    }
  }
  return "";
}

// 选择单位时自动赋值名称
function onDeptChange(val) {
  const name = findDeptNameById(
    newFormInline.value.higherDeptOptions || [],
    val
  );
  newFormInline.value.DEPTNAME = name || "";
}

defineExpose({ getRef, newFormInline });
</script>

<template>
  <el-form
    ref="ruleFormRef"
    :model="newFormInline"
    :rules="assetRules"
    label-width="100px"
  >
    <el-form-item label="设备ID" prop="DF1">
      <el-input
        v-model="newFormInline.DF1"
        clearable
        placeholder="请输入设备ID"
      />
    </el-form-item>
    <el-form-item label="设备名称" prop="DF2">
      <el-input
        v-model="newFormInline.DF2"
        clearable
        placeholder="请输入设备名称"
      />
    </el-form-item>
    <el-form-item label="设备型号" prop="DF3">
      <el-input
        v-model="newFormInline.DF3"
        clearable
        placeholder="请输入设备型号"
      />
    </el-form-item>
    <el-form-item label="设备类型" prop="DF4">
      <el-input
        v-model="newFormInline.DF4"
        clearable
        placeholder="请输入设备类型"
      />
    </el-form-item>
    <el-form-item label="设备品牌" prop="DF5">
      <el-input
        v-model="newFormInline.DF5"
        clearable
        placeholder="请输入设备品牌"
      />
    </el-form-item>
    <el-form-item label="购置时间" prop="DF7">
      <el-date-picker
        v-model="newFormInline.DF7"
        type="datetime"
        value-format="YYYY-MM-DD HH:mm:ss"
        placeholder="请选择购置时间"
        style="width: 100%"
      />
    </el-form-item>
    <el-form-item label="所属单位" prop="DF8">
      <el-cascader
        v-model="newFormInline.DF8"
        class="w-full"
        :options="newFormInline.higherDeptOptions"
        :props="{
          value: 'LEVELID',
          label: 'LEVELNAME',
          emitPath: false,
          checkStrictly: true
        }"
        clearable
        filterable
        placeholder="请选择所属单位"
        @change="onDeptChange"
      />
    </el-form-item>
  </el-form>
</template>
