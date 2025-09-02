<script setup lang="ts">
import { ref, watch, reactive, computed } from "vue";
import { useUserStoreHook } from "@/store/modules/user";
import { ElMessage, ElMessageBox } from "element-plus";
import {
  getParameterSetting,
  GET_TERM_RESULT,
  CANCLECOMMUNICATION
} from "@/api/system";
import {
  ruleIP,
  rulePort,
  ruleAPN,
  rule0_255,
  rule0_4095,
  rule0_3,
  rule1_63,
  rule1_96,
  ruleHEX8,
  rule0_9999,
  rule0_65535,
  rule0_16777215,
  rule0_4294967295
} from "@/views/position/rule";
import { pa } from "element-plus/es/locale/index.mjs";

const errorMap = reactive<Record<string, string>>({});
// 各模块参数校验规则
const rulesSETPARAM1 = {
  params1: rule0_255,
  params2: rule0_255,
  params3: rule0_255,
  params4: rule0_255,
  params5: rule0_4095, // 特殊处理，params5 是二进制位的组合
  params6: rule0_255,
  params7: rule0_255,
  params8: rule0_255,
  params9: rule0_255
};
const rulesSETPARAM2 = {
  params1: ruleIP,
  params2: rulePort,
  params3: ruleIP,
  params4: rulePort,
  params5: ruleAPN
};

const rulesSETPARAM3 = {
  params1: rule0_255,
  params2: rule0_255,
  params3: rule0_255,
  params4: rule0_255,
  params5: ruleHEX8
};
const rulesSETPARAM4 = {
  params1: rule0_9999,
  params2: rule0_9999,
  params3: rule0_9999,
  params4: rule0_9999,
  params5: rule0_9999,
  params6: rule0_9999,
  params7: rule0_9999,
  params8: rule0_9999,
  params9: rule0_9999,
  params10: rule0_9999,
  params11: rule0_9999,
  params12: rule0_9999,
  params13: rule0_9999,
  params14: rule0_9999,
  params15: rule0_9999,
  params16: rule0_9999,
  params17: rule0_9999,
  params18: rule0_9999,
  params19: rule0_9999,
  params20: rule0_9999,
  params21: rule0_9999,
  params22: rule0_9999,
  params23: rule0_9999,
  params24: rule0_9999,
  params25: rule0_9999,
  params26: rule0_9999,
  params27: rule0_9999,
  params28: rule0_9999,
  params29: rule0_9999
};
const rulesSETPARAM5 = {
  params1: rule0_255,
  periodUnit: rule0_3,
  period: rule1_63,
  params2: rule0_255,
  params3: rule1_96,
  params4: rule0_255
};
const rulesSETPARAM6 = {
  params1: rule0_255,
  params2: rule0_255,
  params3: rule0_255,
  params4: rule0_255
};

// 接收父组件传递的参数
const props = defineProps<{
  TERMINALID: string;
  SETPARAM1?: string;
  SETPARAM2?: string;
  SETPARAM3?: string;
  SETPARAM4?: string;
  SETPARAM5?: string;
  SETPARAM6?: string;
  SETPARAM8?: string;
  SETPARAM9?: string;
}>();

// 当前激活的模块tab
const activeTab = ref("SETPARAM2");
const sessionId = useUserStoreHook()?.SESSIONID;

const tabNameMap = {
  SETPARAM1: "上行通讯参数设置",
  SETPARAM2: "主站IP和端口",
  SETPARAM3: "上行通讯方式",
  SETPARAM4: "测量点限值参数",
  SETPARAM5: "定时任务设置",
  SETPARAM6: "其它参数",
  SETPARAM8: "终端电能表/交流采样装置配置参数"
};

// 获取当前tab对应的表单ref
const formRefs = {
  SETPARAM1: ref(),
  SETPARAM2: ref(),
  SETPARAM3: ref(),
  SETPARAM4: ref(),
  SETPARAM5: ref()
  // SETPARAM8: ref(), // 如有需要
  // SETPARAM6: ref(),
  // SETPARAM9: ref(),
};

function getInitParams(key, propValue) {
  const storageKey = `${key}_${props.TERMINALID}`;
  const local = localStorage.getItem(storageKey);
  if (local) {
    return parseParams(key, local, false);
  }
  return parseParams(key, propValue, true);
}

// 解析参数
function parseParams(key, paramStr, isRaw = false) {
  if (!paramStr) return {};
  const arr = paramStr.split(",");
  const obj: Record<string, any> = {};
  for (let i = 0; i < arr.length; i++) {
    obj[`params${i + 1}`] = arr[i];
  }

  // SETPARAM1 的 params1，读取时 ms 转为 20ms 单位
  if (key === "SETPARAM1" && obj[`params1`] && isRaw) {
    obj[`params1`] = Math.round(Number(obj[`params1`]) / 20).toString();
  }
  // 特殊处理 SETPARAM1 的 params5
  if (key === "SETPARAM1" && obj[`params5`]) {
    const binary = Number(obj[`params5`]).toString(2).padStart(3, "0");
    // 从右往左取位: 第1位->params7, 第2位->params8, 第3位->params9
    obj[`params7`] = binary.charAt(2) === "1" ? "1" : "0"; // 1类数据
    obj[`params8`] = binary.charAt(1) === "1" ? "1" : "0"; // 2类数据
    obj[`params9`] = binary.charAt(0) === "1" ? "1" : "0"; // 3类数据
  }
  // 特殊处理 SETPARAM3 的 params1
  if (key === "SETPARAM3" && obj[`params1`]) {
    const val = Number(obj[`params1`]);
    // D7: TCP/UDP
    obj[`protocol`] = ((val >> 7) & 0x01).toString(); // 0=TCP, 1=UDP
    // D5~D4: 工作模式
    obj[`mode`] = ((val >> 4) & 0x03).toString(); // 0=混合, 1=客户机, 2=服务器
    // D1~D0: 在线模式
    obj[`online`] = (val & 0x03).toString(); // 1=永久在线, 2=被动激活, 3=时段在线
  }

  //特殊处理 SETPARAM5 的 params1
  if (key === "SETPARAM5" && obj[`params1`]) {
    const val = Number(obj[`params1`]);
    // D7~D6: 定时上报周期单位
    obj[`periodUnit`] = ((val >> 6) & 0x03).toString(); // 0=分钟, 1=小时, 2=天, 3=月
    // D5~D0: 定时上报周期
    obj[`period`] = (val & 0x3f).toString();
  }

  if (key === "SETPARAM5" && obj[`params4`]) {
    // params4 是数据单元标识个数
    const unitsCount = Number(obj[`params4`]) || 0;
    // units 从第5项开始
    obj.units = arr.slice(4, 4 + unitsCount);
  }

  return obj;
}

