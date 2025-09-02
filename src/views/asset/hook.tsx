import { ref, reactive, onMounted, h, computed } from "vue";
import {
  getAssetList,
  addAsset,
  updateAsset,
  deleteAsset,
  getDeptList
} from "@/api/system";
import { handleTree } from "@/utils/tree";
import { message } from "@/utils/message";
import { useUserStoreHook } from "@/store/modules/user";
import { addDialog } from "@/components/ReDialog";
import { cloneDeep } from "@pureadmin/utils";
import editForm from "./form.vue";

export function useAsset(tableRef) {
  const form = reactive({
    DF1: "",
    DF2: "",
    DF3: "",
    DF4: "",
    DF5: "",
    DF6: "",
    DF7: "",
    DF8: "",
    DF9: "",
    POS485ADDR: "",
    POSNETADDR: "",
    PURCHASEDATE: "",
    brandOptions: [],
    statusOptions: [
      { label: "已安装", value: "1" },
      { label: "合格在库", value: "0" }
    ]
  });

  const loading = ref(false);
  const dataList = ref([]);
  const formRef = ref();
  const selectedNum = ref(0);
  const higherDeptOptions = ref<any[]>([]);
  const allAssets = ref<any[]>([]);

  // 递归统计每个部门（含子部门）的资产数量
  function calcDeptAssetCount(tree, assetMap) {
    const countMap = new Map<string, number>();
    function dfs(node) {
      let count = assetMap.get(node.LEVELID) || 0;
      if (node.children && node.children.length) {
        for (const child of node.children) {
          count += dfs(child);
        }
      }
      countMap.set(node.LEVELID, count);
      return count;
    }
    for (const node of tree) {
      dfs(node);
    }
    return countMap;
  }

  // 1. 资产数量统计（包含下级）
  const deptAssetCountMap = computed(() => {
    // 先统计每个LEVELID自身的资产数量
    const assetMap = new Map<string, number>();
    allAssets.value.forEach(item => {
      if (item.DF8) {
        assetMap.set(item.DF8, (assetMap.get(item.DF8) || 0) + 1);
      }
    });
    // 再递归累加
    return calcDeptAssetCount(higherDeptOptions.value || [], assetMap);
  });

  // 2. LEVELID => LEVELNAME 映射
  const deptIdNameMap = computed(() => {
    const map = new Map<string, string>();
    function walk(tree) {
      tree.forEach(node => {
        map.set(node.LEVELID, node.LEVELNAME);
        if (node.children) walk(node.children);
      });
    }
    walk(higherDeptOptions.value || []);
    return map;
  });

  // 3. 只显示有资产的单位，label带数量
  function filterDeptTreeWithAssets(tree, countMap) {
    return tree
      .map(node => {
        const children = node.children
          ? filterDeptTreeWithAssets(node.children, countMap)
          : [];
        const count = countMap.get(node.LEVELID) || 0;
        if (count > 0 || children.length > 0) {
          return {
            ...node,
            label: node.LEVELNAME + (count > 0 ? `（${count}）` : ""),
            value: node.LEVELID,
            children: children.length > 0 ? children : undefined
          };
        }
        return null;
      })
      .filter(Boolean);
  }

  // 4. 用于搜索下拉的所属单位树
  const deptOptions = computed(() => {
    if (!higherDeptOptions.value?.length) return [];
    return filterDeptTreeWithAssets(
      higherDeptOptions.value,
      deptAssetCountMap.value
    );
  });

  // 5. 表格列定义，所属单位显示LEVELNAME
  const columns: TableColumnList = [
    {
      label: "勾选列",
      type: "selection",
      fixed: "left",
      reserveSelection: true
    },
    { label: "设备ID", prop: "DF1", minWidth: 100 },
    { label: "设备名称", prop: "DF2", minWidth: 120 },
    { label: "设备型号", prop: "DF3", minWidth: 100 },
    { label: "设备类型", prop: "DF4", minWidth: 100 },
    { label: "设备品牌", prop: "DF5", minWidth: 100 },
    {
      label: "设备状态",
      prop: "DF6",
      minWidth: 100,
      cellRenderer: ({ row }) => (
        <el-tag type={row.DF6 === "1" || row.DF6 === 1 ? "success" : "info"}>
          {row.DF6 === "1" || row.DF6 === 1 ? "已安装" : "合格在库"}
        </el-tag>
      )
    },
    { label: "购置时间", prop: "DF7", minWidth: 120 },
    {
      label: "所属单位",
      prop: "DF8",
      minWidth: 120,
      formatter: row => deptIdNameMap.value.get(row.DF8) || row.DF8
    },
    { label: "所属终端ID", prop: "DF10", minWidth: 150 },
    { label: "测量点编号", prop: "DF11", minWidth: 150 },
    { label: "操作", slot: "operation", fixed: "right", width: 200 }
  ];

  // 6. 部门树和资产数据初始化
  onMounted(async () => {
    await fetchDeptOptions();
    await fetchAssetList();
    onSearch();
  });

  async function fetchDeptOptions() {
    const cacheKey = "DEPT_LIST";
    const cacheStr = localStorage.getItem(cacheKey);
    if (cacheStr) {
      higherDeptOptions.value = handleTree(JSON.parse(cacheStr));
      return;
    }
    const username = useUserStoreHook()?.username;
    const res = await getDeptList({
      CMD: "GETDEPTLIST",
      UNAME: username
    });
    const data = res?.DATA || [];
    localStorage.setItem(cacheKey, JSON.stringify(data));
    higherDeptOptions.value = handleTree(data);
  }

  async function fetchAssetList() {
    loading.value = true;
    const cacheKey = "ASSET_LIST_CACHE";
    const cacheStr = localStorage.getItem(cacheKey);
    if (cacheStr) {
      const cacheData = JSON.parse(cacheStr);
      allAssets.value = cacheData || [];
      dataList.value = allAssets.value;
      // 生成设备品牌下拉选项
      const brandSet = new Set<string>();
      dataList.value.forEach(item => {
        if (item.DF5) brandSet.add(item.DF5);
      });
      form.brandOptions = Array.from(brandSet).map(b => ({
        label: b,
        value: b
      }));
      setTimeout(() => {
        loading.value = false;
      }, 500);
      return;
    }
    const username = useUserStoreHook()?.username;
    const { DATA } = await getAssetList({
      CMD: "GETASSETLIST",
      UNAME: username
    });

    allAssets.value = DATA || [];
    dataList.value = allAssets.value;
    // 生成设备品牌下拉选项
    const brandSet = new Set<string>();
    dataList.value.forEach(item => {
      if (item.DF5) brandSet.add(item.DF5);
    });
    form.brandOptions = Array.from(brandSet).map(b => ({ label: b, value: b }));
    localStorage.setItem(cacheKey, JSON.stringify(allAssets.value));
    setTimeout(() => {
      loading.value = false;
    }, 500);
  }

  // 工具函数：递归收集所有下级LEVELID
  function collectAllDeptIds(tree, targetId) {
    const result = [];
    function dfs(nodes) {
      for (const node of nodes) {
        if (node.LEVELID === targetId) {
          collect(node);
          break;
        }
        if (node.children) dfs(node.children);
      }
    }
    function collect(node) {
      result.push(node.LEVELID);
      if (node.children) {
        node.children.forEach(collect);
      }
    }
    dfs(higherDeptOptions.value || []);
    return result;
  }

  // 7. 搜索
  async function onSearch() {
    let list = allAssets.value.slice();
    if (form.DF1 && form.DF1.trim()) {
      list = list.filter(item => item.DF1?.includes(form.DF1.trim()));
    }
    if (form.DF2 && form.DF2.trim()) {
      list = list.filter(item => item.DF2?.includes(form.DF2.trim()));
    }
    if (form.DF3 && form.DF3.trim()) {
      list = list.filter(item => item.DF3?.includes(form.DF3.trim()));
    }
    if (form.DF4 && form.DF4.trim()) {
      list = list.filter(item => item.DF4?.includes(form.DF4.trim()));
    }
    if (form.DF5 && form.DF5.trim()) {
      list = list.filter(item => item.DF5?.includes(form.DF5.trim()));
    }
    if (form.DF6 !== "") {
      list = list.filter(item => String(item.DF6) === form.DF6);
    }
    if (form.DF8 && form.DF8.trim()) {
      // 收集所选单位及所有下级单位的LEVELID
      const deptIds = collectAllDeptIds(
        higherDeptOptions.value,
        form.DF8.trim()
      );
      list = list.filter(item => deptIds.includes(item.DF8));
    }

    dataList.value = list;
    setTimeout(() => {
      loading.value = false;
    }, 500);
  }

  function resetForm(formEl) {
    if (!formEl) return;
    formEl.resetFields();
    onSearch();
  }

  function openDialog(title = "新增", row = {}) {
    addDialog({
      title: `${title}资产`,
      props: {
        formInline: {
          ...cloneDeep(row),
          higherDeptOptions: cloneDeep(higherDeptOptions.value)
        }
      },
      width: "40%",
      draggable: true,
      closeOnClickModal: false,
      contentRenderer: () =>
        h(editForm, {
          ref: formRef,
          formInline: {
            ...cloneDeep(row),
            higherDeptOptions: cloneDeep(higherDeptOptions.value)
          }
        }),
      beforeSure: (done, { options }) => {
        const FormRef = formRef.value.getRef();
        const curData = options.props.formInline;
        function chores() {
          message(`您${title}了设备ID为${curData.DBID}的这条数据`, {
            type: "success"
          });
          done();
          fetchAssetList();
        }
        FormRef.validate(async (valid: boolean) => {
          if (valid) {
            if (title === "新增") {
              curData.DF6 = "0";
            }
            // 组装DF1~DF20
            const dfArr = [
              curData.DF1, // 设备ID
              curData.DF2, // 设备名称
              curData.DF3, // 设备型号
              curData.DF4, // 设备类型
              curData.DF5, // 设备品牌
              curData.DF6, // 设备状态
              curData.DF7, // 购置时间
              curData.DF8, // 所属单位（LEVELID）
              curData.DF9, // 设备地址
              curData.DF10,
              curData.DF11,
              curData.DF12,
              curData.DF13,
              curData.DF14,
              curData.DF15,
              curData.DF16,
              curData.DF17,
              curData.DF18,
              curData.DF19,
              curData.DF20
            ];
            while (dfArr.length < 20) dfArr.push("");
            for (let i = 1; i <= 20; i++) {
              curData[`DF${i}`] = dfArr[i - 1] ?? "";
            }
            // 发送数据
            const {
              higherDeptOptions: _higherDeptOptions,
              DEPTNAME: _DEPTNAME,
              ...sendData
            } = curData;
            sendData.UNAME = useUserStoreHook()?.username;
            sendData.CMD = title === "新增" ? "ADDASSET" : "UPDATEASSET";
            if (title === "修改" && curData.DBID) {
              sendData.DBID = curData.DBID;
            }
            let res: { CMDRST: string; [key: string]: any };
            if (title === "新增") {
              res = await addAsset(sendData);
              if (res.CMDRST === "0") {
                localStorage.removeItem("ASSET_LIST_CACHE");
                chores();
              } else {
                message("新增失败", { type: "error" });
              }
            } else {
              res = await updateAsset(sendData);
              if (res.CMDRST === "0") {
                const idx = allAssets.value.findIndex(
                  item => item.DBID === sendData.DBID
                );
                if (idx > -1)
                  allAssets.value[idx] = {
                    ...allAssets.value[idx],
                    ...sendData
                  };
                localStorage.setItem(
                  "ASSET_LIST_CACHE",
                  JSON.stringify(allAssets.value)
                );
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
    const res = await deleteAsset({
      CMD: "DELETEASSET",
      DBID: row.DBID,
      UNAME: username
    });
    if (res.CMDRST === "0") {
      allAssets.value = allAssets.value.filter(item => item.DBID !== row.DBID);
      localStorage.setItem("ASSET_LIST_CACHE", JSON.stringify(allAssets.value));
      message("删除成功", { type: "success" });
      fetchAssetList();
    } else {
      message("删除失败", { type: "error" });
    }
  }

  async function onbatchDel() {
    const curSelected = tableRef.value.getTableRef().getSelectionRows();
    if (!curSelected.length) {
      message("请先选择要删除的设备", { type: "warning" });
      return;
    }
    const username = useUserStoreHook()?.username;
    const results = await Promise.all(
      curSelected.map(row => {
        return deleteAsset({
          CMD: "DELETEASSET",
          DBID: row.DBID,
          UNAME: username
        });
      })
    );
    const successList = curSelected.filter(
      (_: any, idx: number) => results[idx]?.CMDRST === "0"
    );
    const failList = curSelected.filter(
      (_: any, idx: number) => results[idx]?.CMDRST !== "0"
    );

    if (successList.length) {
      const successIds = successList.map(i => i.DBID);
      allAssets.value = allAssets.value.filter(
        item => !successIds.includes(item.DBID)
      );
      localStorage.setItem("ASSET_LIST_CACHE", JSON.stringify(allAssets.value));
      message(
        `已删除设备编号为 ${successList.map(i => i.DF1).join(", ")} 的数据`,
        { type: "success" }
      );
    }
    if (failList.length) {
      message(
        `删除失败设备编号为 ${failList.map(i => i.DF1).join(", ")} 的数据`,
        { type: "error" }
      );
    }
    tableRef.value.getTableRef().clearSelection();
    fetchAssetList();
  }

  function onSelectionCancel() {
    selectedNum.value = 0;
    tableRef.value.getTableRef().clearSelection();
  }

  function handleSelectionChange(val) {
    selectedNum.value = val.length;
  }

  return {
    form,
    loading,
    columns,
    dataList,
    onSearch,
    resetForm,
    fetchAssetList,
    openDialog,
    onbatchDel,
    deptOptions,
    deptIdNameMap,
    handleDelete,
    onSelectionCancel,
    handleSelectionChange,
    selectedNum
  };
}
