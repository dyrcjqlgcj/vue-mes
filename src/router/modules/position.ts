import { $t } from "@/plugins/i18n";
import { position } from "@/router/enums";

export default {
  path: "/position",
  redirect: "/position/index",
  meta: {
    icon: "ep/set-up",
    title: $t("menus.position"),
    // showLink: false,
    rank: position
  },
  children: [
    {
      path: "/position/index",
      name: "position",
      component: () => import("@/views/position/index.vue"),
      meta: {
        title: $t("menus.position")
      }
    }
  ]
} satisfies RouteConfigsTable;
