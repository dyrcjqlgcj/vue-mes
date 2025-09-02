import { reactive } from "vue";
import type { FormRules } from "element-plus";

/** 资产管理表单规则校验 */
export const assetRules = reactive<FormRules>({
  DBID: [
    { required: true, message: "设备ID为必填项", trigger: "blur" },
    {
      validator: (rule, value, callback) => {
        if (!/^[A-Za-z0-9]+$/.test(value)) {
          callback(new Error("设备ID只能包含数字或字母"));
        } else {
          callback();
        }
      },
      trigger: "blur"
    }
  ],
  ASSETNAME: [{ required: true, message: "设备名称为必填项", trigger: "blur" }],
  POSNETADDR: [
    {
      validator: (rule, value, callback) => {
        if (!value) {
          callback();
        } else if (
          !/^((25[0-5]|2[0-4]\d|1\d{2}|[1-9]?\d)(\.|$)){4}$/.test(value)
        ) {
          callback(new Error("请输入正确的IP地址"));
        } else {
          callback();
        }
      },
      trigger: "blur"
    }
  ],
  POS485ADDR: [
    {
      validator: (rule, value, callback) => {
        if (!value) {
          callback();
        } else if (!/^[A-Fa-f0-9]+$/.test(value)) {
          callback(new Error("通讯地址只能包含数字或字母A-F"));
        } else {
          callback();
        }
      },
      trigger: "blur"
    }
  ]
});
