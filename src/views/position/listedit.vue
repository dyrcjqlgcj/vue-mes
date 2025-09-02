<!-- filepath: c:\Users\ThinkPad\vue-demo-admin\src\views\position\listedit.vue -->
<script setup lang="ts">
import { ref, reactive, onMounted } from "vue";
import {
  getAssetList,
  ADDPOSITION,
  UPDATEPOSITION,
  updateAsset
} from "@/api/system";
import { ElMessage } from "element-plus";
import { useUserStoreHook } from "@/store/modules/user";
import { ruleIP, rule0_255, ruleHEX, rule1_6 } from "@/views/position/rule";
// 提取IP正则表达式
const ipPattern = ruleIP.find(r => r.pattern)?.pattern as RegExp;

const props = defineProps<{
  onSuccess?: () => void;
  TERMINALSYSID?: string;
  TERMINALID?: string;
  POSSYSID?: string;
  POSTYPEID?: string;
  POSINDEX?: string;
  POS485ADDR?: string;
  POSNETADDR?: string;
  DBID?: string;
  DF1?: string;
  DF2?: string;
  DF3?: string;
  DF4?: string;
  DF5?: string;
  DF6?: string;
  DF7?: string;
  DF8?: string;
  DF9?: string;
  DF10?: string;
  DF11?: string;
  DF12?: string;
  DF13?: string;
  DF14?: string;
  DF15?: string;
  DF16?: string;
  DF17?: string;
  DF18?: string;
  DF19?: string;
  DF20?: string;
}>();

const TERMINALSYSID = props.TERMINALSYSID;
const TERMINALID = props.TERMINALID;
const editPOSSYSID = props.POSSYSID;

const allAssets = ref<any[]>([]);
const brandOptions = ref<{ label: string; value: string }[]>([]);
const filterForm = reactive({
  DF1: "",
  DF3: "",
  DF4: "",
  DF5: ""
});
const filteredAssets = ref<any[]>([]);
const selectedAssets = ref<any[]>([]); // 待添加的资产
const editAsset = ref<any>({}); // 正在编辑的资产（修改模式）

const saveSuccess = ref(false);

// 获取全部资产并生成品牌选项
async function fetchAssets() {
  const username = useUserStoreHook()?.username;
  const { DATA } = await getAssetList({ CMD: "GETASSETLIST", UNAME: username });
  allAssets.value = (DATA || []).filter(item => item.DF6 !== "1"); // 只要不是已安装
  // 生成品牌下拉
  const brandSet = new Set<string>();
  allAssets.value.forEach(item => {
    if (item.DF5) brandSet.add(item.DF5);
  });
  brandOptions.value = Array.from(brandSet).map(b => ({ label: b, value: b }));
  doFilter();
}

// 本地筛选
function doFilter() {
  let list = allAssets.value.slice();
  if (filterForm.DF1) list = list.filter(a => a.DF1?.includes(filterForm.DF1));
  if (filterForm.DF3) list = list.filter(a => a.DF3?.includes(filterForm.DF3));
  if (filterForm.DF4) list = list.filter(a => a.DF4?.includes(filterForm.DF4));
  if (filterForm.DF5) list = list.filter(a => a.DF5 === filterForm.DF5);
  filteredAssets.value = list;
}

// 添加资产到待配置列表
function handleAddAsset(asset) {
  if (selectedAssets.value.find(a => a.DBID === asset.DBID)) {
    ElMessage.warning("该资产已添加");
    return;
  }
  selectedAssets.value.push({
    ...asset,
    POSINDEX: "", // 测量点编号
    POS485ADDR: "", // 485地址
    POSNETADDR: "" // 网络地址
  });
}

// 删除待配置资产
function handleRemoveAsset(asset) {
  selectedAssets.value = selectedAssets.value.filter(
    a => a.DBID !== asset.DBID
  );
}