// 在下发或保存前，需要把 params7/8/9 合并回 params5
function getSETPARAM1Params5() {
  const binary = [
    SETPARAM1.params9 === "1" ? "1" : "0", // 3类数据
    SETPARAM1.params8 === "1" ? "1" : "0", // 2类数据
    SETPARAM1.params7 === "1" ? "1" : "0" // 1类数据
  ].join("");
  return parseInt(binary, 2).toString();
}
// 在下发或保存前，需要把 SETPARAM3 的参数合并为 params1
function getSETPARAM3Params1() {
  // protocol: 0=TCP, 1=UDP
  // mode: 0=混合, 1=客户机, 2=服务器
  // online: 1=永久在线, 2=被动激活, 3=时段在线
  let val = 0;
  val |= (Number(SETPARAM3.protocol) & 0x01) << 7; // D7
  val |= (Number(SETPARAM3.mode) & 0x03) << 4; // D5~D4
  val |= Number(SETPARAM3.online) & 0x03; // D1~D0
  // 其它位为0
  return val.toString();
}
//在下发或保存前，需要把 SETPARAM5 的参数合并为 params1
function getSETPARAM5Params1() {
  // periodUnit: 0=分钟, 1=小时, 2=天, 3=月
  // period: 周期数值
  let val = 0;
  val |= (Number(SETPARAM5.periodUnit) & 0x03) << 6; // D7~D6
  val |= Number(SETPARAM5.period) & 0x3f; // D5~D0
  // 其它位为0
  return val.toString();
}

// 解析 SETPARAM8 的参数
function parseSETPARAM8(paramStr: string) {
  if (!paramStr) return { paramsnumber: "", rows: [] };
  const arr = paramStr.split(",");
  const paramsnumber = arr[0] || "";
  const rows: Array<{ [key: string]: string }> = [];
  const count = Math.max(0, Math.min(Number(paramsnumber) || 0, 2040));
  for (let i = 0; i < count; i++) {
    const row: { [key: string]: string } = {};
    for (let j = 0; j < 10; j++) {
      row[`params${j + 1}`] = arr[1 + i * 10 + j] || "";
    }
    rows.push(row);
  }
  return { paramsnumber, rows };
}

// 24小时勾选状态数组
const hourFlags = computed<number[]>({
  get() {
    // params5为十进制字符串，转为24位二进制字符串
    const bin = (parseInt(SETPARAM3.params5 || "0", 10) >>> 0)
      .toString(2)
      .padStart(24, "0");
    // 返回所有为1的下标
    return bin
      .split("")
      .map((v, i) => (v === "1" ? i : -1))
      .filter(i => i !== -1);
  },
  set(val: number[]) {
    // val为选中的小时下标数组
    let arr = Array(24).fill("0");
    val.forEach(i => {
      arr[i] = "1";
    });
    SETPARAM3.params5 = parseInt(arr.join(""), 2).toString();
  }
});

// 各模块参数
const SETPARAM1 = reactive({
  params1: "0", // 终端数传机延时时间RTS(单位20ms)
  params2: "0", // 终端作为启动站允许发送传输延时时间
  params3: "0", // 终端等待从动站响应的超时时间
  params4: "0", // 重发次数
  params5: "0", // 默认1,2,3类数据不自动上报
  params6: "0", // 心跳周期(单位分钟)
  params7: "0", // 1类数据不自动上报
  params8: "0", // 2类数据不自动上报
  params9: "0", // 3类数据不自动上报
  ...getInitParams("SETPARAM1", props.SETPARAM1)
});
const SETPARAM2 = reactive({
  params1: "",
  params2: "",
  params3: "",
  params4: "",
  params5: "cmnet", // 默认 APN
  ...getInitParams("SETPARAM2", props.SETPARAM2)
});
const SETPARAM3 = reactive({
  protocol: "0", // 默认选中 TCP
  mode: "0", // 默认选中 混合模式
  online: "1", // 默认选中 永久在线
  params1: "",
  params2: "0",
  params3: "0",
  params4: "0",
  params5: "FFFFFF",
  ...getInitParams("SETPARAM3", props.SETPARAM3)
});
const SETPARAM4 = reactive({
  params1: "0",
  params2: "0",
  params3: "0",
  params4: "0",
  params5: "0",
  params6: "0",
  params7: "0",
  params8: "0",
  params9: "0",
  params10: "0",
  params11: "0",
  params12: "0",
  params13: "0",
  params14: "0",
  params15: "0",
  params16: "0",
  params17: "0",
  params18: "0",
  params19: "0",
  params20: "0",
  params21: "0",
  params22: "0",
  params23: "0",
  params24: "0",
  params25: "0",
  params26: "0",
  params27: "0",
  params28: "0",
  params29: "0",
  params30: "0",
  ...getInitParams("SETPARAM4", props.SETPARAM4)
});
const SETPARAM5 = reactive({
  pn: "1", // 任务序号
  params1: "",
  periodUnit: "0", // 周期单位 0-分 1-时 2-日 3-月
  period: "1", // 周期数值
  params2: "000101000000", // 上报基准时间
  params3: "1", // 曲线抽取数据倍率
  params4: "0", // 数据单元标识个数
  units: [], // 数据单元标识数组
  ...parseParams("SETPARAM5", props.SETPARAM5)
});
const SETPARAM6 = reactive({
  params1: "",
  params2: "",
  params3: "",
  params4: "",
  ...getInitParams("SETPARAM6", props.SETPARAM6)
});
const SETPARAM8 = reactive({
  ...parseSETPARAM8(props.SETPARAM8)
});
const SETPARAM9 = reactive({
  params1: "",
  ...getInitParams("SETPARAM9", props.SETPARAM9)
});

