import { reactive } from "vue";
import type { FormRules } from "element-plus";

// 密码正则（8-18位数字、字母、符号的任意两种组合）
export const REGEXP_PWD =
  /^(?![0-9]+$)(?![a-z]+$)(?![A-Z]+$)(?!([^(0-9a-zA-Z)]|[()])+$)(?!^.*[\u4E00-\u9FA5].*$)([^(0-9a-zA-Z)]|[()]|[a-z]|[A-Z]|[0-9]){8,18}$/;

export const formRules = reactive<FormRules>({
  UREALNAME: [{ required: true, message: "姓名不能为空", trigger: "blur" }],
  UNAME: [{ required: true, message: "用户名不能为空", trigger: "blur" }],
  UPASS: [
    { required: true, message: "密码不能为空", trigger: "blur" },
    {
      validator: (rule, value, callback) => {
        if (!REGEXP_PWD.test(value)) {
          callback(
            new Error("密码格式应为8-18位数字、字母、符号的任意两种组合")
          );
        } else {
          callback();
        }
      },
      trigger: "blur"
    }
  ],
  LEVELID: [{ required: true, message: "单位不能为空", trigger: "change" }],
  UDWID: [{ required: true, message: "用户权限不能为空", trigger: "change" }]
});
