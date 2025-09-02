<template>
  <div ref="mapRef" style="position: relative; width: 100%; height: 100%" />
</template>

<script setup lang="ts">
import { ref, onMounted, watch, onBeforeUnmount } from "vue";
import greenDot from "@/assets/green-dot.png";
import redDot from "@/assets/red-dot.png";
import grayDot from "@/assets/gray-dot.png";
import { useUserStoreHook } from "@/store/modules/user";
import { ElMessage, ElMessageBox } from "element-plus";
import {
  getParameterSetting,
  GET_TERM_RESULT,
  CANCLECOMMUNICATION
} from "@/api/system";

declare global {
  interface Window {
    BMapGL: any;
  }
}

const props = defineProps<{
  devices: any[];
  selectedId?: string | number | null;
}>();

const emit = defineEmits<{
  (e: "select", id: string | number): void;
}>();

const mapRef = ref<HTMLDivElement | null>(null);
let map: any = null;
let markers: any[] = [];
let infoWindowMap: Record<string, any> = {};

function getIconSizeByZoom(zoom: number) {
  // 根据实际需求调整缩放比例
  if (zoom >= 15) return 32;
  if (zoom >= 13) return 24;
  if (zoom >= 11) return 18;
  if (zoom >= 9) return 16;
  if (zoom >= 7) return 14;
  if (zoom >= 5) return 12;
  return 10;
}

function renderMarkers() {
  // 清除所有覆盖物
  markers.forEach(m => map && map.removeOverlay(m));
  markers = [];
  infoWindowMap = {};
  if (!map || !window.BMapGL) return;

  const zoom = map.getZoom ? map.getZoom() : 11;

  props.devices.forEach(device => {
    if (!device.LONGITUDE || !device.LATITUDE) return;
    const point = new window.BMapGL.Point(
      Number(device.LONGITUDE),
      Number(device.LATITUDE)
    );
    // 状态判断：故障 > 离线 > 在线
    let iconUrl = greenDot;
    if (device.WARNINGSTATE && device.WARNINGSTATE !== "0") {
      iconUrl = redDot;
    } else if (device.ONLINESTATE !== "1") {
      iconUrl = grayDot;
    }

    const iconSize = getIconSizeByZoom(zoom);
    const icon = new window.BMapGL.Icon(
      iconUrl,
      new window.BMapGL.Size(iconSize, iconSize)
    );
    const marker = new window.BMapGL.Marker(point, { icon });
    map.addOverlay(marker);
    markers.push(marker);

    // 信息窗口内容
    const info = `
      <div style="padding:8px 12px;border-radius:8px;">
        <div>编号：${device.TERMINALID}</div>
        <div>经度：${device.LONGITUDE}</div>
        <div>纬度：${device.LATITUDE}</div>
      </div>
    `;
    const opts = {
      width: 120,
      height: 0,
      title: device.TERMINALNAME || device.TERMINALID
    };
    const infoWindow = new window.BMapGL.InfoWindow(info, opts);
    infoWindowMap[String(device.TERMINALID)] = { point, infoWindow };

    // 新增：点击marker时弹窗并高亮表格
    marker.addEventListener(
      "click",
      () => {
        map.openInfoWindow(infoWindow, point);
        emit("select", device.TERMINALID);
      },
      {
        passive: true
      }
    );
  });
}

onMounted(() => {
  if (!mapRef.value) return;
  map = new window.BMapGL.Map(mapRef.value);
  map.centerAndZoom(new window.BMapGL.Point(116.404, 39.915), 11);
  map.enableScrollWheelZoom(true);

  map.getPanes().floatShadow.style.display = "none"; // 隐藏浮动阴影

  renderMarkers();

  // 监听缩放，动态调整点位大小
  map.addEventListener(
    "zoomend",
    () => {
      renderMarkers();
    },
    { passive: true }
  );
});

watch(
  () => props.devices,
  () => {
    renderMarkers();
  },
  { deep: true }
);

watch(
  () => props.selectedId,
  id => {
    if (!id || !map) return;
    const info = infoWindowMap[String(id)];
    if (info) {
      map.panTo(info.point);
      map.openInfoWindow(info.infoWindow, info.point);
    }
  }
);

onBeforeUnmount(() => {
  if (map) {
    map.clearOverlays();
    map = null;
  }
});
</script>
