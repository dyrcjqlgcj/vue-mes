<script setup lang="ts">
import { ref } from "vue";
import { useRouter } from "vue-router"; // 引入 useRouter
import { message } from "@/utils/message";
import { deviceDetection } from "@pureadmin/utils";
import { useUserStoreHook } from "@/store/modules/user";
import { updatePassword, updatePhone } from "@/api/user"; // 引入 API 方法
import { useNav } from "@/layout/hooks/useNav";

defineOptions({
  name: "AccountManagement"
});

const router = useRouter(); // 初始化 router
const userStore = useUserStoreHook();
const { logout } = useNav(); // 获取 logout 方法

// 获取手机号
const IMEI = userStore.IMEI;
// 获取用户信息
const username = userStore.username;

// 列表数据
const list = ref([
  {
    title: "账户密码",
    illustrate: "",
    button: "修改",
    key: "password" // 唯一标识
  },
  {
    title: "关联手机",
    illustrate: `已经绑定手机：${IMEI}`,
    button: "修改",
    key: "phone" // 唯一标识
  }
]);

// 当前正在编辑的模块
const currentEdit = ref<string | null>(null);

// 修改密码表单数据
const passwordForm = ref({
  oldPassword: "",
  newPassword: "",
  confirmPassword: ""
});

// 修改手机号表单数据
const phoneForm = ref({
  newPhone: "",
  code: ""
});

// 点击修改按钮的逻辑
function onClick(item) {
  currentEdit.value = item.key; // 设置当前编辑的模块
}

// 提交修改密码
async function submitPassword() {
  if (passwordForm.value.newPassword !== passwordForm.value.confirmPassword) {
    message("两次输入的新密码不一致", { type: "error" });
    return;
  }
  try {
    const response = await updatePassword({
      CMD: "UPDATE_PASSWORD",
      UNAME: username,
      OLDPASSWORD: passwordForm.value.oldPassword,
      NEWPASSWORD: passwordForm.value.newPassword
    });

    // 判断接口返回的状态码
    if (response.CMDRST === "0") {
      message("密码修改成功，请重新登录", { type: "success" });

      logout();
    } else {
      message(response.ERRMSG, { type: "error" });
    }
  } catch (error) {
    // 捕获请求失败的错误
    message("请求失败，请检查网络或稍后重试", { type: "error" });
  }
}

// 提交修改手机号
async function submitPhone() {
  try {
    const response = await updatePhone({
      CMD: "UPDATE_PHONE",
      UNAME: username,
      IMEI: phoneForm.value.newPhone
    });
    if (response.CMDRST === "0") {
      message("手机号修改成功", { type: "success" });
      userStore.IMEI = phoneForm.value.newPhone;
      // 可选：刷新页面
      // location.reload();
      // 或者只刷新当前数据
      currentEdit.value = null; // 返回列表
    } else {
      message(response.ERRMSG, { type: "error" });
    }
  } catch (error) {
    // 捕获请求失败的错误
    message("请求失败，请检查网络或稍后重试", { type: "error" });
  }
}
</script>

<template>
  <div
    :class="[
      'min-w-[180px]',
      deviceDetection() ? 'max-w-[100%]' : 'max-w-[70%]'
    ]"
  >
    <h3 class="my-8!">账户管理</h3>

    <!-- 列表显示 -->
    <div v-if="!currentEdit">
      <div v-for="(item, index) in list" :key="index">
        <div class="flex items-center">
          <div class="flex-1">
            <p>{{ item.title }}</p>
            <el-text class="mx-1" type="info">{{ item.illustrate }}</el-text>
          </div>
          <el-button type="primary" text @click="onClick(item)">
            {{ item.button }}
          </el-button>
        </div>
        <el-divider />
      </div>
    </div>

    <!-- 修改账户密码模块 -->
    <div v-if="currentEdit === 'password'">
      <h4>修改账户密码</h4>
      <el-form>
        <el-form-item label="旧密码">
          <el-input
            v-model="passwordForm.oldPassword"
            type="password"
            placeholder="请输入旧密码"
          />
        </el-form-item>
        <el-form-item label="新密码">
          <el-input
            v-model="passwordForm.newPassword"
            type="password"
            placeholder="请输入新密码"
          />
        </el-form-item>
        <el-form-item label="确认新密码">
          <el-input
            v-model="passwordForm.confirmPassword"
            type="password"
            placeholder="请再次输入新密码"
          />
        </el-form-item>
        <el-button type="primary" @click="submitPassword">确认修改</el-button>
        <el-button @click="currentEdit = null">取消</el-button>
      </el-form>
    </div>

    <!-- 修改关联手机模块 -->
    <div v-if="currentEdit === 'phone'">
      <h4>修改关联手机</h4>
      <el-form>
        <el-form-item label="新手机号">
          <el-input v-model="phoneForm.newPhone" placeholder="请输入新手机号" />
        </el-form-item>
        <el-button type="primary" @click="submitPhone">确认修改</el-button>
        <el-button @click="currentEdit = null">取消</el-button>
      </el-form>
    </div>
  </div>
</template>

<style lang="scss" scoped>
.el-divider--horizontal {
  border-top: 0.1px var(--el-border-color) var(--el-border-style);
}
</style>
