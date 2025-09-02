export const rule0_255 = [
  { required: true, message: "不能为空", trigger: ["blur", "change"] },
  { pattern: /^\d+$/, message: "必须为数字", trigger: ["blur", "change"] },
  {
    validator: (_rule: any, value: string, callback: any) => {
      const n = Number(value);
      if (n < 0 || n > 255) {
        callback(new Error("取值范围0~255"));
      } else {
        callback();
      }
    },
    trigger: ["blur", "change"]
  }
];

//0-9999的数，可以是小数
export const rule0_9999 = [
  { required: true, message: "不能为空", trigger: ["blur", "change"] },
  {
    pattern: /^\d+(\.\d+)?$/,
    message: "必须为数字",
    trigger: ["blur", "change"]
  },
  {
    validator: (_rule: any, value: string, callback: any) => {
      const n = parseFloat(value);
      if (n < 0 || n > 9999) {
        callback(new Error("取值范围0~9999"));
      } else {
        callback();
      }
    },
    trigger: ["blur", "change"]
  }
];
export const rule0_15 = [
  { required: true, message: "不能为空", trigger: ["blur", "change"] },
  { pattern: /^\d+$/, message: "必须为数字", trigger: ["blur", "change"] },
  {
    validator: (_rule: any, value: string, callback: any) => {
      const n = Number(value);
      if (n < 0 || n > 15) {
        callback(new Error("取值范围0~15"));
      } else {
        callback();
      }
    },
    trigger: ["blur", "change"]
  }
];

export const rule0_4095 = [
  { required: true, message: "不能为空", trigger: ["blur", "change"] },
  { pattern: /^\d+$/, message: "必须为数字", trigger: ["blur", "change"] },
  {
    validator: (_rule: any, value: string, callback: any) => {
      const n = Number(value);
      if (n < 0 || n > 4095) {
        callback(new Error("取值范围0~4095"));
      } else {
        callback();
      }
    },
    trigger: ["blur", "change"]
  }
];

export const rule0_3 = [
  { required: true, message: "不能为空", trigger: ["blur", "change"] },
  {
    validator: (_rule: any, value: string, callback: any) => {
      const n = Number(value);
      if (!/^\d+$/.test(value) || n < 0 || n > 3) {
        callback(new Error("取值范围0~3"));
      } else {
        callback();
      }
    },
    trigger: ["blur", "change"]
  }
];

export const rule1_6 = [
  { required: true, message: "不能为空", trigger: ["blur", "change"] },
  {
    validator: (_rule: any, value: string, callback: any) => {
      const n = Number(value);
      if (!/^\d+$/.test(value) || n < 1 || n > 6) {
        callback(new Error("取值范围1~6"));
      } else {
        callback();
      }
    },
    trigger: ["blur", "change"]
  }
];

export const rule1_63 = [
  { required: true, message: "不能为空", trigger: ["blur", "change"] },
  { pattern: /^\d+$/, message: "必须为数字", trigger: ["blur", "change"] },
  {
    validator: (_rule: any, value: string, callback: any) => {
      const n = Number(value);
      if (n < 1 || n > 63) {
        callback(new Error("取值范围1~63"));
      } else {
        callback();
      }
    },
    trigger: ["blur", "change"]
  }
];

export const rule1_96 = [
  { required: true, message: "不能为空", trigger: ["blur", "change"] },
  { pattern: /^\d+$/, message: "必须为数字", trigger: ["blur", "change"] },
  {
    validator: (_rule: any, value: string, callback: any) => {
      const n = Number(value);
      if (n < 1 || n > 96) {
        callback(new Error("取值范围1~96"));
      } else {
        callback();
      }
    },
    trigger: ["blur", "change"]
  }
];

export const ruleIP = [
  { required: true, message: "IP不能为空", trigger: ["blur", "change"] },
  {
    pattern:
      /^((25[0-5]|2[0-4]\d|1\d{2}|[1-9]?\d)\.){3}(25[0-5]|2[0-4]\d|1\d{2}|[1-9]?\d)$/,
    message: "请输入合法的IPv4地址",
    trigger: ["blur", "change"]
  }
];

export const rulePort = [
  { required: true, message: "端口不能为空", trigger: ["blur", "change"] },
  {
    pattern: /^\d+$/,
    message: "端口必须为数字",
    trigger: ["blur", "change"]
  },
  {
    validator: (_rule: any, value: string, callback: any) => {
      const n = Number(value);
      if (n < 1 || n > 65535) {
        callback(new Error("端口范围1~65535"));
      } else {
        callback();
      }
    },
    trigger: ["blur", "change"]
  }
];

export const ruleAPN = [
  { required: true, message: "APN不能为空", trigger: ["blur", "change"] },
  {
    pattern: /^[A-Za-z]+$/,
    message: "APN只能为纯字母",
    trigger: ["blur", "change"]
  }
];

export const rule0_65535 = [
  { required: true, message: "不能为空", trigger: ["blur", "change"] },
  { pattern: /^\d+$/, message: "必须为数字", trigger: ["blur", "change"] },
  {
    validator: (_rule: any, value: string, callback: any) => {
      const n = Number(value);
      if (n < 0 || n > 65535) {
        callback(new Error("取值范围0~65535"));
      } else {
        callback();
      }
    },
    trigger: ["blur", "change"]
  }
];

export const rule0_16777215 = [
  { required: true, message: "不能为空", trigger: ["blur", "change"] },
  { pattern: /^\d+$/, message: "必须为数字", trigger: ["blur", "change"] },
  {
    validator: (_rule: any, value: string, callback: any) => {
      const n = Number(value);
      if (n < 0 || n > 16777215) {
        callback(new Error("取值范围0~16777215"));
      } else {
        callback();
      }
    },
    trigger: ["blur", "change"]
  }
];

export const rule0_4294967295 = [
  { required: true, message: "不能为空", trigger: ["blur", "change"] },
  { pattern: /^\d+$/, message: "必须为数字", trigger: ["blur", "change"] },
  {
    validator: (_rule: any, value: string, callback: any) => {
      const n = Number(value);
      if (n < 0 || n > 4294967295) {
        callback(new Error("取值范围0~4294967295"));
      } else {
        callback();
      }
    },
    trigger: ["blur", "change"]
  }
];

export const ruleHEX8 = [
  { required: true, message: "不能为空", trigger: ["blur", "change"] },
  {
    pattern: /^[0-9A-Fa-f]{8}$/,
    message: "必须为8位16进制数",
    trigger: ["blur", "change"]
  }
];

export const ruleHEX = [
  { required: true, message: "不能为空", trigger: ["blur", "change"] },
  {
    pattern: /^[0-9A-Fa-f]$/,
    message: "必须为数字或者16进制数",
    trigger: ["blur", "change"]
  }
];