// 保存配置（批量添加）
async function handleSave() {
  if (!selectedAssets.value.length) {
    ElMessage.warning("请先添加资产并填写测量点信息");
    return;
  }

  for (const asset of selectedAssets.value) {
    if (!asset.POSINDEX || !/^[1-6]$/.test(asset.POSINDEX)) {
      ElMessage.warning("测量点编号必须为1-6");
      return;
    }
    if (asset.POS485ADDR && !/^[0-9A-Fa-f]+$/.test(asset.POS485ADDR)) {
      ElMessage.warning("485地址必须为十进制或十六进制");
      return;
    }
    if (asset.POSNETADDR && !/^(\d{1,3}\.){3}\d{1,3}$/.test(asset.POSNETADDR)) {
      ElMessage.warning("网络地址格式错误");
      return;
    }
  }

  // 批量调用 ADDPOSITION
  let success = 0;
  let fail = 0;
  for (const asset of selectedAssets.value) {
    const username = useUserStoreHook()?.username;
    const res = await ADDPOSITION({
      CMD: "ADDPOSITION",
      TERMINALSYSID,
      POSTYPEID: asset.DBID,
      POSINDEX: asset.POSINDEX,
      POSID: "",
      POS485ADDR: asset.POS485ADDR,
      POSNETADDR: asset.POSNETADDR,
      POSSETPARAM1: "",
      POSSETPARAM2: "",
      POSSETPARAM3: "",
      POSSETPARAM4: "",
      POSSETPARAM5: "",
      UNAME: username
    });
    if (res.CMDRST === "0") {
      success++;
      // 新增：测量点添加成功后，修改资产DF6状态为"1"
      await updateAsset({
        CMD: "UPDATEASSET",
        DBID: asset.DBID,
        DF1: asset.DF1, // 设备ID
        DF2: asset.DF2, // 设备名称
        DF3: asset.DF3, // 设备型号
        DF4: asset.DF4, // 设备类型
        DF5: asset.DF5, // 设备品牌
        DF6: "1", // 1=已安装
        DF7: asset.DF7, // 购置时间
        DF8: asset.DF8, // 所属单位
        DF9: asset.DF9, // 设备地址
        DF10: TERMINALID, // 终端ID
        DF11: asset.POSINDEX, // 测量点编号
        DF12: asset.DF12, // 其他信息
        DF13: asset.DF13, // 其他信息
        DF14: asset.DF14, // 其他信息
        DF15: asset.DF15, // 其他信息
        DF16: asset.DF16, // 其他信息
        DF17: asset.DF17, // 其他信息
        DF18: asset.DF18, // 其他信息
        DF19: asset.DF19, // 其他信息
        DF20: asset.DF20, // 其他信息
        UNAME: username
      });
    } else {
      fail++;
    }
  }
  if (success) {
    ElMessage.success(`成功添加${success}条测量点`);
    saveSuccess.value = true; // 标记保存成功
  }
  if (fail) ElMessage.error(`失败${fail}条`);
}

// ========== 修改模式 ==========
const isEdit = !!editPOSSYSID;
onMounted(async () => {
  if (isEdit) {
    // 修改模式：只初始化 editAsset，不调用 fetchAssets
    editAsset.value = {
      POSTYPEID: props.POSTYPEID || "",
      POSINDEX: props.POSINDEX || "",
      POS485ADDR: props.POS485ADDR || "",
      POSNETADDR: props.POSNETADDR || "",
      TERMINALID: props.TERMINALID || "",
      DBID: props.POSTYPEID || "",
      DF1: props.DF1 || "",
      DF2: props.DF2 || "",
      DF3: props.DF3 || "",
      DF4: props.DF4 || "",
      DF5: props.DF5 || "",
      DF6: props.DF6 || "",
      DF7: props.DF7 || "",
      DF8: props.DF8 || "",
      DF9: props.DF9 || "",
      DF10: props.DF10 || "",
      DF11: props.DF11 || "",
      DF12: props.DF12 || "",
      DF13: props.DF13 || "",
      DF14: props.DF14 || "",
      DF15: props.DF15 || "",
      DF16: props.DF16 || "",
      DF17: props.DF17 || "",
      DF18: props.DF18 || "",
      DF19: props.DF19 || "",
      DF20: props.DF20 || ""
    };
  } else {
    // 添加模式：获取资产列表
    await fetchAssets();
  }
});