const tabConfig = {
  SETPARAM1: {
    FN: "1",
    PN: "0",
    PARAMS: () => ({ SETPARAM1 })
  },
  SETPARAM2: {
    FN: "3",
    PN: "0",
    PARAMS: () => ({ SETPARAM2 })
  },
  SETPARAM3: {
    FN: "8",
    PN: "0",
    PARAMS: () => ({ SETPARAM3 })
  },
  SETPARAM4: {
    FN: "26",
    PN: "0",
    PARAMS: () => ({ SETPARAM4 })
  },
  SETPARAM5: {
    FN: "65",
    PN: SETPARAM5.pn || "0", // 任务序号
    PARAMS: () => ({ SETPARAM5 })
  },
  SETPARAM6: {
    FN: "6",
    PN: "0",
    PARAMS: () => ({ SETPARAM6 })
  },
  SETPARAM8: {
    FN: "10",
    PN: "0",
    PARAMS: () => ({ SETPARAM8 })
  },
  SETPARAM9: {
    FN: "67",
    PN: "0",
    PARAMS: () => ({ SETPARAM9 })
  }
};

const tabModelMap = {
  SETPARAM1,
  SETPARAM2,
  SETPARAM3,
  SETPARAM4,
  SETPARAM5,
  SETPARAM6,
  SETPARAM8,
  SETPARAM9
};

watch(
  () => props.SETPARAM1,
  val => {
    Object.assign(SETPARAM1, parseParams("SETPARAM1", val));
    localStorage.setItem(
      `SETPARAM1_${props.TERMINALID}`,
      stringifyParams("SETPARAM1", SETPARAM1)
    );
  }
);
watch(
  () => props.SETPARAM2,
  val => {
    Object.assign(SETPARAM2, parseParams("SETPARAM2", val));
    localStorage.setItem(
      `SETPARAM2_${props.TERMINALID}`,
      stringifyParams("SETPARAM2", SETPARAM2)
    );
  }
);
watch(
  () => props.SETPARAM3,
  val => {
    Object.assign(SETPARAM3, parseParams("SETPARAM3", val));
    localStorage.setItem(
      `SETPARAM3_${props.TERMINALID}`,
      stringifyParams("SETPARAM3", SETPARAM3)
    );
  }
);
watch(
  () => props.SETPARAM4,
  val => {
    Object.assign(SETPARAM4, parseParams("SETPARAM4", val));
    localStorage.setItem(
      `SETPARAM4_${props.TERMINALID}`,
      stringifyParams("SETPARAM4", SETPARAM4)
    );
  }
);
watch(
  () => SETPARAM5.params4,
  val => {
    const n = Math.max(0, Math.min(Number(val) || 0, 255));
    while (SETPARAM5.units.length < n) SETPARAM5.units.push("");
    SETPARAM5.units.length = n;
  }
);
watch(
  () => props.SETPARAM6,
  val => {
    Object.assign(SETPARAM6, parseParams("SETPARAM6", val));
    localStorage.setItem(
      `SETPARAM6_${props.TERMINALID}`,
      stringifyParams("SETPARAM6", SETPARAM6)
    );
  }
);
watch(
  () => SETPARAM8.paramsnumber,
  val => {
    const count = Math.max(0, Math.min(Number(val) || 0, 2040));
    // 补全或裁剪 rows
    while (SETPARAM8.rows.length < count) {
      SETPARAM8.rows.push({
        params1: "",
        params2: "",
        params3: "",
        params4: "",
        params5: "",
        params6: "",
        params7: "",
        params8: "",
        params9: "",
        params10: ""
      });
    }
    SETPARAM8.rows.length = count;
    for (let i = 0; i < count; i++) {
      SETPARAM8.rows[i].params1 = String(i + 1);
    }
  }
);

function stringifySETPARAM8(SETPARAM8) {
  const arr = [SETPARAM8.paramsnumber];
  for (const row of SETPARAM8.rows) {
    for (let j = 1; j <= 10; j++) {
      arr.push(row[`params${j}`] || "");
    }
  }
  return arr.join(",");
}

function stringifyParams(tab: string, paramsObj: any) {
  if (tab === "SETPARAM8") {
    return stringifySETPARAM8(paramsObj);
  }
  const arr: string[] = [];
  if (tab === "SETPARAM1") {
    arr.push(
      paramsObj.params1,
      paramsObj.params2,
      paramsObj.params3,
      paramsObj.params4,
      paramsObj.params5,
      paramsObj.params6
    );
  } else if (tab === "SETPARAM2") {
    arr.push(
      paramsObj.params1,
      paramsObj.params2,
      paramsObj.params3,
      paramsObj.params4,
      paramsObj.params5
    );
  } else if (tab === "SETPARAM3") {
    arr.push(
      // paramsObj.protocol,
      // paramsObj.mode,
      // paramsObj.online,
      paramsObj.params1,
      paramsObj.params2,
      paramsObj.params3,
      paramsObj.params4,
      paramsObj.params5
    );
  } else if (tab === "SETPARAM4") {
    arr.push(
      paramsObj.params1,
      paramsObj.params2,
      paramsObj.params3,
      paramsObj.params4,
      paramsObj.params5,
      paramsObj.params6,
      paramsObj.params7,
      paramsObj.params8,
      paramsObj.params9,
      paramsObj.params10,
      paramsObj.params11,
      paramsObj.params12,
      paramsObj.params13,
      paramsObj.params14,
      paramsObj.params15,
      paramsObj.params16,
      paramsObj.params17,
      paramsObj.params18,
      paramsObj.params19,
      paramsObj.params20,
      paramsObj.params21,
      paramsObj.params22,
      paramsObj.params23,
      paramsObj.params24,
      paramsObj.params25,
      paramsObj.params26,
      paramsObj.params27,
      paramsObj.params28,
      paramsObj.params29
    );
  } else if (tab === "SETPARAM5") {
    arr.push(
      paramsObj.params1,
      paramsObj.params2,
      paramsObj.params3,
      paramsObj.params4
    );
    // 数据单元标识数组
    arr.push(...paramsObj.units);
  }
  // 其它 tab 同理
  return arr.join(",");
}

