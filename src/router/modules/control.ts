import { $t } from "@/plugins/i18n";
import { control } from "@/router/enums";

export default {
  path: "/control",
  redirect: "/control/index",
  meta: {
    icon: "ep/set-up",
    title: $t("menus.control"),
    // showLink: false,
    rank: control
  },
  children: [
    {
      path: "/control/index",
      name: "control",
      component: () => import("@/views/control/index.vue"),
      meta: {
        title: $t("menus.control")
      }
    }
  ]
} satisfies RouteConfigsTable;