async function handleSaveEdit() {
  const asset = editAsset.value;
  if (!asset.POSINDEX || !/^[1-6]$/.test(asset.POSINDEX)) {
    ElMessage.warning("测量点编号必须为1-6");
    return;
  }
  if (asset.POS485ADDR && !/^[0-9A-Fa-f]+$/.test(asset.POS485ADDR)) {
    ElMessage.warning("485地址必须为十进制或十六进制");
    return;
  }
  if (asset.POSNETADDR && !/^(\d{1,3}\.){3}\d{1,3}$/.test(asset.POSNETADDR)) {
    ElMessage.warning("网络地址格式错误");
    return;
  }
  const username = useUserStoreHook()?.username;
  const res = await UPDATEPOSITION({
    CMD: "UPDATEPOSITION",
    POSSYSID: editPOSSYSID,
    POSTYPEID: asset.POSTYPEID, // 资产唯一ID
    POSINDEX: asset.POSINDEX,
    POSID: "",
    POS485ADDR: asset.POS485ADDR,
    POSNETADDR: asset.POSNETADDR,
    POSSETPARAM1: "",
    POSSETPARAM2: "",
    POSSETPARAM3: "",
    POSSETPARAM4: "",
    POSSETPARAM5: "",
    UNAME: username
  });
  if (res.CMDRST === "0") {
    ElMessage.success("修改成功");
    // 修改成功后，更新资产状态
    await updateAsset({
      CMD: "UPDATEASSET",
      DBID: asset.DBID,
      DF1: asset.DF1, // 设备ID
      DF2: asset.DF2, // 设备名称
      DF3: asset.DF3, // 设备型号
      DF4: asset.DF4, // 设备类型
      DF5: asset.DF5, // 设备品牌
      DF6: "1", // 1=已安装
      DF7: asset.DF7, // 购置时间
      DF8: asset.DF8, // 所属单位
      DF9: asset.DF9, // 设备地址
      DF10: asset.DF10, // 终端ID
      DF11: asset.POSINDEX, // 测量点编号
      DF12: asset.DF12, // 其他信息
      DF13: asset.DF13, // 其他信息
      DF14: asset.DF14, // 其他信息
      DF15: asset.DF15, // 其他信息
      DF16: asset.DF16, // 其他信息
      DF17: asset.DF17, // 其他信息
      DF18: asset.DF18, // 其他信息
      DF19: asset.DF19, // 其他信息
      DF20: asset.DF20, // 其他信息
      UNAME: username
    });
    if (typeof props.onSuccess === "function") {
      props.onSuccess();
    }
  } else {
    ElMessage.error("修改失败：" + (res.ERRMSG || ""));
  }
}

let lastNetAddrValue = "";

function onIpInputNetAddr(row) {
  let val = row.POSNETADDR;
  // 只保留数字和点
  val = val.replace(/[^\d.]/g, "");
  // 判断是增加还是减少
  const isAdd = val.length > lastNetAddrValue.length;
  let parts = val.split(".");
  let newParts: string[] = [];
  for (let i = 0; i < parts.length; i++) {
    let part = parts[i];
    // 只保留前3位
    if (part.length > 3) part = part.slice(0, 3);
    // 超过255自动变255
    if (part.length === 3 && Number(part) > 255) part = "255";
    newParts.push(part);
    // 只有在增加输入时才自动补点
    if (
      isAdd &&
      part.length === 3 &&
      i < 3 &&
      parts.length <= 4 &&
      (parts[i + 1] === undefined || parts[i + 1] === "")
    ) {
      newParts.push("");
    }
  }
  // 组装新值
  let newVal = newParts.join(".").replace(/\.{2,}/g, ".");
  // 最多3个点
  let dotCount = (newVal.match(/\./g) || []).length;
  if (dotCount > 3) {
    let arr = newVal.split(".");
    newVal = arr.slice(0, 4).join(".");
  }
  row.POSNETADDR = newVal;
  lastNetAddrValue = newVal;
}

