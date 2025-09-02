import { $t } from "@/plugins/i18n";
import { asset } from "@/router/enums";

export default {
  path: "/asset",
  redirect: "/asset/index",
  meta: {
    icon: "ep/set-up",
    title: $t("menus.asset"),
    // showLink: false,
    rank: asset
  },
  children: [
    {
      path: "/asset/index",
      name: "asset",
      component: () => import("@/views/asset/index.vue"),
      meta: {
        title: $t("menus.asset")
      }
    }
  ]
} satisfies RouteConfigsTable;
