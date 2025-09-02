// import dayjs from "dayjs";
import editForm from "../form.vue";
import { handleTree } from "@/utils/tree";
import { message } from "@/utils/message";
import { getDeptList } from "@/api/system";
import { usePublicHooks } from "../../hooks";
import { addDialog } from "@/components/ReDialog";
import { reactive, ref, onMounted, h } from "vue";
import type { FormItemProps } from "../utils/types";
import { cloneDeep, isAllEmpty, deviceDetection } from "@pureadmin/utils";
import { addDept, updateDept, deleteDept } from "@/api/system";
import { useUserStoreHook } from "@/store/modules/user";

export function useDept() {
  const form = reactive({
    LEVELNAME: "",
    STATUS: null
  });

  const formRef = ref();
  const dataList = ref([]);
  const allData = ref<any[]>([]);
  const loading = ref(true);
  const { tagStyle } = usePublicHooks();

  const columns: TableColumnList = [
    {
      label: "部门名称",
      prop: "LEVELNAME",
      width: 200,
      align: "left"
    },
    {
      label: "状态",
      prop: "STATUS",
      minWidth: 100,
      cellRenderer: ({ row, props }) => (
        <el-tag size={props.size} style={tagStyle.value(row.STATUS)}>
          {row.STATUS === 1 ? "启用" : "停用"}
        </el-tag>
      )
    },
    {
      label: "操作",
      fixed: "right",
      width: 250,
      slot: "operation"
    }
  ];

  function handleSelectionChange(val) {
    console.log("handleSelectionChange", val);
  }
  /**
   * @description 重置表单
   * @param formEl 表单元素
   */
  function resetForm(formEl) {
    if (!formEl) return;
    formEl.resetFields();
    onSearch();
  }

  // 初始化/刷新数据
  async function fetchDeptList() {
    loading.value = true;
    const cacheKey = "DEPT_LIST";
    const cacheStr = localStorage.getItem(cacheKey);
    if (cacheStr) {
      allData.value = JSON.parse(cacheStr) || [];
      loading.value = false;
      return;
    }
    const username = useUserStoreHook()?.username;
    const res = await getDeptList({
      CMD: "GETDEPTLIST",
      UNAME: username
    });
    allData.value = res?.DATA || [];
    localStorage.setItem(cacheKey, JSON.stringify(allData.value));
    loading.value = false;
  }

  async function onSearch() {
    loading.value = true;
    let newData = allData.value.map(item => ({
      ...item,
      SORT: Number(item.SORT),
      STATUS: Number(item.STATUS)
    }));

    // 如果有搜索条件，递归收集所有匹配节点及其子节点
    if (!isAllEmpty(form.LEVELNAME)) {
      // 1. 找到所有匹配的节点
      const matchIds = new Set();
      function collectMatchAndChildren(list, keyword) {
        for (const item of list) {
          if (item.LEVELNAME.includes(keyword)) {
            matchIds.add(item.LEVELID);
            collectChildren(item.LEVELID);
          }
        }
      }
      // 2. 递归收集所有子节点
      function collectChildren(PARENTID) {
        for (const item of newData) {
          if (item.PARENTID === PARENTID) {
            matchIds.add(item.LEVELID);
            collectChildren(item.LEVELID);
          }
        }
      }
      collectMatchAndChildren(newData, form.LEVELNAME);
      // 3. 过滤出所有需要显示的节点
      newData = newData.filter(item => matchIds.has(item.LEVELID));
    }

    if (!isAllEmpty(form.STATUS)) {
      newData = newData.filter(item => item.STATUS === form.STATUS);
    }
    dataList.value = handleTree(newData);
    setTimeout(() => {
      loading.value = false;
    }, 500);
  }

  function formatHigherDeptOptions(treeList) {
    // 根据返回数据的status字段值判断追加是否禁用disabled字段，返回处理后的树结构，用于上级部门级联选择器的展示（实际开发中也是如此，不可能前端需要的每个字段后端都会返回，这时需要前端自行根据后端返回的某些字段做逻辑处理）
    if (!treeList || !treeList.length) return;
    const newTreeList = [];
    for (let i = 0; i < treeList.length; i++) {
      treeList[i].disabled = treeList[i].STATUS === 0 ? true : false;
      formatHigherDeptOptions(treeList[i].children);
      newTreeList.push(treeList[i]);
    }
    return newTreeList;
  }

  function openDialog(title = "新增", row?: FormItemProps) {
    addDialog({
      title: `${title}部门`,
      props: {
        formInline: {
          higherDeptOptions: formatHigherDeptOptions(cloneDeep(dataList.value)),
          PARENTID: row?.PARENTID ?? "0", // 上级部门id
          LEVELNAME: row?.LEVELNAME ?? "", // 部门名称
          SORT: row?.SORT ?? "0", // 排序
          STATUS: row?.STATUS ?? "1" // 状态
        }
      },
      width: "40%",
      draggable: true,
      fullscreen: deviceDetection(),
      fullscreenIcon: true,
      closeOnClickModal: false,
      contentRenderer: () => h(editForm, { ref: formRef, formInline: null }),
      beforeSure: (done, { options }) => {
        const FormRef = formRef.value.getRef();
        const curData = options.props.formInline as FormItemProps;
        async function chores() {
          message(`您${title}了部门名称为${curData.LEVELNAME}的这条数据`, {
            type: "success"
          });
          done(); // 关闭弹框
          localStorage.removeItem("DEPT_LIST"); // 清除缓存
          await fetchDeptList(); // 等待数据拉取完成
          onSearch();
        }
        FormRef.validate(async valid => {
          if (valid) {
            const { higherDeptOptions: _, ...postData } = curData;
            // 表单规则校验通过
            if (title === "新增") {
              const sendData = {
                ...postData,
                CMD: "ADDDEPT"
              };
              const res = await addDept(sendData);
              if (res.CMDRST === "0") {
                chores();
              } else {
                message("新增失败", { type: "error" });
              }
            } else {
              const res = await updateDept({
                ...postData,
                LEVELID: row?.LEVELID,
                CMD: "UPDATEDEPT"
              });
              if (res.CMDRST === "0") {
                chores();
              } else {
                message("修改失败", { type: "error" });
              }
            }
          }
        });
      }
    });
  }

  async function handleDelete(row) {
    const username = useUserStoreHook()?.username;
    const sendData = {
      LEVELID: row.LEVELID,
      UNAME: username,
      CMD: "DELETEDEPT"
    };
    // console.log("发送给后端的数据", sendData);
    const res = await deleteDept(sendData);
    if (res.CMDRST === "0") {
      message(`您删除了部门名称为${row.name}的这条数据`, { type: "success" });
      localStorage.removeItem("DEPT_LIST"); // 清除缓存
      await fetchDeptList();
      onSearch();
    } else {
      message("删除失败", { type: "error" });
    }
  }

  onMounted(async () => {
    await fetchDeptList();
    onSearch();
  });

  return {
    form,
    loading,
    columns,
    dataList,
    /** 搜索 */
    onSearch,
    /** 重置 */
    resetForm,
    /** 新增、修改部门 */
    openDialog,
    /** 删除部门 */
    handleDelete,
    handleSelectionChange,
    fetchDeptList
  };
}
