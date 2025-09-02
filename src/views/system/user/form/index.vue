<script setup lang="ts">
import { ref, watch } from "vue";
import ReCol from "@/components/ReCol";
import { formRules } from "../utils/rule";
import { FormProps } from "../utils/types";
import { usePublicHooks } from "../../hooks";

const props = defineProps<FormProps>();

const ruleFormRef = ref();
const { switchStyle } = usePublicHooks();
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

const roleOptions = [
  { label: "普通人员", value: "0" },
  { label: "运维人员", value: "1" },
  { label: "超级管理员", value: "3" }
];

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
    label-width="82px"
  >
    <el-row :gutter="30">
      <re-col
        v-if="newFormInline.title === '新增'"
        :value="12"
        :xs="24"
        :sm="24"
      >
        <el-form-item label="姓名" prop="UREALNAME">
          <el-input
            v-model="newFormInline.UREALNAME"
            clearable
            placeholder="请输入姓名"
          />
        </el-form-item>
      </re-col>
      <re-col :value="12" :xs="24" :sm="24">
        <el-form-item label="用户名" prop="UNAME">
          <el-input
            v-model="newFormInline.UNAME"
            clearable
            placeholder="请输入用户名"
          />
        </el-form-item>
      </re-col>

      <re-col
        v-if="newFormInline.title === '新增'"
        :value="12"
        :xs="24"
        :sm="24"
      >
        <el-form-item label="用户密码" prop="UPASS">
          <el-input
            v-model="newFormInline.UPASS"
            clearable
            placeholder="请输入用户密码"
          />
        </el-form-item>
      </re-col>
      <re-col :value="12" :xs="24" :sm="24">
        <el-form-item label="手机号" prop="IMEI">
          <el-input
            v-model="newFormInline.IMEI"
            clearable
            placeholder="请输入手机号"
          />
        </el-form-item>
      </re-col>

      <re-col :value="12" :xs="24" :sm="24">
        <el-form-item label="归属单位">
          <el-cascader
            v-model="newFormInline.LEVELID"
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
            placeholder="请选择归属单位"
            @change="onDeptChange"
          >
            <template #default="{ node, data }">
              <span>{{ data.LEVELNAME }}</span>
              <span v-if="!node.isLeaf"> ({{ data.children.length }}) </span>
            </template>
          </el-cascader>
        </el-form-item>
      </re-col>

      <re-col :value="12" :xs="24" :sm="24">
        <el-form-item label="用户权限" prop="UDWID">
          <el-select
            v-model="newFormInline.UDWID"
            placeholder="请选择用户权限"
            class="w-full"
          >
            <el-option
              v-for="item in roleOptions"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            />
          </el-select>
        </el-form-item>
      </re-col>

      <re-col :value="12" :xs="24" :sm="24">
        <el-form-item label="用户状态">
          <el-switch
            v-model="newFormInline.STATUS"
            inline-prompt
            :active-value="1"
            :inactive-value="0"
            active-text="启用"
            inactive-text="停用"
            :style="switchStyle"
          />
        </el-form-item>
      </re-col>
    </el-row>
  </el-form>
</template>
