<script setup lang="ts">
import { ref, watch } from "vue";
import ReCol from "@/components/ReCol";
import { formRules } from "./utils/rule";
import { FormProps } from "./utils/types";

const props = defineProps<FormProps>();

const ruleFormRef = ref();
// const newFormInline = ref(props.formInline);
const newFormInline = ref({ ...props.formInline });

watch(
  () => props.formInline,
  val => {
    newFormInline.value = { ...val };
  },
  { immediate: true, deep: true }
);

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
  newFormInline.value.LEVELNAME = name || "";
}

defineExpose({ getRef, newFormInline });
</script>

<template>
  <el-form
    ref="ruleFormRef"
    :model="newFormInline"
    :rules="formRules"
    label-width="100px"
  >
    <el-row :gutter="30">
      <re-col :value="12" :xs="24" :sm="24">
        <el-form-item label="行政区号" prop="REGIONCODE">
          <el-input
            v-model="newFormInline.REGIONCODE"
            clearable
            placeholder="请输入行政区号"
          />
        </el-form-item>
      </re-col>
      <re-col :value="12" :xs="24" :sm="24">
        <el-form-item label="终端编号" prop="TERMINALCODE">
          <el-input
            v-model="newFormInline.TERMINALCODE"
            clearable
            placeholder="请输入终端编号"
          />
        </el-form-item>
      </re-col>
      <re-col :value="12" :xs="24" :sm="24">
        <el-form-item label="终端名称" prop="TERMINALNAME">
          <el-input
            v-model="newFormInline.TERMINALNAME"
            clearable
            placeholder="请输入终端名称"
          />
        </el-form-item>
      </re-col>
      <re-col :value="12" :xs="24" :sm="24">
        <el-form-item label="终端地址" prop="TERMINALADDR">
          <el-input
            v-model="newFormInline.TERMINALADDR"
            clearable
            placeholder="请输入终端地址"
          />
        </el-form-item>
      </re-col>
      <re-col :value="12" :xs="24" :sm="24">
        <el-form-item label="经度" prop="LONGITUDE">
          <el-input
            v-model="newFormInline.LONGITUDE"
            clearable
            placeholder="请输入经度"
          />
        </el-form-item>
      </re-col>
      <re-col :value="12" :xs="24" :sm="24">
        <el-form-item label="纬度" prop="LATITUDE">
          <el-input
            v-model="newFormInline.LATITUDE"
            clearable
            placeholder="请输入纬度"
          />
        </el-form-item>
      </re-col>
      <re-col :value="12" :xs="24" :sm="24">
        <el-form-item label="协议版本" prop="PROTOCOLID">
          <el-input
            v-model="newFormInline.PROTOCOLID"
            placeholder="请输入协议版本"
            clearable
          />
        </el-form-item>
      </re-col>

      <re-col>
        <el-form-item label="备注" prop="NOTE">
          <el-input
            v-model="newFormInline.NOTE"
            placeholder="请输入备注信息"
            type="textarea"
          />
        </el-form-item>
      </re-col>
    </el-row>
  </el-form>
</template>