// 通用校验函数
function validateField(value: string, rulesArr: any[]): string | null {
  for (const rule of rulesArr) {
    // 必填
    if (rule.required && (!value || value === "")) {
      return rule.message;
    }
    // 正则
    if (rule.pattern && !rule.pattern.test(value)) {
      return rule.message;
    }
    // 自定义 validator
    if (rule.validator) {
      let errorMsg: string | null = null;
      rule.validator(rule, value, (err?: Error) => {
        if (err) errorMsg = err.message;
      });
      if (errorMsg) return errorMsg;
    }
  }
  return null;
}

// 通用保存前校验
function handleSave(tab: string) {
  // 获取当前表单数据和规则
  const model = tabModelMap[tab];
  const rulesObj = {
    SETPARAM1: rulesSETPARAM1,
    SETPARAM2: rulesSETPARAM2,
    SETPARAM3: rulesSETPARAM3,
    SETPARAM4: rulesSETPARAM4,
    SETPARAM5: rulesSETPARAM5,
    SETPARAM6: rulesSETPARAM6
    // SETPARAM8、SETPARAM9如有需要可补充
  }[tab];

  Object.keys(errorMap).forEach(k => (errorMap[k] = ""));
  let hasError = false;
  // 校验所有字段
  for (const key in rulesObj) {
    // 特殊处理 SETPARAM5 的 units 数组
    if (
      tab === "SETPARAM5" &&
      key === "params5" &&
      Array.isArray(model.units)
    ) {
      for (let i = 0; i < model.units.length; i++) {
        const msg = validateField(model.units[i], rulesObj[key]);
        if (msg) {
          errorMap[`units${i}`] = msg;
          hasError = true;
        } else {
          errorMap[`units${i}`] = "";
        }
      }
      continue;
    }
    // 普通字段
    const msg = validateField(model[key], rulesObj[key]);
    if (msg) {
      errorMap[key] = msg;
      hasError = true;
    } else {
      errorMap[key] = "";
    }
  }
  if (hasError) {
    // ElMessage.error("请检查红框提示内容！");
    return;
  }
  doSave(tab);
}

// 原保存逻辑抽到 doSave
function doSave(tab) {
  if (tab === "SETPARAM1") {
    SETPARAM1.params5 = getSETPARAM1Params5();
  }
  if (tab === "SETPARAM3") {
    SETPARAM3.params1 = getSETPARAM3Params1();
  }
  if (tab === "SETPARAM5") {
    SETPARAM5.params1 = getSETPARAM5Params1();
  }
  if (tab === "SETPARAM8") {
    const str = stringifySETPARAM8(SETPARAM8);
    localStorage.setItem(`SETPARAM8_${props.TERMINALID}`, str);
    ElMessage.success(`已保存${tabNameMap[tab] || tab}参数`);
    return;
  }
  const config = tabConfig[tab];
  if (!config) return;
  const paramsObj = config.PARAMS();
  const key = Object.keys(paramsObj)[0];
  const storageKey = `${key}_${props.TERMINALID}`;
  // 保存为协议字符串格式
  const paramStr = stringifyParams(tab, paramsObj[key]);
  localStorage.setItem(storageKey, paramStr);
  ElMessage.success(`已保存${tabNameMap[tab] || tab}参数`);
}
async function handleTaskToggle() {
  // 启动时0x55（十进制85），停止时0xaa（十进制170）
  const target = SETPARAM9.params1 === "1" ? "170" : "85";
  const paramStr = [target].join(",");
  const username = useUserStoreHook()?.username;
  await sendWithPolling({
    getParamSettingArgs: {
      CMD: "COMMUNICATION",
      TERMINALID: props.TERMINALID,
      AFN: "4",
      FN: tabConfig.SETPARAM9.FN,
      PN: tabConfig.SETPARAM9.PN,
      PARAMS: paramStr,
      UNAME: username,
      SESSIONID: sessionId
    },
    successMsg: `定时任务已${target === "85" ? "启动" : "停止"}`,
    failMsg: "操作失败",
    pollingSuccess: () => {
      SETPARAM9.params1 = target === "85" ? "1" : "0";
    },
    pollingFail: () => {}
  });
}