// 监听弹窗关闭事件
function onDialogClose() {
  if (saveSuccess.value && typeof props.onSuccess === "function") {
    props.onSuccess(); // 通知父页面刷新
  }
}
</script>

<template>
  <div @vue:beforeUnmount="onDialogClose">
    <div v-if="!isEdit">
      <el-form :inline="true" :model="filterForm" class="mb-2">
        <el-form-item label="设备ID">
          <el-input
            v-model="filterForm.DF1"
            placeholder="设备ID"
            clearable
            @input="doFilter"
          />
        </el-form-item>
        <el-form-item label="设备型号">
          <el-input
            v-model="filterForm.DF3"
            placeholder="设备型号"
            clearable
            @input="doFilter"
          />
        </el-form-item>
        <el-form-item label="设备类型">
          <el-input
            v-model="filterForm.DF4"
            placeholder="设备类型"
            clearable
            @input="doFilter"
          />
        </el-form-item>
        <el-form-item label="设备品牌">
          <el-select
            v-model="filterForm.DF5"
            placeholder="请选择设备品牌"
            style="width: 180px"
            clearable
            @change="doFilter"
          >
            <el-option
              v-for="item in brandOptions"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            />
          </el-select>
        </el-form-item>
        <el-button type="primary" @click="doFilter">筛选</el-button>
      </el-form>
      <el-table :data="filteredAssets" height="300" border>
        <el-table-column prop="DF1" label="设备ID" />
        <el-table-column prop="DF2" label="设备名称" />
        <el-table-column prop="DF3" label="设备型号" />
        <el-table-column prop="DF4" label="设备类型" />
        <el-table-column prop="DF5" label="设备品牌" />
        <el-table-column prop="DF7" label="购置时间" />
        <el-table-column label="操作" width="100">
          <template #default="{ row }">
            <el-button size="small" type="primary" @click="handleAddAsset(row)">
              添加
            </el-button>
          </template>
        </el-table-column>
      </el-table>
      <h4 class="mt-4">待配置测量点</h4>
      <el-table :data="selectedAssets" border>
        <el-table-column prop="DF1" label="设备ID" />
        <el-table-column prop="DF2" label="设备名称" />
        <el-table-column prop="DF3" label="设备型号" />
        <el-table-column prop="DF4" label="设备类型" />
        <el-table-column prop="DF5" label="设备品牌" />
        <el-table-column prop="DF7" label="购置时间" />
        <el-table-column label="测量点编号">
          <template #default="{ row }">
            <el-input v-model="row.POSINDEX" placeholder="1-6的测量点编号" />
          </template>
        </el-table-column>
        <el-table-column label="485地址">
          <template #default="{ row }">
            <el-input v-model="row.POS485ADDR" placeholder="485地址" />
          </template>
        </el-table-column>
        <el-table-column label="网络地址">
          <template #default="{ row }">
            <el-input
              v-model="row.POSNETADDR"
              placeholder="网络地址"
              @input="onIpInputNetAddr(row)"
            />
          </template>
        </el-table-column>
        <el-table-column label="操作" width="80">
          <template #default="{ row }">
            <el-button
              size="small"
              type="danger"
              @click="handleRemoveAsset(row)"
            >
              移除
            </el-button>
          </template>
        </el-table-column>
      </el-table>
      <el-button type="success" class="mt-4" @click="handleSave">
        保存配置
      </el-button>
    </div>
    <div v-else>
      <el-form label-width="120px" :model="editAsset">
        <el-form-item label="测量点编号" :rules="rule1_6">
          <el-input v-model="editAsset.POSINDEX" placeholder="测量点编号" />
        </el-form-item>
        <el-form-item label="485地址" :rules="ruleHEX">
          <el-input v-model="editAsset.POS485ADDR" placeholder="485地址" />
        </el-form-item>
        <el-form-item label="网络地址" :rules="ruleIP">
          <el-input
            v-model="editAsset.POSNETADDR"
            placeholder="网络地址"
            @input="onIpInputNetAddr(editAsset)"
          />
        </el-form-item>
      </el-form>
      <el-button type="primary" @click="handleSaveEdit">保存配置</el-button>
    </div>
  </div>
</template>