async function handleSend(tab) {
  const config = tabConfig[tab];
  if (!config) return;
  const key = Object.keys(config.PARAMS())[0];
  const storageKey = `${key}_${props.TERMINALID}`;
  let paramStr = localStorage.getItem(storageKey);
  if (!paramStr) {
    ElMessage.error("请先保存参数再下发！");
    return;
  }
  const PARAMS = paramStr;
  const username = useUserStoreHook()?.username;
  await sendWithPolling({
    getParamSettingArgs: {
      CMD: "COMMUNICATION",
      TERMINALID: props.TERMINALID,
      AFN: "4",
      FN: config.FN,
      PN: config.PN,
      PARAMS,
      UNAME: username,
      SESSIONID: sessionId
    },
    successMsg: `下发${tabNameMap[tab] || tab}参数成功`,
    failMsg: `下发${tabNameMap[tab] || tab}参数失败`,
    pollingSuccess: () => {},
    pollingFail: () => {}
  });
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
    const interval = 5000;
    const maxTime = 5 * 60 * 1000;
    let elapsed = 0;
    const username = useUserStoreHook()?.username;
    async function pollResult() {
      if (isCanceled || dialogClosed) {
        await CANCLECOMMUNICATION({
          CMD: "CANCLECOMMUNICATION",
          CMDINDEX,
          UNAME: username,
          TERMINALID: props.TERMINALID
        });
        if (isCanceled) ElMessage.info("已取消下发");
        return;
      }
      if (elapsed >= maxTime) {
        await CANCLECOMMUNICATION({
          CMD: "CANCLECOMMUNICATION",
          CMDINDEX,
          UNAME: username,
          TERMINALID: props.TERMINALID
        });
        ElMessage.error("下发超时，已自动取消");
        return;
      }
      const result = await GET_TERM_RESULT({
        CMD: "GET_TERM_RESULT",
        CMDINDEX,
        UNAME: username
      });
      if (result && result.CMDSTATE === "1" && result.BACKDATA !== "0") {
        ElMessage.success(successMsg);
        pollingSuccess && pollingSuccess(result);
        dialogClosed = true;
        ElMessageBox.close(); // 关闭弹窗
        return;
      } else if (result && result.CMDSTATE === "0") {
        elapsed += interval;
        setTimeout(pollResult, interval);
      } else {
        ElMessage.error(result.BACKEXPLAIN || failMsg);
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

// 这里可以调用接口读取设备参数
async function handleRead(tab) {
  const config = tabConfig[tab];
  if (!config) return;

  const username = useUserStoreHook()?.username;
  await sendWithPolling({
    getParamSettingArgs: {
      CMD: "COMMUNICATION",
      TERMINALID: props.TERMINALID,
      AFN: "10",
      FN: config.FN,
      PN: config.PN,
      PARAMS: "",
      UNAME: username,
      SESSIONID: sessionId
    },
    successMsg: `读取${tabNameMap[tab] || tab}参数成功`,
    failMsg: `读取${tabNameMap[tab] || tab}参数失败`,
    pollingSuccess: (res: { BACKDATA?: string; [key: string]: any }) => {
      if (tab === "SETPARAM8" && res.BACKDATA) {
        interface SETPARAM8Row {
          [key: string]: string;
        }
        interface SETPARAM8Obj {
          paramsnumber: string;
          rows: SETPARAM8Row[];
        }
        const obj: SETPARAM8Obj = parseSETPARAM8(res.BACKDATA);
        SETPARAM8.paramsnumber = obj.paramsnumber;
        SETPARAM8.rows = obj.rows;
      } else if (res.BACKDATA && tab.startsWith("SETPARAM")) {
        const parsed = parseParams(tab, res.BACKDATA);
        Object.assign(tabModelMap[tab], parsed);
      }
    },
    pollingFail: () => {}
  });
}

let lastIpValue: Record<"params1" | "params3", string> = {
  params1: "",
  params3: ""
};

function onIpInput(key: "params1" | "params3") {
  let val = SETPARAM2[key];
  // 只保留数字和点
  val = val.replace(/[^\d.]/g, "");
  // 判断是增加还是减少
  const isAdd = val.length > lastIpValue[key].length;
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
  SETPARAM2[key] = newVal;
  lastIpValue[key] = newVal;
}

function getSETPARAM8Label(n: number) {
  switch (n) {
    case 1:
      return "电能表/交流采样装置序号";
    case 2:
      return "所属测量点号";
    case 3:
      return "通信速率及端口号";
    case 4:
      return "通信协议类型";
    case 5:
      return "通信地址";
    case 6:
      return "通信密码";
    case 7:
      return "电能费率个数";
    case 8:
      return "有功电能示值整数位及小数位个数";
    case 9:
      return "所属采集器通信地址";
    case 10:
      return "用户大类号及用户小类号";
    default:
      return `其它参数${n}`;
  }
}
</script>

<template>
  <!-- <el-dialog
    title="参数设置"
    :model-value="true"
    width="600px"
    @close="$emit('close')"
  > -->
  <el-tabs v-model="activeTab">
    <!-- 主站IP和端口SETPARAM2 -->
    <el-tab-pane label="主站IP和端口" name="SETPARAM2">
      <el-form :model="SETPARAM2" label-width="150px">
        <el-form-item label="主站IP" :error="errorMap.params1">
          <el-input
            v-model="SETPARAM2.params1"
            style="width: 300px"
            :class="{ 'is-error': errorMap.params1 }"
            @input="onIpInput('params1')"
          />
        </el-form-item>
        <el-form-item label="主站端口" :error="errorMap.params2">
          <el-input
            v-model="SETPARAM2.params2"
            style="width: 150px"
            :class="{ 'is-error': errorMap.params2 }"
          />
        </el-form-item>
        <el-form-item label="备用IP" :error="errorMap.params3">
          <el-input
            v-model="SETPARAM2.params3"
            style="width: 300px"
            :class="{ 'is-error': errorMap.params3 }"
            @input="onIpInput('params3')"
          />
        </el-form-item>
        <el-form-item label="备用端口" :error="errorMap.params4">
          <el-input
            v-model="SETPARAM2.params4"
            style="width: 150px"
            :class="{ 'is-error': errorMap.params4 }"
          />
        </el-form-item>
        <el-form-item label="APN(接入点名称)" :error="errorMap.params5">
          <el-input
            v-model="SETPARAM2.params5"
            style="width: 150px"
            :class="{ 'is-error': errorMap.params5 }"
          />
        </el-form-item>
      </el-form>
      <el-button @click="handleRead('SETPARAM2')">读取参数</el-button>
      <el-button type="primary" @click="handleSave('SETPARAM2')">
        保存参数
      </el-button>
      <el-button type="success" @click="handleSend('SETPARAM2')">
        下发到设备
      </el-button>
    </el-tab-pane>
    <el-tab-pane label="上行通讯参数设置" name="SETPARAM1">
      <el-form :model="SETPARAM1" label-width="300px">
        <el-form-item
          label="终端数传机延时时间RTS(单位20ms)"
          :error="errorMap.params1"
        >
          <el-input
            v-model="SETPARAM1.params1"
            style="width: 100px"
            :class="{ 'is-error': errorMap.params1 }"
          />
        </el-form-item>
        <el-form-item
          label="终端作为启动站允许发送传输延时时间"
          :error="errorMap.params2"
        >
          <el-input
            v-model="SETPARAM1.params2"
            style="width: 100px"
            :class="{ 'is-error': errorMap.params2 }"
          />
        </el-form-item>
        <el-form-item
          label="终端等待从动站响应的超时时间"
          :error="errorMap.params3"
        >
          <el-input
            v-model="SETPARAM1.params3"
            style="width: 100px"
            :class="{ 'is-error': errorMap.params3 }"
          />
        </el-form-item>
        <el-form-item
          label="终端等待从动站响应的重发次数"
          :error="errorMap.params4"
        >
          <el-input
            v-model="SETPARAM1.params4"
            style="width: 100px"
            :class="{ 'is-error': errorMap.params4 }"
          />
        </el-form-item>
        <el-form-item label="需要主站确认的通信服务（CON=1）的标志">
          <el-checkbox
            v-model="SETPARAM1.params7"
            :true-label="'1'"
            :false-label="'0'"
          >
            1类数据自动上报
          </el-checkbox>
          <el-checkbox
            v-model="SETPARAM1.params8"
            :true-label="'1'"
            :false-label="'0'"
          >
            2类数据自动上报
          </el-checkbox>
          <el-checkbox
            v-model="SETPARAM1.params9"
            :true-label="'1'"
            :false-label="'0'"
          >
            3类数据自动上报
          </el-checkbox>
        </el-form-item>
        <el-form-item label="心跳周期(单位分钟)" :error="errorMap.params6">
          <el-input
            v-model="SETPARAM1.params6"
            style="width: 100px"
            :class="{ 'is-error': errorMap.params6 }"
          />
        </el-form-item>
      </el-form>
      <el-button @click="handleRead('SETPARAM1')">读取参数</el-button>
      <el-button type="primary" @click="handleSave('SETPARAM1')">
        保存参数
      </el-button>
      <el-button type="success" @click="handleSend('SETPARAM1')">
        下发到设备
      </el-button>
    </el-tab-pane>
    <el-tab-pane label="上行通讯方式" name="SETPARAM3">
      <el-form :model="SETPARAM3">
        <el-form-item label="通讯协议" label-width="150px">
          <el-radio-group v-model="SETPARAM3.protocol">
            <el-radio label="0">TCP</el-radio>
            <el-radio label="1">UDP</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="工作模式" label-width="150px">
          <el-radio-group v-model="SETPARAM3.mode">
            <el-radio label="0">混合模式</el-radio>
            <el-radio label="1">客户机</el-radio>
            <el-radio label="2">服务器</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="在线模式" label-width="150px">
          <el-radio-group v-model="SETPARAM3.online">
            <el-radio label="1">永久在线</el-radio>
            <el-radio label="2">被动激活</el-radio>
            <el-radio label="3">时段在线</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item
          label="永久在线、时段在线模式重拨间隔(s)"
          label-width="300px"
          :error="errorMap.params2"
        >
          <el-input
            v-model="SETPARAM3.params2"
            style="width: 100px"
            :class="{ 'is-error': errorMap.params2 }"
          />
        </el-form-item>
        <el-form-item
          label="被动激活模式重拨次数"
          label-width="300px"
          :error="errorMap.params3"
        >
          <el-input
            v-model="SETPARAM3.params3"
            style="width: 100px"
            :class="{ 'is-error': errorMap.params3 }"
          />
        </el-form-item>
        <el-form-item
          label="被动激活模式连续无通信自动断线时间(min)"
          label-width="300px"
          :error="errorMap.params4"
        >
          <el-input
            v-model="SETPARAM3.params4"
            style="width: 100px"
            :class="{ 'is-error': errorMap.params4 }"
          />
        </el-form-item>
        <!-- <el-form-item label="时段在线模式允许在线时段标志" label-width="300px">
          <el-checkbox-group v-model="hourFlags">
            <el-checkbox v-for="h in 24" :key="h" :label="h - 1">
              {{ h - 1 }}点
            </el-checkbox>
          </el-checkbox-group>
        </el-form-item> -->
      </el-form>
      <el-button @click="handleRead('SETPARAM3')">读取参数</el-button>
      <el-button type="primary" @click="handleSave('SETPARAM3')">
        保存参数
      </el-button>
      <el-button type="success" @click="handleSend('SETPARAM3')">
        下发到设备
      </el-button>
    </el-tab-pane>
    <el-tab-pane label="测量点限值参数" name="SETPARAM4">
      <el-form :model="SETPARAM4" label-width="200px">
        <!-- 电压合格率判别参数 -->
        <el-row align="middle" style="margin-bottom: 10px">
          <el-col :span="4" style="font-weight: bold">
            电压合格率判别参数
          </el-col>
          <el-col :span="6">
            <el-form-item
              label="电压合格上限"
              label-width="150px"
              :error="errorMap.params1"
            >
              <el-input
                v-model="SETPARAM4.params1"
                style="width: 100px"
                :class="{ 'is-error': errorMap.params1 }"
              />
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item
              label="电压合格下限"
              label-width="150px"
              :error="errorMap.params2"
            >
              <el-input
                v-model="SETPARAM4.params2"
                style="width: 100px"
                :class="{ 'is-error': errorMap.params2 }"
              />
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item
              label="电压断相门限"
              label-width="150px"
              :error="errorMap.params3"
            >
              <el-input
                v-model="SETPARAM4.params3"
                style="width: 100px"
                :class="{ 'is-error': errorMap.params3 }"
              />
            </el-form-item>
          </el-col>
        </el-row>

        <!-- 过压判别参数 -->
        <el-row align="middle" style="margin-bottom: 10px">
          <el-col :span="4" style="font-weight: bold">过压判别参数</el-col>
          <el-col :span="6">
            <el-form-item
              label="电压上上限（过压门限）"
              label-width="150px"
              :error="errorMap.params4"
            >
              <el-input
                v-model="SETPARAM4.params4"
                style="width: 100px"
                :class="{ 'is-error': errorMap.params4 }"
              />
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item
              label="越限持续时间"
              label-width="150px"
              :error="errorMap.params5"
            >
              <el-input
                v-model="SETPARAM4.params5"
                style="width: 100px"
                :class="{ 'is-error': errorMap.params5 }"
              />
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item
              label="越限恢复系数"
              label-width="150px"
              :error="errorMap.params6"
            >
              <el-input
                v-model="SETPARAM4.params6"
                style="width: 100px"
                :class="{ 'is-error': errorMap.params6 }"
              />
            </el-form-item>
          </el-col>
        </el-row>

        <!-- 欠压判别参数 -->
        <el-row align="middle" style="margin-bottom: 10px">
          <el-col :span="4" style="font-weight: bold">欠压判别参数</el-col>
          <el-col :span="6">
            <el-form-item
              label="电压下下限（欠压门限）"
              label-width="150px"
              :error="errorMap.params7"
            >
              <el-input
                v-model="SETPARAM4.params7"
                style="width: 100px"
                :class="{ 'is-error': errorMap.params7 }"
              />
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item
              label="越限持续时间"
              label-width="150px"
              :error="errorMap.params8"
            >
              <el-input
                v-model="SETPARAM4.params8"
                style="width: 100px"
                :class="{ 'is-error': errorMap.params8 }"
              />
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item
              label="越限恢复系数"
              label-width="150px"
              :error="errorMap.params9"
            >
              <el-input
                v-model="SETPARAM4.params9"
                style="width: 100px"
                :class="{ 'is-error': errorMap.params9 }"
              />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row align="middle" style="margin-bottom: 10px">
          <el-col :span="4" />
          <el-col :span="6">
            <el-form-item
              label="相电流上上限（过流门限）"
              label-width="150px"
              :error="errorMap.params10"
            >
              <el-input
                v-model="SETPARAM4.params10"
                style="width: 100px"
                :class="{ 'is-error': errorMap.params10 }"
              />
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item
              label="越限持续时间"
              label-width="150px"
              :error="errorMap.params11"
            >
              <el-input
                v-model="SETPARAM4.params11"
                style="width: 100px"
                :class="{ 'is-error': errorMap.params11 }"
              />
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item
              label="越限恢复系数"
              label-width="150px"
              :error="errorMap.params12"
            >
              <el-input
                v-model="SETPARAM4.params12"
                style="width: 100px"
                :class="{ 'is-error': errorMap.params12 }"
              />
            </el-form-item>
          </el-col>
        </el-row>

        <!-- 超额定电流判别参数 -->
        <el-row align="middle" style="margin-bottom: 10px">
          <el-col :span="4" style="font-weight: bold">
            超额定电流判别参数
          </el-col>
          <el-col :span="6">
            <el-form-item
              label="相电流上上限（额定电流门限）"
              label-width="150px"
              :error="errorMap.params13"
            >
              <el-input
                v-model="SETPARAM4.params13"
                style="width: 100px"
                :class="{ 'is-error': errorMap.params13 }"
              />
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item
              label="越限持续时间"
              label-width="150px"
              :error="errorMap.params14"
            >
              <el-input
                v-model="SETPARAM4.params14"
                style="width: 100px"
                :class="{ 'is-error': errorMap.params14 }"
              />
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item
              label="越限恢复系数"
              label-width="150px"
              :error="errorMap.params15"
            >
              <el-input
                v-model="SETPARAM4.params15"
                style="width: 100px"
                :class="{ 'is-error': errorMap.params15 }"
              />
            </el-form-item>
          </el-col>
        </el-row>

        <!-- 零序电流超限判别参数 -->
        <el-row align="middle" style="margin-bottom: 10px">
          <el-col :span="4" style="font-weight: bold">
            零序电流超限判别参数
          </el-col>
          <el-col :span="6">
            <el-form-item
              label="零序电流上限"
              label-width="150px"
              :error="errorMap.params16"
            >
              <el-input
                v-model="SETPARAM4.params16"
                style="width: 100px"
                :class="{ 'is-error': errorMap.params16 }"
              />
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item
              label="越限持续时间"
              label-width="150px"
              :error="errorMap.params17"
            >
              <el-input
                v-model="SETPARAM4.params17"
                style="width: 100px"
                :class="{ 'is-error': errorMap.params17 }"
              />
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item
              label="越限恢复系数"
              label-width="150px"
              :error="errorMap.params18"
            >
              <el-input
                v-model="SETPARAM4.params18"
                style="width: 100px"
                :class="{ 'is-error': errorMap.params18 }"
              />
            </el-form-item>
          </el-col>
        </el-row>

        <!-- 视在功率超限判别参数 -->
        <el-row align="middle" style="margin-bottom: 10px">
          <el-col :span="4" style="font-weight: bold">
            视在功率超限判别参数
          </el-col>
          <el-col :span="6">
            <el-form-item
              label="视在功率上上限"
              label-width="150px"
              :error="errorMap.params19"
            >
              <el-input
                v-model="SETPARAM4.params19"
                style="width: 100px"
                :class="{ 'is-error': errorMap.params19 }"
              />
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item
              label="越限持续时间"
              label-width="150px"
              :error="errorMap.params20"
            >
              <el-input
                v-model="SETPARAM4.params20"
                style="width: 100px"
                :class="{ 'is-error': errorMap.params20 }"
              />
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item
              label="越限恢复系数"
              label-width="150px"
              :error="errorMap.params21"
            >
              <el-input
                v-model="SETPARAM4.params21"
                style="width: 100px"
                :class="{ 'is-error': errorMap.params21 }"
              />
            </el-form-item>
          </el-col>
        </el-row>

        <!-- 视在功率下限判别参数 -->
        <el-row align="middle" style="margin-bottom: 10px">
          <el-col :span="4" style="font-weight: bold">
            视在功率下限判别参数
          </el-col>
          <el-col :span="6">
            <el-form-item
              label="视在功率上限"
              label-width="150px"
              :error="errorMap.params22"
            >
              <el-input
                v-model="SETPARAM4.params22"
                style="width: 100px"
                :class="{ 'is-error': errorMap.params22 }"
              />
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item
              label="越限持续时间"
              label-width="150px"
              :error="errorMap.params23"
            >
              <el-input
                v-model="SETPARAM4.params23"
                style="width: 100px"
                :class="{ 'is-error': errorMap.params23 }"
              />
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item
              label="越限恢复系数"
              label-width="150px"
              :error="errorMap.params24"
            >
              <el-input
                v-model="SETPARAM4.params24"
                style="width: 100px"
                :class="{ 'is-error': errorMap.params24 }"
              />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row align="middle" style="margin-bottom: 10px">
          <el-col :span="4" />
          <el-col :span="6">
            <el-form-item
              label="越限持续时间"
              label-width="150px"
              :error="errorMap.params25"
            >
              <el-input
                v-model="SETPARAM4.params25"
                style="width: 100px"
                :class="{ 'is-error': errorMap.params25 }"
              />
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item
              label="网速最低值"
              label-width="150px"
              :error="errorMap.params26"
            >
              <el-input
                v-model="SETPARAM4.params26"
                style="width: 100px"
                :class="{ 'is-error': errorMap.params26 }"
              />
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item
              label="网速累加和"
              label-width="150px"
              :error="errorMap.params27"
            >
              <el-input
                v-model="SETPARAM4.params27"
                style="width: 100px"
                :class="{ 'is-error': errorMap.params27 }"
              />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row align="middle" style="margin-bottom: 10px">
          <el-col :span="4" />
          <el-col :span="6">
            <el-form-item
              label="下限持续时间"
              label-width="150px"
              :error="errorMap.params28"
            >
              <el-input
                v-model="SETPARAM4.params28"
                style="width: 100px"
                :class="{ 'is-error': errorMap.params28 }"
              />
            </el-form-item>
          </el-col>
        </el-row>

        <!-- 复位路由器 -->
        <el-row align="middle" style="margin-bottom: 10px">
          <el-col :span="4" style="font-weight: bold">
            复位路由器(1为发送告警时0为不使能)
          </el-col>
          <el-col :span="6">
            <el-form-item
              label="网速复位使能操作"
              label-width="150px"
              :error="errorMap.params29"
            >
              <el-input
                v-model="SETPARAM4.params29"
                style="width: 100px"
                :class="{ 'is-error': errorMap.params29 }"
              />
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <el-button @click="handleRead('SETPARAM4')">读取参数</el-button>
      <el-button type="primary" @click="handleSave('SETPARAM4')">
        保存参数
      </el-button>
      <el-button type="success" @click="handleSend('SETPARAM4')">
        下发到设备
      </el-button>
    </el-tab-pane>
    <el-tab-pane label="定时任务设置" name="SETPARAM5">
      <el-form :model="SETPARAM5" label-width="150px">
        <el-form-item label="定时任务控制">
          <el-button
            :type="SETPARAM9.params1 === '1' ? 'danger' : 'success'"
            @click="handleTaskToggle"
          >
            {{ SETPARAM9.params1 === "1" ? "停止" : "启动" }}
          </el-button>
          <el-button style="margin-left: 20px" @click="handleRead('SETPARAM9')">
            读取定时任务状态
          </el-button>
        </el-form-item>
        <el-form-item label="任务序号(PN)" :error="errorMap.pn">
          <el-input
            v-model="SETPARAM5.pn"
            style="width: 100px"
            :class="{ 'is-error': errorMap.pn }"
          />
        </el-form-item>
        <el-form-item label="定时上报周期单位">
          <el-select v-model="SETPARAM5.periodUnit" style="width: 100px">
            <el-option label="分" value="0" />
            <el-option label="时" value="1" />
            <el-option label="日" value="2" />
            <el-option label="月" value="3" />
          </el-select>
        </el-form-item>
        <el-form-item label="定时上报周期" :error="errorMap.period">
          <el-input
            v-model="SETPARAM5.period"
            style="width: 100px"
            :class="{ 'is-error': errorMap.period }"
          />
        </el-form-item>
        <el-form-item label="上报基准时间" :error="errorMap.params2">
          <el-input v-model="SETPARAM5.params2" style="width: 150px" readonly />
        </el-form-item>
        <el-form-item label="曲线抽取数据倍率R" :error="errorMap.params3">
          <el-input
            v-model="SETPARAM5.params3"
            style="width: 100px"
            :class="{ 'is-error': errorMap.params3 }"
          />
        </el-form-item>
        <el-form-item label="数据单元标识个数" :error="errorMap.params4">
          <el-input
            v-model="SETPARAM5.params4"
            style="width: 100px"
            :class="{ 'is-error': errorMap.params4 }"
          />
        </el-form-item>
        <el-form-item label="数据单元标识" prop="params5">
          <div>
            <template v-for="(unit, idx) in SETPARAM5.units" :key="idx">
              <el-input
                v-model="SETPARAM5.units[idx]"
                style="width: 100px"
                :class="{ 'is-error': errorMap[`units${idx}`] }"
              />
              />
              <div
                v-if="errorMap[`units${idx}`]"
                style="font-size: 12px; color: #f56c6c"
              >
                {{ errorMap[`units${idx}`] }}
              </div>
            </template>
          </div>
        </el-form-item>
      </el-form>
      <el-button @click="handleRead('SETPARAM5')">读取参数</el-button>
      <el-button type="primary" @click="handleSave('SETPARAM5')">
        保存参数
      </el-button>
      <el-button type="success" @click="handleSend('SETPARAM5')">
        下发到设备
      </el-button>
    </el-tab-pane>

    <el-tab-pane
      v-if="false"
      label="终端电能表/交流采样装置配置参数"
      name="SETPARAM8"
    >
      <el-form :model="SETPARAM8" label-width="250px">
        <el-form-item label="本次电能表/交流采样装置配置数量">
          <el-input v-model="SETPARAM8.paramsnumber" style="width: 100px" />
        </el-form-item>
        <!-- 表头 -->
        <el-row :gutter="10" style="margin-bottom: 10px">
          <el-col
            v-for="n in 10"
            :key="'label' + n"
            :span="2"
            style="text-align: center"
          >
            <span>{{ getSETPARAM8Label(n) }}</span>
          </el-col>
        </el-row>
        <!-- 数据行 -->
        <template v-for="(row, idx) in SETPARAM8.rows" :key="idx">
          <el-row :gutter="10" style="margin-bottom: 10px">
            <el-col
              v-for="n in 10"
              :key="n"
              :span="2"
              style="text-align: center"
            >
              <el-input
                v-model="row[`params${n}`]"
                placeholder=""
                style="width: 80px"
                :readonly="n === 1"
              />
            </el-col>
          </el-row>
        </template>
      </el-form>
      <el-button @click="handleRead('SETPARAM8')">读取参数</el-button>
      <el-button type="primary" @click="handleSave('SETPARAM8')">
        保存参数
      </el-button>
      <el-button type="success" @click="handleSend('SETPARAM8')">
        下发到设备
      </el-button>
    </el-tab-pane>
  </el-tabs>
  <!-- <div class="mt-4 text-right">
    <el-button type="primary" @click="$emit('close')">关闭</el-button>
  </div> -->
  <!-- </el-dialog> -->
</template>
